import React, { useState } from 'react';
import { useDataStore } from '../../../state/useDataStore';
import { exportToCSV } from '../../../lib/csv';
import FileDropzone from '../../data-upload/components/FileDropzone';
import DatasetList from './DatasetList';
import AdvancedExportModal from './AdvancedExportModal';

const DatasetManager: React.FC = () => {
  const { 
    getDatasetCount, 
    getActiveDataset, 
    toggleLeftPanel
  } = useDataStore();
  
  const [showAdvancedExport, setShowAdvancedExport] = useState(false);
  
  const datasetCount = getDatasetCount();
  const activeDataset = getActiveDataset();

  const handleExport = () => {
    if (!activeDataset) return;
    
    try {
      const filename = `${activeDataset.info.name}.csv`;
      exportToCSV(activeDataset.headers, activeDataset.data, filename);
    } catch (error) {
      alert('Failed to export CSV file. Please try again.');
      console.error('Export error:', error);
    }
  };

  return (
    <>
      {/* Header with controls */}
      <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
        <h2 className="text-subtitle">
          {datasetCount === 0 ? 'Data Import' : 'Dataset Manager'}
        </h2>
        
        <button
          onClick={toggleLeftPanel}
          className="btn btn-sm collapse-button"
          title="Collapse panel"
        >
          <svg 
            width="16" 
            height="16" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      </div>

      {datasetCount === 0 ? (
        /* Initial state - only dropzone */
        <FileDropzone />
      ) : (
        /* Multi-dataset view */
        <div className="flex-col" style={{ height: '100%' }}>
          {/* Add new dataset section */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3 className="text-section-title" style={{ marginBottom: '1rem' }}>
              Add Dataset
            </h3>
            <FileDropzone compact />
          </div>

          {/* Dataset list */}
          <div className="flex-1 overflow-hidden">
            <h3 className="text-section-title" style={{ marginBottom: '1rem' }}>
              Active Datasets ({datasetCount})
            </h3>
            <DatasetList />
          </div>

          
        </div>
      )}
    </>
  );
};

export default DatasetManager;