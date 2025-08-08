import { DataRow } from '../state/useDataStore';

export type ColumnDataType = 'Numeric' | 'Categorical' | 'Unique';

export interface ColumnStats {
  name: string;
  dataType: ColumnDataType;
  totalValues: number;
  nullCount: number;
  nullPercentage: number;
  uniqueCount: number;
  sampleValues: (string | number)[];
  mean?: number;
  median?: number;
  min?: number;
  max?: number;
  standardDeviation?: number;
  mostFrequent?: string | number;
  mostFrequentCount?: number;
  numericStats?: {
    mean: number;
    median: number;
    min: number;
    max: number;
    standardDeviation: number;
  };
}

export interface AnalysisReport {
  [columnName: string]: ColumnStats;
}

/**
 * Determines if a column contains primarily numeric data
 */
export function detectDataType(values: (string | number | null)[]): ColumnDataType {
  const nonNullValues = values.filter(val => val !== null && val !== undefined);
  
  if (nonNullValues.length === 0) {
    return 'Categorical'; // Default to categorical if no data
  }

  // Check for unique values (70%+ unique = Unique data type)
  const uniqueValues = new Set(nonNullValues);
  const uniqueRatio = uniqueValues.size / nonNullValues.length;
  
  if (uniqueRatio >= 0.7) {
    return 'Unique';
  }

  let numericCount = 0;
  let totalCount = nonNullValues.length;

  for (const value of nonNullValues) {
    if (typeof value === 'number') {
      numericCount++;
    } else if (typeof value === 'string') {
      // Try to parse as number
      const trimmed = value.trim();
      if (trimmed !== '' && !isNaN(Number(trimmed))) {
        numericCount++;
      }
    }
  }

  // Consider it numeric if at least 80% of values are numeric
  const numericRatio = numericCount / totalCount;
  return numericRatio >= 0.8 ? 'Numeric' : 'Categorical';
}

/**
 * Converts a value to a number if possible, otherwise returns null
 */
function toNumber(value: string | number | null): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return null;
    const parsed = Number(trimmed);
    return isNaN(parsed) ? null : parsed;
  }
  return null;
}

/**
 * Calculates basic statistics for numeric columns
 */
function calculateNumericStats(values: (string | number | null)[]): {
  mean: number;
  median: number;
  min: number;
  max: number;
  standardDeviation: number;
} {
  const numbers = values
    .map(toNumber)
    .filter((val): val is number => val !== null);

  if (numbers.length === 0) {
    return { mean: 0, median: 0, min: 0, max: 0, standardDeviation: 0 };
  }

  // Sort for median calculation
  const sorted = [...numbers].sort((a, b) => a - b);
  
  // Mean
  const mean = numbers.reduce((sum, val) => sum + val, 0) / numbers.length;
  
  // Median
  const median = sorted.length % 2 === 0
    ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
    : sorted[Math.floor(sorted.length / 2)];
  
  // Min and Max
  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  
  // Standard Deviation
  const variance = numbers.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / numbers.length;
  const standardDeviation = Math.sqrt(variance);

  return { mean, median, min, max, standardDeviation };
}

/**
 * Finds the most frequent value in a column
 */
function findMostFrequent(values: (string | number | null)[]): {
  mostFrequent: string | number;
  mostFrequentCount: number;
} {
  const nonNullValues = values.filter(val => val !== null && val !== undefined);
  
  if (nonNullValues.length === 0) {
    return { mostFrequent: 'N/A', mostFrequentCount: 0 };
  }

  const frequency = new Map<string | number, number>();
  
  for (const value of nonNullValues) {
    const key = String(value);
    frequency.set(key, (frequency.get(key) || 0) + 1);
  }

  let mostFrequent: string | number = 'N/A';
  let maxCount = 0;

  for (const [value, count] of frequency.entries()) {
    if (count > maxCount) {
      maxCount = count;
      mostFrequent = value;
    }
  }

  // Try to convert back to number if it was originally numeric
  const originalValue = nonNullValues.find(val => String(val) === mostFrequent);
  if (originalValue !== undefined) {
    mostFrequent = originalValue;
  }

  return { mostFrequent, mostFrequentCount: maxCount };
}

