import { create } from 'zustand';
import { analyzeDataset, type AnalysisReport } from '../lib/dataAnalysis';

export interface DataRow {
  [key: string]: string | number | null;
}

export interface DatasetInfo {
  id: string;
  name: string; // Editable name
  originalFilename: string;
  size: number;
  uploadedAt: Date;
}

export interface TransformationLog {
  id: string;
  operation: string;
  columnName?: string;
  parameters?: any;
  timestamp: Date;
}

export interface DatasetSnapshot {
  headers: string[];
  data: DataRow[];
  analysisReport: AnalysisReport | null;
  transformationLogLength: number;
}

export interface Dataset {
  id: string;
  info: DatasetInfo;
  headers: string[];
  data: DataRow[];
  analysisReport: AnalysisReport | null;
  isAnalyzing: boolean;
  transformationLog: TransformationLog[];
  undoStack: DatasetSnapshot[];
  redoStack: DatasetSnapshot[];
  canUndo: boolean;
  canRedo: boolean;
}

import { parseCSV } from '../lib/csv';

interface DataState {
  // ... (existing state properties)
  loadSampleDataset: () => void;
  // Multi-dataset management
  datasets: { [id: string]: Dataset };
  activeDatasetId: string | null;
  
  // UI state
  isLoading: boolean;
  error: string | null;
  editingColumnId: string | null;
  
  // Panel collapse states
  leftPanelCollapsed: boolean;
  rightPanelCollapsed: boolean;
  
  // Dataset management actions
  addDataset: (fileInfo: { name: string; size: number }, headers: string[], data: DataRow[]) => void;
  removeDataset: (datasetId: string) => void;
  setActiveDataset: (datasetId: string) => void;
  renameDataset: (datasetId: string, newName: string) => void;
  
  // UI actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setEditingColumnId: (columnId: string | null) => void;
  toggleLeftPanel: () => void;
  toggleRightPanel: () => void;
  
  // Data manipulation actions (operate on active dataset)
  deleteColumn: (columnName: string) => void;
  fillNullsWithMean: (columnName: string) => void;
  fillNullsWithMedian: (columnName: string) => void;
  fillNullsWithValue: (columnName: string, value: any) => void;
  fillNullsWithMode: (columnName: string) => void;
  fillNullsWithUnknown: (columnName: string) => void;
  deleteRowsWithNulls: (columnName: string) => void;
  normalizeMinMax: (columnName: string) => void;
  standardizeZScore: (columnName: string) => void;
  scaleToRange: (columnName: string, newMin: number, newMax: number) => void;
  robustScale: (columnName: string) => void;
  maxAbsScale: (columnName: string) => void;
  logTransform: (columnName: string) => void;
  oneHotEncode: (columnName: string) => void;
  ordinalEncode: (columnName: string, order?: string[]) => void;
  frequencyEncode: (columnName: string) => void;
  rareCategoryBucketing: (columnName: string, threshold: number) => void;
  clipOutliersIQR: (columnName: string, factor?: number) => void;
  
  // Text transformation functions
  convertToUppercase: (columnName: string) => void;
  convertToLowercase: (columnName: string) => void;
  trimWhitespace: (columnName: string) => void;
  forceConvertToNumeric: (columnName: string) => void;
  forceConvertToText: (columnName: string) => void;
  findAndReplace: (columnName: string, findValue: string, replaceValue: string) => void;
  
  // Undo/Redo functions
  undoLastTransformation: () => void;
  redoLastTransformation: () => void;
  
  // Computed getters
  getActiveDataset: () => Dataset | null;
  getAllDatasets: () => Dataset[];
  getDatasetCount: () => number;
}

