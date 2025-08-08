import Papa from 'papaparse';
import { DataRow } from '../state/useDataStore';

/**
 * Parses CSV text content and returns headers and data
 */
export function parseCSV(csvText: string): { headers: string[]; data: DataRow[] } {
  try {
    const result = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      transform: (value, field) => {
        // Try to convert to number if it looks numeric
        if (value && typeof value === 'string') {
          const trimmed = value.trim();
          if (trimmed && !isNaN(Number(trimmed)) && !isNaN(parseFloat(trimmed))) {
            return parseFloat(trimmed);
          }
        }
        return value || null;
      }
    });

    if (result.errors.length > 0) {
      console.warn('CSV parsing warnings:', result.errors);
    }

    const headers = result.meta.fields || [];
    const data = result.data as DataRow[];

    if (headers.length === 0) {
      throw new Error('No columns found in CSV file');
    }

    if (data.length === 0) {
      throw new Error('No data rows found in CSV file');
    }

    return { headers, data };
  } catch (error) {
    console.error('CSV parsing error:', error);
    throw new Error('Failed to parse CSV file. Please check the file format.');
  }
}

/**
 * Converts data rows back to CSV format and triggers download
 */
export function exportToCSV(headers: string[], data: DataRow[], filename: string = 'cleaned_data.csv'): void {
  try {
    // Convert data to CSV string using PapaParse unparse
    const csvContent = Papa.unparse({
      fields: headers,
      data: data.map(row => headers.map(header => row[header] ?? ''))
    });

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      // Create download link
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up URL
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error('Export failed:', error);
    throw new Error('Failed to export CSV file');
  }
}

/**
 * Generates a filename with timestamp for the exported CSV
 */
export function generateExportFilename(originalFilename?: string): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  
  if (originalFilename) {
    const nameWithoutExt = originalFilename.replace(/\.csv$/i, '');
    return `${nameWithoutExt}_cleaned_${timestamp}.csv`;
  }
  
  return `asolyzer_export_${timestamp}.csv`;
}