/**
 * Analyzes a single column and returns its statistics
 */
export function analyzeColumn(columnName: string, data: DataRow[]): ColumnStats {
  const values = data.map(row => row[columnName]);
  const totalValues = values.length;
  const nullCount = values.filter(val => val === null || val === undefined || val === '').length;
  const nullPercentage = totalValues > 0 ? (nullCount / totalValues) * 100 : 0;
  
  // Get unique values count
  const nonNullValues = values.filter(val => val !== null && val !== undefined && val !== '');
  const uniqueCount = new Set(nonNullValues.map(val => String(val))).size;
  
  // Get sample values (first 5 unique non-null values)
  const uniqueValues = Array.from(new Set(nonNullValues));
  const sampleValues = uniqueValues.slice(0, 5).map(val => 
    typeof val === 'string' ? val : val as number
  );
  
  // Detect data type
  const dataType = detectDataType(values);
  
  // Find most frequent value
  const { mostFrequent, mostFrequentCount } = findMostFrequent(values);
  
  const baseStats: ColumnStats = {
    name: columnName,
    dataType,
    totalValues,
    nullCount,
    nullPercentage: Math.round(nullPercentage * 100) / 100, // Round to 2 decimal places
    uniqueCount,
    sampleValues,
    mostFrequent,
    mostFrequentCount,
  };

  // Calculate numeric statistics if the column is numeric
  if (dataType === 'Numeric') {
    const numericStats = calculateNumericStats(values);
    const roundedStats = {
      mean: Math.round(numericStats.mean * 100) / 100,
      median: Math.round(numericStats.median * 100) / 100,
      min: numericStats.min,
      max: numericStats.max,
      standardDeviation: Math.round(numericStats.standardDeviation * 100) / 100,
    };
    
    return {
      ...baseStats,
      mean: roundedStats.mean,
      median: roundedStats.median,
      min: roundedStats.min,
      max: roundedStats.max,
      standardDeviation: roundedStats.standardDeviation,
      numericStats: roundedStats,
    };
  }

  return baseStats;
}

/**
 * Analyzes all columns in the dataset and returns a comprehensive report
 */
export function analyzeDataset(headers: string[], data: DataRow[]): AnalysisReport {
  const report: AnalysisReport = {};
  
  for (const header of headers) {
    report[header] = analyzeColumn(header, data);
  }
  
  return report;
}

/**
 * Generates a summary of the analysis report
 */
export function generateAnalysisSummary(report: AnalysisReport): {
  totalColumns: number;
  numericColumns: number;
  categoricalColumns: number;
  uniqueColumns: number;
  averageNullPercentage: number;
  mostNullColumn: string | null;
  leastNullColumn: string | null;
} {
  const columns = Object.values(report);
  const totalColumns = columns.length;
  
  if (totalColumns === 0) {
    return {
      totalColumns: 0,
      numericColumns: 0,
      categoricalColumns: 0,
      uniqueColumns: 0,
      averageNullPercentage: 0,
      mostNullColumn: null,
      leastNullColumn: null,
    };
  }
  
  const numericColumns = columns.filter(col => col.dataType === 'Numeric').length;
  const categoricalColumns = columns.filter(col => col.dataType === 'Categorical').length;
  const uniqueColumns = columns.filter(col => col.dataType === 'Unique').length;
  
  const averageNullPercentage = columns.reduce((sum, col) => sum + col.nullPercentage, 0) / totalColumns;
  
  const sortedByNulls = [...columns].sort((a, b) => b.nullPercentage - a.nullPercentage);
  const mostNullColumn = sortedByNulls[0]?.name || null;
  const leastNullColumn = sortedByNulls[sortedByNulls.length - 1]?.name || null;
  
  return {
    totalColumns,
    numericColumns,
    categoricalColumns,
    uniqueColumns,
    averageNullPercentage: Math.round(averageNullPercentage * 100) / 100,
    mostNullColumn,
    leastNullColumn,
  };
}