// Helper function to generate unique IDs
const generateId = () => `dataset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Helper function to log transformations
const logTransformation = (operation: string, columnName?: string, parameters?: any): TransformationLog => ({
  id: generateId(),
  operation,
  columnName,
  parameters,
  timestamp: new Date()
});

// Helper function to create dataset snapshot
const createSnapshot = (dataset: Dataset): DatasetSnapshot => ({
  headers: [...dataset.headers],
  data: dataset.data.map(row => ({ ...row })), // Deep copy
  analysisReport: dataset.analysisReport ? { ...dataset.analysisReport } : null,
  transformationLogLength: dataset.transformationLog.length
});

// Helper function to apply snapshot to dataset
const applySnapshot = (dataset: Dataset, snapshot: DatasetSnapshot): Dataset => ({
  ...dataset,
  headers: [...snapshot.headers],
  data: snapshot.data.map(row => ({ ...row })), // Deep copy
  analysisReport: snapshot.analysisReport ? { ...snapshot.analysisReport } : null,
  transformationLog: dataset.transformationLog.slice(0, snapshot.transformationLogLength)
  // canUndo and canRedo will be set by calling function
});

// Helper function to save state before transformation
const saveStateBeforeTransformation = (dataset: Dataset): Dataset => {
  const snapshot = createSnapshot(dataset);
  const newUndoStack = [...dataset.undoStack, snapshot];
  
  // Limit undo stack to 50 operations to prevent memory issues
  if (newUndoStack.length > 50) {
    newUndoStack.shift();
  }
  
  return {
    ...dataset,
    undoStack: newUndoStack,
    redoStack: [], // Clear redo stack when new operation is performed
    canUndo: true,
    canRedo: false
  };
};

// Helper function to execute transformation with undo support
const executeWithUndo = (
  get: () => DataState, 
  set: (state: (state: DataState) => Partial<DataState>) => void, 
  transformFn: (activeDataset: Dataset) => Dataset
) => {
  const state = get();
  const activeDataset = state.getActiveDataset();
  if (!activeDataset) return;

  // Save state before transformation
  const datasetWithSnapshot = saveStateBeforeTransformation(activeDataset);
  
  // Apply transformation
  const transformedDataset = transformFn(datasetWithSnapshot);
  
  // Update canUndo/canRedo flags
  const finalDataset = {
    ...transformedDataset,
    canUndo: transformedDataset.undoStack.length > 0,
    canRedo: transformedDataset.redoStack.length > 0
  };
  

  


  set((state: DataState) => ({
    datasets: { ...state.datasets, [activeDataset.id]: finalDataset }
  }));

  reAnalyzeDataset(finalDataset, set);
};

// Helper function to re-analyze dataset
const reAnalyzeDataset = (dataset: Dataset, setState: any) => {
  setState((state: DataState) => ({
    datasets: {
      ...state.datasets,
      [dataset.id]: { ...dataset, isAnalyzing: true }
    }
  }));

  setTimeout(() => {
    try {
      const report = analyzeDataset(dataset.headers, dataset.data);
      setState((state: DataState) => ({
        datasets: {
          ...state.datasets,
          [dataset.id]: { 
            ...state.datasets[dataset.id], 
            analysisReport: report, 
            isAnalyzing: false 
          }
        }
      }));
    } catch (error) {
      console.error('Re-analysis failed:', error);
      setState((state: DataState) => ({
        datasets: {
          ...state.datasets,
          [dataset.id]: { 
            ...state.datasets[dataset.id], 
            analysisReport: null, 
            isAnalyzing: false 
          }
        }
      }));
    }
  }, 100);
};

export const useDataStore = create<DataState>((set, get) => ({
  // Initial state
  datasets: {},
  activeDatasetId: null,
  isLoading: false,
  error: null,
  editingColumnId: null,
  leftPanelCollapsed: false,
  rightPanelCollapsed: false,

  // Dataset management actions
  addDataset: (fileInfo, headers, data) => {
    const id = generateId();
    const dataset: Dataset = {
      id,
      info: {
        id,
        name: fileInfo.name,
        originalFilename: fileInfo.name,
        size: fileInfo.size,
        uploadedAt: new Date()
      },
      headers,
      data,
      analysisReport: null,
      isAnalyzing: true,
      transformationLog: [],
      undoStack: [],
      redoStack: [],
      canUndo: false,
      canRedo: false
    };

    set(state => ({
      datasets: { ...state.datasets, [id]: dataset },
      activeDatasetId: id,
      isLoading: false,
      error: null
    }));

    // Start analysis
    reAnalyzeDataset(dataset, set);
  },

  removeDataset: (datasetId) => {
    const state = get();
    const { [datasetId]: removed, ...remainingDatasets } = state.datasets;
    const remainingIds = Object.keys(remainingDatasets);
    
    set({
      datasets: remainingDatasets,
      activeDatasetId: state.activeDatasetId === datasetId 
        ? (remainingIds.length > 0 ? remainingIds[0] : null)
        : state.activeDatasetId,
      editingColumnId: state.activeDatasetId === datasetId ? null : state.editingColumnId
    });
  },

  setActiveDataset: (datasetId) => {
    set({ 
      activeDatasetId: datasetId,
      editingColumnId: null // Clear editing when switching datasets
    });
  },

  renameDataset: (datasetId, newName) => {
    set(state => ({
      datasets: {
        ...state.datasets,
        [datasetId]: {
          ...state.datasets[datasetId],
          info: {
            ...state.datasets[datasetId].info,
            name: newName
          }
        }
      }
    }));
  },

  // UI actions
  setLoading: (isLoading) => set({ isLoading }),
  
  setError: (error) => set({ error, isLoading: false }),
  
  setEditingColumnId: (editingColumnId) => set({ editingColumnId }),
  
  toggleLeftPanel: () => set(state => ({ leftPanelCollapsed: !state.leftPanelCollapsed })),
  
  toggleRightPanel: () => set(state => ({ rightPanelCollapsed: !state.rightPanelCollapsed })),

  // Data manipulation actions (operate on active dataset)
  deleteColumn: (columnName) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    // Save state before transformation
    const datasetWithSnapshot = saveStateBeforeTransformation(activeDataset);

    const newHeaders = activeDataset.headers.filter(header => header !== columnName);
    const newData = activeDataset.data.map(row => {
      const { [columnName]: deletedColumn, ...newRow } = row;
      return newRow;
    });

    const updatedDataset = {
      ...datasetWithSnapshot,
      headers: newHeaders,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('deleteColumn', columnName)
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  fillNullsWithMean: (columnName) => {
    executeWithUndo(get, set, (dataset) => {
      const columnValues = dataset.data.map(row => row[columnName]);
      const numericValues = columnValues
        .filter(val => val !== null && val !== undefined && val !== '')
        .map(val => typeof val === 'number' ? val : Number(val))
        .filter(val => !isNaN(val));

      if (numericValues.length === 0) return dataset;

      const mean = numericValues.reduce((sum, val) => sum + val, 0) / numericValues.length;
      
      const newData = dataset.data.map(row => ({
        ...row,
        [columnName]: row[columnName] === null || row[columnName] === undefined || row[columnName] === '' 
          ? mean 
          : row[columnName]
      }));

      return {
        ...dataset,
        data: newData,
        transformationLog: [
          ...dataset.transformationLog,
          logTransformation('fillNullsWithMean', columnName, { mean })
        ]
      };
    });
  },

  fillNullsWithMedian: (columnName) => {
    executeWithUndo(get, set, (dataset) => {
      const columnValues = dataset.data.map(row => row[columnName]);
      const numericValues = columnValues
        .filter(val => val !== null && val !== undefined && val !== '')
        .map(val => typeof val === 'number' ? val : Number(val))
        .filter(val => !isNaN(val))
        .sort((a, b) => a - b);

      if (numericValues.length === 0) return dataset;

      const median = numericValues.length % 2 === 0
        ? (numericValues[numericValues.length / 2 - 1] + numericValues[numericValues.length / 2]) / 2
        : numericValues[Math.floor(numericValues.length / 2)];
      
      const newData = dataset.data.map(row => ({
        ...row,
        [columnName]: row[columnName] === null || row[columnName] === undefined || row[columnName] === '' 
          ? median 
          : row[columnName]
      }));

      return {
        ...dataset,
        data: newData,
        transformationLog: [
          ...dataset.transformationLog,
          logTransformation('fillNullsWithMedian', columnName, { median })
        ]
      };
    });
  },

  fillNullsWithValue: (columnName, value) => {
    executeWithUndo(get, set, (dataset) => {
      const newData = dataset.data.map(row => ({
        ...row,
        [columnName]: row[columnName] === null || row[columnName] === undefined || row[columnName] === '' 
          ? value 
          : row[columnName]
      }));

      return {
        ...dataset,
        data: newData,
        transformationLog: [
          ...dataset.transformationLog,
          logTransformation('fillNullsWithValue', columnName, { value })
        ]
      };
    });
  },

  fillNullsWithMode: (columnName) => {
    executeWithUndo(get, set, (dataset) => {
      const columnValues = dataset.data.map(row => row[columnName]);
      const nonNullValues = columnValues.filter(val => val !== null && val !== undefined && val !== '');
      
      if (nonNullValues.length === 0) return dataset;

      // Calculate mode (most frequent value)
      const frequency = new Map<string | number, number>();
      for (const value of nonNullValues) {
        const key = String(value);
        frequency.set(key, (frequency.get(key) || 0) + 1);
      }

      let mode: string | number = 'N/A';
      let maxCount = 0;
      for (const [value, count] of frequency.entries()) {
        if (count > maxCount) {
          maxCount = count;
          mode = value;
        }
      }

      // Convert back to original type if it was numeric
      const originalValue = nonNullValues.find(val => String(val) === mode);
      if (originalValue !== undefined && originalValue !== null) {
        mode = originalValue;
      }

      // If no mode found, use 'Unknown'
      const finalMode = mode === 'N/A' ? 'Unknown' : mode;

      const newData = dataset.data.map(row => ({
        ...row,
        [columnName]: row[columnName] === null || row[columnName] === undefined || row[columnName] === '' 
          ? finalMode 
          : row[columnName]
      }));

      return {
        ...dataset,
        data: newData,
        transformationLog: [
          ...dataset.transformationLog,
          logTransformation('fillNullsWithMode', columnName, { mode: finalMode, frequency: maxCount })
        ]
      };
    });
  },

  fillNullsWithUnknown: (columnName) => {
    executeWithUndo(get, set, (dataset) => {
      const newData = dataset.data.map(row => ({
        ...row,
        [columnName]: row[columnName] === null || row[columnName] === undefined || row[columnName] === '' 
          ? 'Unknown' 
          : row[columnName]
      }));

      return {
        ...dataset,
        data: newData,
        transformationLog: [
          ...dataset.transformationLog,
          logTransformation('fillNullsWithUnknown', columnName)
        ]
      };
    });
  },

  deleteRowsWithNulls: (columnName) => {
    executeWithUndo(get, set, (dataset) => {
      const newData = dataset.data.filter(row => 
        row[columnName] !== null && row[columnName] !== undefined && row[columnName] !== ''
      );

      return {
        ...dataset,
        data: newData,
        transformationLog: [
          ...dataset.transformationLog,
          logTransformation('deleteRowsWithNulls', columnName)
        ]
      };
    });
  },

  normalizeMinMax: (columnName) => {
    executeWithUndo(get, set, (dataset) => {
      const columnValues = dataset.data.map(row => row[columnName]);
      const numericValues = columnValues
        .filter(val => val !== null && val !== undefined && val !== '')
        .map(val => typeof val === 'number' ? val : Number(val))
        .filter(val => !isNaN(val));

      if (numericValues.length === 0) return dataset;

      const min = Math.min(...numericValues);
      const max = Math.max(...numericValues);
      const range = max - min;

      if (range === 0) return dataset;

      const newData = dataset.data.map(row => {
        const value = row[columnName];
        if (value === null || value === undefined || value === '') return row;
        const numValue = typeof value === 'number' ? value : Number(value);
        if (isNaN(numValue)) return row;
        
        return {
          ...row,
          [columnName]: (numValue - min) / range
        };
      });

      return {
        ...dataset,
        data: newData,
        transformationLog: [
          ...dataset.transformationLog,
          logTransformation('normalizeMinMax', columnName, { min, max })
        ]
      };
    });
  },

  standardizeZScore: (columnName) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const columnValues = activeDataset.data.map(row => row[columnName]);
    const numericValues = columnValues
      .filter(val => val !== null && val !== undefined && val !== '')
      .map(val => typeof val === 'number' ? val : Number(val))
      .filter(val => !isNaN(val));

    if (numericValues.length === 0) return;

    const mean = numericValues.reduce((sum, val) => sum + val, 0) / numericValues.length;
    const variance = numericValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / numericValues.length;
    const stdDev = Math.sqrt(variance);

    if (stdDev === 0) return;

    const newData = activeDataset.data.map(row => {
      const value = row[columnName];
      if (value === null || value === undefined || value === '') return row;
      const numValue = typeof value === 'number' ? value : Number(value);
      if (isNaN(numValue)) return row;
      
      return {
        ...row,
        [columnName]: (numValue - mean) / stdDev
      };
    });

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('standardizeZScore', columnName, { mean, stdDev })
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  scaleToRange: (columnName, newMin, newMax) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const columnValues = activeDataset.data.map(row => row[columnName]);
    const numericValues = columnValues
      .filter(val => val !== null && val !== undefined && val !== '')
      .map(val => typeof val === 'number' ? val : Number(val))
      .filter(val => !isNaN(val));

    if (numericValues.length === 0) return;

    const min = Math.min(...numericValues);
    const max = Math.max(...numericValues);
    const range = max - min;

    if (range === 0) return;

    const newRange = newMax - newMin;

    const newData = activeDataset.data.map(row => {
      const value = row[columnName];
      if (value === null || value === undefined || value === '') return row;
      const numValue = typeof value === 'number' ? value : Number(value);
      if (isNaN(numValue)) return row;
      
      return {
        ...row,
        [columnName]: newMin + ((numValue - min) / range) * newRange
      };
    });

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('scaleToRange', columnName, { oldMin: min, oldMax: max, newMin, newMax })
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  robustScale: (columnName) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const columnValues = activeDataset.data.map(row => row[columnName]);
    const numericValues = columnValues
      .filter(val => val !== null && val !== undefined && val !== '')
      .map(val => typeof val === 'number' ? val : Number(val))
      .filter(val => !isNaN(val))
      .sort((a, b) => a - b);

    if (numericValues.length === 0) return;

    // Calculate median and IQR
    const median = numericValues.length % 2 === 0
      ? (numericValues[numericValues.length / 2 - 1] + numericValues[numericValues.length / 2]) / 2
      : numericValues[Math.floor(numericValues.length / 2)];

    const q1Index = Math.floor(numericValues.length * 0.25);
    const q3Index = Math.floor(numericValues.length * 0.75);
    const q1 = numericValues[q1Index];
    const q3 = numericValues[q3Index];
    const iqr = q3 - q1;

    if (iqr === 0) return;

    const newData = activeDataset.data.map(row => {
      const value = row[columnName];
      if (value === null || value === undefined || value === '') return row;
      const numValue = typeof value === 'number' ? value : Number(value);
      if (isNaN(numValue)) return row;
      
      return {
        ...row,
        [columnName]: (numValue - median) / iqr
      };
    });

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('robustScale', columnName, { median, q1, q3, iqr })
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  maxAbsScale: (columnName) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const columnValues = activeDataset.data.map(row => row[columnName]);
    const numericValues = columnValues
      .filter(val => val !== null && val !== undefined && val !== '')
      .map(val => typeof val === 'number' ? val : Number(val))
      .filter(val => !isNaN(val));

    if (numericValues.length === 0) return;

    const maxAbs = Math.max(...numericValues.map(val => Math.abs(val)));

    if (maxAbs === 0) return;

    const newData = activeDataset.data.map(row => {
      const value = row[columnName];
      if (value === null || value === undefined || value === '') return row;
      const numValue = typeof value === 'number' ? value : Number(value);
      if (isNaN(numValue)) return row;
      
      return {
        ...row,
        [columnName]: numValue / maxAbs
      };
    });

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('maxAbsScale', columnName, { maxAbs })
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  logTransform: (columnName) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const newData = activeDataset.data.map(row => {
      const value = row[columnName];
      if (value === null || value === undefined || value === '') return row;
      const numValue = typeof value === 'number' ? value : Number(value);
      if (isNaN(numValue) || numValue <= 0) return row; // Log only for positive values
      
      return {
        ...row,
        [columnName]: Math.log1p(numValue) // log1p(x) = log(1 + x) - safer for small values
      };
    });

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('logTransform', columnName)
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  oneHotEncode: (columnName) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const uniqueValues = [...new Set(activeDataset.data.map(row => row[columnName]))];
    const validValues = uniqueValues.filter(val => val !== null && val !== undefined && val !== '');

    const newHeaders = [
      ...activeDataset.headers.filter(h => h !== columnName),
      ...validValues.map(val => `${columnName}_${val}`)
    ];

    const newData = activeDataset.data.map(row => {
      const { [columnName]: originalValue, ...restRow } = row;
      const encodedRow = { ...restRow };
      
      validValues.forEach(val => {
        encodedRow[`${columnName}_${val}`] = originalValue === val ? 1 : 0;
      });
      
      return encodedRow;
    });

    const updatedDataset = {
      ...activeDataset,
      headers: newHeaders,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('oneHotEncode', columnName, { uniqueValues: validValues })
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  ordinalEncode: (columnName, order) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const columnValues = activeDataset.data.map(row => row[columnName]);
    const nonNullValues = columnValues.filter(val => val !== null && val !== undefined && val !== '');
    
    let orderedValues: (string | number)[];
    
    if (order && order.length > 0) {
      // Use user-provided order
      orderedValues = order;
    } else {
      // Order by frequency (most frequent gets lowest number)
      const frequency = new Map<string | number, number>();
      for (const value of nonNullValues) {
        const key = String(value);
        frequency.set(key, (frequency.get(key) || 0) + 1);
      }
      
      orderedValues = Array.from(frequency.entries())
        .sort(([,a], [,b]) => b - a) // Sort by frequency desc
        .map(([value]) => {
          // Convert back to original type
          const originalValue = nonNullValues.find(val => String(val) === value);
          return originalValue || value;
        });
    }

    const valueToIndex = new Map<string, number>();
    orderedValues.forEach((value, index) => {
      valueToIndex.set(String(value), index);
    });

    const newData = activeDataset.data.map(row => {
      const value = row[columnName];
      if (value === null || value === undefined || value === '') return row;
      const encodedValue = valueToIndex.get(String(value));
      return {
        ...row,
        [columnName]: encodedValue !== undefined ? encodedValue : -1 // -1 for unknown values
      };
    });

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('ordinalEncode', columnName, { order: orderedValues })
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  frequencyEncode: (columnName) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const columnValues = activeDataset.data.map(row => row[columnName]);
    const nonNullValues = columnValues.filter(val => val !== null && val !== undefined && val !== '');
    
    // Calculate frequency for each value
    const frequency = new Map<string, number>();
    for (const value of nonNullValues) {
      const key = String(value);
      frequency.set(key, (frequency.get(key) || 0) + 1);
    }

    const newData = activeDataset.data.map(row => {
      const value = row[columnName];
      if (value === null || value === undefined || value === '') return row;
      const freq = frequency.get(String(value)) || 0;
      return {
        ...row,
        [columnName]: freq
      };
    });

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('frequencyEncode', columnName, { frequencies: Object.fromEntries(frequency) })
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  rareCategoryBucketing: (columnName, threshold) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const columnValues = activeDataset.data.map(row => row[columnName]);
    const nonNullValues = columnValues.filter(val => val !== null && val !== undefined && val !== '');
    
    // Calculate frequency for each value
    const frequency = new Map<string, number>();
    for (const value of nonNullValues) {
      const key = String(value);
      frequency.set(key, (frequency.get(key) || 0) + 1);
    }

    // Identify rare categories
    const rareCategories = new Set<string>();
    for (const [value, count] of frequency.entries()) {
      if (count < threshold) {
        rareCategories.add(value);
      }
    }

    const newData = activeDataset.data.map(row => {
      const value = row[columnName];
      if (value === null || value === undefined || value === '') return row;
      const isRare = rareCategories.has(String(value));
      return {
        ...row,
        [columnName]: isRare ? 'Other' : value
      };
    });

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('rareCategoryBucketing', columnName, { threshold, rareCategories: Array.from(rareCategories) })
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  clipOutliersIQR: (columnName, factor = 1.5) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const columnValues = activeDataset.data.map(row => row[columnName]);
    const numericValues = columnValues
      .filter(val => val !== null && val !== undefined && val !== '')
      .map(val => typeof val === 'number' ? val : Number(val))
      .filter(val => !isNaN(val))
      .sort((a, b) => a - b);

    if (numericValues.length === 0) return;

    // Calculate Q1, Q3, and IQR
    const q1Index = Math.floor(numericValues.length * 0.25);
    const q3Index = Math.floor(numericValues.length * 0.75);
    const q1 = numericValues[q1Index];
    const q3 = numericValues[q3Index];
    const iqr = q3 - q1;

    // Calculate outlier bounds
    const lowerBound = q1 - factor * iqr;
    const upperBound = q3 + factor * iqr;

    let clippedCount = 0;
    const newData = activeDataset.data.map(row => {
      const value = row[columnName];
      if (value === null || value === undefined || value === '') return row;
      const numValue = typeof value === 'number' ? value : Number(value);
      if (isNaN(numValue)) return row;
      
      let clippedValue = numValue;
      if (numValue < lowerBound) {
        clippedValue = lowerBound;
        clippedCount++;
      } else if (numValue > upperBound) {
        clippedValue = upperBound;
        clippedCount++;
      }
      
      return {
        ...row,
        [columnName]: clippedValue
      };
    });

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('clipOutliersIQR', columnName, { factor, q1, q3, iqr, lowerBound, upperBound, clippedCount })
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  // Text transformation functions
  convertToUppercase: (columnName) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const newData = activeDataset.data.map(row => ({
      ...row,
      [columnName]: typeof row[columnName] === 'string' ? row[columnName].toUpperCase() : row[columnName]
    }));

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('convertToUppercase', columnName)
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  convertToLowercase: (columnName) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const newData = activeDataset.data.map(row => ({
      ...row,
      [columnName]: typeof row[columnName] === 'string' ? row[columnName].toLowerCase() : row[columnName]
    }));

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('convertToLowercase', columnName)
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  trimWhitespace: (columnName) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const newData = activeDataset.data.map(row => ({
      ...row,
      [columnName]: typeof row[columnName] === 'string' ? row[columnName].trim() : row[columnName]
    }));

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('trimWhitespace', columnName)
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  forceConvertToNumeric: (columnName) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const newData = activeDataset.data.map(row => {
      const value = row[columnName];
      if (value === null || value === undefined || value === '') return { ...row, [columnName]: null };
      
      const numValue = parseFloat(String(value));
      return { ...row, [columnName]: isNaN(numValue) ? null : numValue };
    });

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('forceConvertToNumeric', columnName)
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  forceConvertToText: (columnName) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const newData = activeDataset.data.map(row => ({
      ...row,
      [columnName]: row[columnName] === null || row[columnName] === undefined ? '' : String(row[columnName])
    }));

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('forceConvertToText', columnName)
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  findAndReplace: (columnName, findValue, replaceValue) => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset) return;

    const newData = activeDataset.data.map(row => {
      const currentValue = row[columnName];
      if (String(currentValue) === String(findValue)) {
        return { ...row, [columnName]: replaceValue === '' ? null : replaceValue };
      }
      return row;
    });

    const updatedDataset = {
      ...activeDataset,
      data: newData,
      transformationLog: [
        ...activeDataset.transformationLog,
        logTransformation('findAndReplace', columnName, { findValue, replaceValue })
      ]
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: updatedDataset }
    }));

    reAnalyzeDataset(updatedDataset, set);
  },

  // Undo/Redo functions
  undoLastTransformation: () => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset || !activeDataset.canUndo || activeDataset.undoStack.length === 0) return;

    const lastSnapshot = activeDataset.undoStack[activeDataset.undoStack.length - 1];
    const currentSnapshot = createSnapshot(activeDataset);
    
    const newUndoStack = activeDataset.undoStack.slice(0, -1);
    const newRedoStack = [...activeDataset.redoStack, currentSnapshot];
    
    const restoredDataset = {
      ...applySnapshot(activeDataset, lastSnapshot),
      undoStack: newUndoStack,
      redoStack: newRedoStack,
      canUndo: newUndoStack.length > 0,
      canRedo: true
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: restoredDataset }
    }));

    // Re-analyze if needed
    if (!restoredDataset.analysisReport) {
      reAnalyzeDataset(restoredDataset, set);
    }
  },

  redoLastTransformation: () => {
    const state = get();
    const activeDataset = state.getActiveDataset();
    if (!activeDataset || !activeDataset.canRedo || activeDataset.redoStack.length === 0) return;

    const nextSnapshot = activeDataset.redoStack[activeDataset.redoStack.length - 1];
    const currentSnapshot = createSnapshot(activeDataset);
    
    const newRedoStack = activeDataset.redoStack.slice(0, -1);
    const newUndoStack = [...activeDataset.undoStack, currentSnapshot];
    
    const restoredDataset = {
      ...applySnapshot(activeDataset, nextSnapshot),
      undoStack: newUndoStack,
      redoStack: newRedoStack,
      canUndo: true,
      canRedo: newRedoStack.length > 0
    };

    set(state => ({
      datasets: { ...state.datasets, [activeDataset.id]: restoredDataset }
    }));

    // Re-analyze if needed
    if (!restoredDataset.analysisReport) {
      reAnalyzeDataset(restoredDataset, set);
    }
  },

  // Computed getters
  getActiveDataset: () => {
    const state = get();
    return state.activeDatasetId ? state.datasets[state.activeDatasetId] || null : null;
  },

  getAllDatasets: () => {
    const state = get();
    return Object.values(state.datasets);
  },

  getDatasetCount: () => {
    const state = get();
    return Object.keys(state.datasets).length;
  },
  
  loadSampleDataset: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch('/large-sample.csv');
      const csvText = await response.text();
      const { headers, data } = parseCSV(csvText);
      
      const fileInfo = {
        name: 'large-sample.csv',
        size: csvText.length,
      };

      get().addDataset(fileInfo, headers, data);
    } catch (error) {
      console.error("Failed to load sample dataset:", error);
      set({ error: "Could not load the sample dataset. Please check the console for more details.", isLoading: false });
    }
  },
}));

// Legacy compatibility exports - for components that haven't been updated yet
export const useLegacyDataStore = () => {
  const store = useDataStore();
  const activeDataset = store.getActiveDataset();
  
  return {
    // Legacy properties mapped from active dataset
    fileInfo: activeDataset?.info ? {
      name: activeDataset.info.name,
      size: activeDataset.info.size,
      uploadedAt: activeDataset.info.uploadedAt
    } : null,
    headers: activeDataset?.headers || [],
    data: activeDataset?.data || [],
    analysisReport: activeDataset?.analysisReport || null,
    isAnalyzing: activeDataset?.isAnalyzing || false,
    
    // All store functions (UI state included)
    ...store
  };
};