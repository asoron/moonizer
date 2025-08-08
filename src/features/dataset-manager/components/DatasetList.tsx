import React, { useState } from 'react';
import { useDataStore } from '../../../state/useDataStore';
import { exportToCSV } from '../../../lib/csv';
import DatasetPopover from './DatasetPopover';
import AdvancedExportModal from './AdvancedExportModal';

const DatasetList: React.FC = () => {
  const { 
    getAllDatasets, 
    activeDatasetId, 
    setActiveDataset, 
    removeDataset, 
    renameDataset 
  } = useDataStore();
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [hoveredDataset, setHoveredDataset] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showAdvancedExport, setShowAdvancedExport] = useState(false);

  const datasets = getAllDatasets();

  const handleStartRename = (dataset: any) => {
    setEditingId(dataset.id);
    setEditingName(dataset.info.name);
  };

  const handleSaveRename = () => {
    if (editingId && editingName.trim()) {
      renameDataset(editingId, editingName.trim());
    }
    setEditingId(null);
    setEditingName('');
  };

  const handleCancelRename = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleRemoveDataset = (datasetId: string) => {
    setShowDeleteConfirm(datasetId);
  };

  const confirmRemoveDataset = () => {
    if (showDeleteConfirm) {
      removeDataset(showDeleteConfirm);
      setShowDeleteConfirm(null);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="flex-col gap-3">
        {datasets.map((dataset) => (
          <div key={dataset.id} className="relative">
            <div
              className={`dataset-item ${dataset.id === activeDatasetId ? 'dataset-item-active' : ''}`}
              onMouseEnter={() => setHoveredDataset(dataset.id)}
              onMouseLeave={() => setHoveredDataset(null)}
            >
              {/* Modern Card Header */}
              <div className="dataset-card-header">
                {editingId === dataset.id ? (
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={handleSaveRename}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveRename();
                      if (e.key === 'Escape') handleCancelRename();
                    }}
                    className="input input-sm"
                    style={{ 
                      fontSize: '0.875rem', 
                      fontWeight: '600',
                      background: 'transparent',
                      border: '1px solid hsl(var(--primary-accent))',
                      flex: 1
                    }}
                    autoFocus
                    onFocus={(e) => e.target.select()}
                  />
                ) : (
                  <h4 
                    className="dataset-name"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartRename(dataset);
                    }}
                    title="Click to rename"
                    style={{ flex: 1, margin: 0 }}
                  >
                    {dataset.info.name}
                  </h4>
                )}
                
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  {/* Quick Download button */}
                  <button
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      try {
                        const filename = `${dataset.info.name}.csv`;
                        exportToCSV(dataset.headers, dataset.data, filename);
                      } catch (error) {
                        alert('Failed to export CSV file. Please try again.');
                        console.error('Export error:', error);
                      }
                    }}
                    className="dataset-download-btn"
                    title="Quick download CSV"
                  >
                    <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </button>
                  
                  {/* Advanced Export button */}
                  {dataset.id === activeDatasetId && (
                    <button
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        setShowAdvancedExport(true);
                      }}
                      className="dataset-download-btn"
                      title="Advanced export options"
                      style={{
                        background: 'linear-gradient(135deg, hsl(var(--primary-accent)), hsl(var(--accent-cyan)))',
                        color: 'white',
                        border: 'none'
                      }}
                    >
                      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                      </svg>
                    </button>
                  )}
                  
                  {/* Close button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveDataset(dataset.id);
                    }}
                    className="dataset-close-btn"
                    title="Remove dataset"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Modern Card Body */}
              <div 
                className="dataset-card-body cursor-pointer"
                onClick={() => setActiveDataset(dataset.id)}
              >
                {/* Dataset statistics */}
                <div className="dataset-info">
                  <div className="dataset-stat-row">
                    <span className="dataset-stat-label">Rows</span>
                    <span className="dataset-stat-value rows">{dataset.data.length.toLocaleString()}</span>
                  </div>
                  <div className="dataset-stat-row">
                    <span className="dataset-stat-label">Columns</span>
                    <span className="dataset-stat-value columns">{dataset.headers.length}</span>
                  </div>
                  <div className="dataset-stat-row">
                    <span className="dataset-stat-label">Size</span>
                    <span className="dataset-stat-value">{(dataset.info.size / 1024).toFixed(1)} KB</span>
                  </div>
                  <div className="dataset-stat-row">
                    <span className="dataset-stat-label">Uploaded</span>
                    <span className="dataset-stat-value">{new Date(dataset.info.uploadedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Loading/analyzing indicator */}
                {dataset.isAnalyzing && (
                  <div className="flex items-center gap-2" style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid hsl(var(--border-subtle))' }}>
                    <div className="loading-spinner" style={{ width: '12px', height: '12px' }}></div>
                    <span className="text-description" style={{ fontSize: '0.75rem' }}>Analyzing...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Hover popover */}
            {hoveredDataset === dataset.id && (
              <DatasetPopover dataset={dataset} />
            )}
          </div>
        ))}
      </div>

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-60 flex-center bg-black bg-opacity-50">
          <div className="card" style={{ maxWidth: '400px', margin: '1rem' }}>
            <h3 className="text-section-title" style={{ marginBottom: '1rem' }}>
              Remove Dataset
            </h3>
            <p className="text-description" style={{ marginBottom: '1.5rem' }}>
              Are you sure you want to remove this dataset? All unsaved changes will be lost.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="btn btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                onClick={confirmRemoveDataset}
                className="btn btn-danger flex-1"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Advanced Export Modal */}
      <AdvancedExportModal 
        isOpen={showAdvancedExport} 
        onClose={() => setShowAdvancedExport(false)} 
      />
    </div>
  );
};

export default DatasetList;