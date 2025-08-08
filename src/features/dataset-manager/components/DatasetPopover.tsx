import React from 'react';
import { Dataset } from '../../../state/useDataStore';

interface DatasetPopoverProps {
  dataset: Dataset;
}

const DatasetPopover: React.FC<DatasetPopoverProps> = ({ dataset }) => {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div 
      className="dataset-popover"
      style={{
        position: 'absolute',
        left: '100%',
        top: '0',
        marginLeft: '0.5rem',
        zIndex: 50,
        backgroundColor: 'hsl(var(--background))',
        border: '1px solid hsl(var(--border-strong))',
        borderRadius: '0.5rem',
        padding: '1rem',
        minWidth: '280px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3), 0 5px 10px rgba(0, 0, 0, 0.2)',
        pointerEvents: 'none'
      }}
    >
      <h4 className="text-section-title" style={{ marginBottom: '0.75rem' }}>
        Dataset Information
      </h4>
      
      <div className="flex-col gap-2">
        <div className="flex-between">
          <span className="text-description">Original File:</span>
          <span className="text-mono" style={{ fontSize: '0.75rem' }}>
            {dataset.info.originalFilename}
          </span>
        </div>
        
        <div className="flex-between">
          <span className="text-description">File Size:</span>
          <span className="text-highlight">
            {formatFileSize(dataset.info.size)}
          </span>
        </div>
        
        <div className="flex-between">
          <span className="text-description">Total Rows:</span>
          <span className="text-highlight">
            {dataset.data.length.toLocaleString()}
          </span>
        </div>
        
        <div className="flex-between">
          <span className="text-description">Total Columns:</span>
          <span className="text-highlight">
            {dataset.headers.length}
          </span>
        </div>
        
        <div className="flex-between">
          <span className="text-description">Uploaded:</span>
          <span className="text-description" style={{ fontSize: '0.75rem' }}>
            {formatDate(dataset.info.uploadedAt)}
          </span>
        </div>
        
        {dataset.transformationLog.length > 0 && (
          <div className="flex-between">
            <span className="text-description">Transformations:</span>
            <span className="badge badge-info">
              {dataset.transformationLog.length}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default DatasetPopover;