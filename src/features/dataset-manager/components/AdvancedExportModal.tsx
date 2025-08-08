import React, { useState } from 'react';
import { useDataStore } from '../../../state/useDataStore';
import { exportToCSV } from '../../../lib/csv';

interface AdvancedExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AdvancedExportModal: React.FC<AdvancedExportModalProps> = ({ isOpen, onClose }) => {
  const { getActiveDataset } = useDataStore();
  const activeDataset = getActiveDataset();
  
  const [selectedColumns, setSelectedColumns] = useState<string[]>(activeDataset?.headers || []);
  const [includeTransformationLog, setIncludeTransformationLog] = useState(true);
  const [exportFormat, setExportFormat] = useState<'csv' | 'json' | 'zip'>('csv');
  const [filename, setFilename] = useState(activeDataset?.info.name || 'export');

  if (!isOpen || !activeDataset) return null;

  const handleColumnToggle = (columnName: string) => {
    setSelectedColumns(prev => 
      prev.includes(columnName) 
        ? prev.filter(col => col !== columnName)
        : [...prev, columnName]
    );
  };

  const handleSelectAll = () => {
    setSelectedColumns(activeDataset.headers);
  };

  const handleSelectNone = () => {
    setSelectedColumns([]);
  };

  const handleExport = async () => {
    if (selectedColumns.length === 0) {
      alert('Please select at least one column to export.');
      return;
    }

    try {
      if (exportFormat === 'csv') {
        // Filter data to only selected columns
        const filteredData = activeDataset.data.map(row => {
          const filteredRow: any = {};
          selectedColumns.forEach(col => {
            filteredRow[col] = row[col];
          });
          return filteredRow;
        });

        exportToCSV(selectedColumns, filteredData, `${filename}.csv`);
      } 
      else if (exportFormat === 'json') {
        // Export as JSON
        const exportData = {
          dataset: {
            info: activeDataset.info,
            headers: selectedColumns,
            data: activeDataset.data.map(row => {
              const filteredRow: any = {};
              selectedColumns.forEach(col => {
                filteredRow[col] = row[col];
              });
              return filteredRow;
            }),
            rowCount: activeDataset.data.length,
            columnCount: selectedColumns.length
          },
          ...(includeTransformationLog && {
            transformations: activeDataset.transformationLog
          }),
          exportedAt: new Date().toISOString(),
          exportedBy: 'DataSage v1.0'
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
          type: 'application/json' 
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
      else if (exportFormat === 'zip') {
        // For ZIP export, we'd need a library like JSZip
        // For now, we'll export both CSV and JSON separately
        alert('ZIP export not yet implemented. Exporting CSV and JSON separately.');
        
        // Export CSV
        const filteredData = activeDataset.data.map(row => {
          const filteredRow: any = {};
          selectedColumns.forEach(col => {
            filteredRow[col] = row[col];
          });
          return filteredRow;
        });
        exportToCSV(selectedColumns, filteredData, `${filename}_data.csv`);
        
        // Export metadata as JSON
        const metadata = {
          dataset: {
            info: activeDataset.info,
            headers: selectedColumns,
            rowCount: activeDataset.data.length,
            columnCount: selectedColumns.length
          },
          transformations: activeDataset.transformationLog,
          exportedAt: new Date().toISOString(),
          exportedBy: 'DataSage v1.0'
        };
        
        const blob = new Blob([JSON.stringify(metadata, null, 2)], { 
          type: 'application/json' 
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${filename}_metadata.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }

      onClose();
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    }
  };

  return (
    <>
      {/* Modern Overlay with Backdrop Blur */}
      <div 
        className="fixed inset-0 z-50"
        style={{
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(8px)',
          opacity: isOpen ? 1 : 0,
          transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
          pointerEvents: isOpen ? 'auto' : 'none'
        }}
        onClick={onClose}
      />

      {/* Modern Modal Container */}
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-6"
        style={{ pointerEvents: 'none' }}
      >
        <div 
          style={{
            width: '100%',
            maxWidth: '700px',
            maxHeight: '85vh',
            pointerEvents: 'auto',
            transform: isOpen ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(20px)',
            transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)',
            background: 'hsl(var(--surface))',
            borderRadius: '1rem',
            border: '1px solid hsl(var(--border-strong))',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05)',
            overflow: 'hidden'
          }}
        >
          {/* Modern Header */}
          <div 
            style={{
              padding: '2rem 2rem 1.5rem 2rem',
              borderBottom: '1px solid hsl(var(--border-subtle))',
              background: 'linear-gradient(135deg, hsl(var(--background)) 0%, hsl(var(--surface-hover)) 100%)'
            }}
          >
            <div className="flex-between">
              <div>
                <h2 className="text-title" style={{marginBottom: '0.5rem'}}>
                  Advanced Export
                </h2>
                <p className="text-description">
                  Export your data with custom column selection and formats
                </p>
              </div>
              <button 
                onClick={onClose}
                className="btn btn-outline btn-small"
                title="Close"
                style={{
                  padding: '0.5rem',
                  borderRadius: '0.5rem'
                }}
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Modern Content Area */}
          <div 
            style={{
              padding: '2rem',
              overflow: 'auto',
              maxHeight: 'calc(85vh - 200px)'
            }}
          >
            <div className="flex-col gap-8">
            {/* Filename */}
            <div className="flex-col gap-2">
              <label className="text-section-title">Filename</label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="input"
                placeholder="Enter filename"
              />
            </div>

            {/* Modern Format Selection */}
            <div className="flex-col gap-3">
              <label className="text-section-title">Export Format</label>
              <div className="grid gap-3" style={{gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))'}}>
                <label 
                  className={`card-interactive ${exportFormat === 'csv' ? 'card-selected' : ''}`}
                  style={{
                    padding: '1rem',
                    cursor: 'pointer',
                    border: exportFormat === 'csv' ? '2px solid hsl(var(--primary-accent))' : '1px solid hsl(var(--border-subtle))',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <input
                    type="radio"
                    value="csv"
                    checked={exportFormat === 'csv'}
                    onChange={(e) => setExportFormat(e.target.value as 'csv')}
                    style={{marginBottom: '0.5rem'}}
                  />
                  <div className="text-section-title" style={{marginBottom: '0.25rem'}}>CSV</div>
                  <div className="text-description" style={{fontSize: '0.8rem'}}>Data only, lightweight</div>
                </label>
                
                <label 
                  className={`card-interactive ${exportFormat === 'json' ? 'card-selected' : ''}`}
                  style={{
                    padding: '1rem',
                    cursor: 'pointer',
                    border: exportFormat === 'json' ? '2px solid hsl(var(--primary-accent))' : '1px solid hsl(var(--border-subtle))',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <input
                    type="radio"
                    value="json"
                    checked={exportFormat === 'json'}
                    onChange={(e) => setExportFormat(e.target.value as 'json')}
                    style={{marginBottom: '0.5rem'}}
                  />
                  <div className="text-section-title" style={{marginBottom: '0.25rem'}}>JSON</div>
                  <div className="text-description" style={{fontSize: '0.8rem'}}>With metadata & history</div>
                </label>
                
                <label 
                  className={`card-interactive ${exportFormat === 'zip' ? 'card-selected' : ''}`}
                  style={{
                    padding: '1rem',
                    cursor: 'pointer',
                    border: exportFormat === 'zip' ? '2px solid hsl(var(--primary-accent))' : '1px solid hsl(var(--border-subtle))',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <input
                    type="radio"
                    value="zip"
                    checked={exportFormat === 'zip'}
                    onChange={(e) => setExportFormat(e.target.value as 'zip')}
                    style={{marginBottom: '0.5rem'}}
                  />
                  <div className="text-section-title" style={{marginBottom: '0.25rem'}}>ZIP</div>
                  <div className="text-description" style={{fontSize: '0.8rem'}}>Complete package</div>
                </label>
              </div>
            </div>

            {/* Transformation Log Option */}
            {(exportFormat === 'json' || exportFormat === 'zip') && (
              <div className="flex-col gap-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={includeTransformationLog}
                    onChange={(e) => setIncludeTransformationLog(e.target.checked)}
                  />
                  <span className="text-section-title">Include Transformation Log</span>
                </label>
                <p className="text-description">
                  Export the complete history of transformations applied to this dataset.
                </p>
              </div>
            )}

            {/* Modern Column Selection */}
            <div className="flex-col gap-4">
              <div className="flex-between">
                <div>
                  <label className="text-section-title">Select Columns</label>
                  <div className="text-description" style={{marginTop: '0.25rem'}}>
                    {selectedColumns.length} of {activeDataset.headers.length} columns selected
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={handleSelectAll}
                    className="btn btn-outline btn-small"
                    style={{
                      fontSize: '0.8rem',
                      padding: '0.4rem 0.8rem'
                    }}
                  >
                    All
                  </button>
                  <button 
                    onClick={handleSelectNone}
                    className="btn btn-outline btn-small"
                    style={{
                      fontSize: '0.8rem',
                      padding: '0.4rem 0.8rem'
                    }}
                  >
                    None
                  </button>
                </div>
              </div>
              
              <div 
                style={{
                  maxHeight: '240px',
                  overflow: 'auto',
                  padding: '1.5rem',
                  border: '1px solid hsl(var(--border-subtle))',
                  borderRadius: '0.75rem',
                  background: 'linear-gradient(135deg, hsl(var(--background)) 0%, hsl(var(--surface-hover)) 100%)'
                }}
              >
                <div 
                  className="grid gap-3"
                  style={{
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))'
                  }}
                >
                  {activeDataset.headers.map(column => (
                    <label 
                      key={column} 
                      className="flex items-center gap-3 p-2 rounded-md cursor-pointer transition-all hover:bg-[hsl(var(--surface-hover))]"
                      style={{
                        border: selectedColumns.includes(column) ? '1px solid hsl(var(--primary-accent))' : '1px solid transparent',
                        backgroundColor: selectedColumns.includes(column) ? 'hsl(var(--primary-accent) / 0.1)' : 'transparent'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedColumns.includes(column)}
                        onChange={() => handleColumnToggle(column)}
                        style={{
                          accentColor: 'hsl(var(--primary-accent))',
                          transform: 'scale(1.1)'
                        }}
                      />
                      <span 
                        className="text-primary" 
                        style={{
                          fontSize: '0.875rem',
                          fontWeight: selectedColumns.includes(column) ? '600' : '500'
                        }}
                      >
                        {column}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            </div>
          </div>

          {/* Modern Footer with Export Actions */}
          <div 
            style={{
              padding: '1.5rem 2rem',
              borderTop: '1px solid hsl(var(--border-subtle))',
              background: 'hsl(var(--background))',
              display: 'flex',
              gap: '1rem',
              alignItems: 'center'
            }}
          >
            <div style={{flex: 1}}>
              <div className="text-description" style={{fontSize: '0.8rem'}}>
                {selectedColumns.length === 0 
                  ? 'Select at least one column to export'
                  : `Ready to export ${selectedColumns.length} column${selectedColumns.length !== 1 ? 's' : ''} as ${exportFormat.toUpperCase()}`
                }
              </div>
            </div>
            
            <div className="flex gap-3">
              <button 
                onClick={onClose}
                className="btn btn-outline"
                style={{
                  padding: '0.75rem 1.5rem'
                }}
              >
                Cancel
              </button>
              <button 
                onClick={handleExport}
                disabled={selectedColumns.length === 0}
                className="btn btn-primary"
                style={{
                  padding: '0.75rem 1.5rem',
                  background: selectedColumns.length === 0 
                    ? 'hsl(var(--text-tertiary))' 
                    : 'linear-gradient(135deg, hsl(var(--primary-accent)), hsl(var(--accent-cyan)))',
                  fontWeight: '600',
                  minWidth: '120px'
                }}
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{marginRight: '0.5rem'}}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export {exportFormat.toUpperCase()}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdvancedExportModal;