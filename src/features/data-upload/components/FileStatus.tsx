import React from 'react';
import { useDataStore } from '../../../state/useDataStore';

const FileStatus: React.FC = () => {
  const { datasets, activeDatasetId, removeDataset } = useDataStore();
  
  const activeDataset = activeDatasetId ? datasets[activeDatasetId] : null;

  if (!activeDataset) {
    return null;
  }
  
  const { info: fileInfo, headers, data } = activeDataset;

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
  };

  return (
    <div className="file-status card">
      <div className="flex-between">
        <div className="flex-center gap-2">
          <svg width="16" height="16" className="text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-section-title text-success">File Loaded Successfully</h3>
        </div>
        <button
          onClick={() => removeDataset(activeDataset.id)}
          className="btn btn-small btn-outline"
          title="Remove file"
        >
          <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-col gap-3" style={{fontSize: "0.875rem"}}>
        <div className="flex-between">
          <span className="text-description">File:</span>
          <span className="text-primary" style={{
            whiteSpace: "nowrap", 
            overflow: "hidden", 
            textOverflow: "ellipsis", 
            marginLeft: "0.5rem",
            maxWidth: "60%"
          }} title={fileInfo.originalFilename}>
            {fileInfo.name}
          </span>
        </div>
        
        <div className="flex-between">
          <span className="text-description">Size:</span>
          <span className="text-primary">{formatFileSize(fileInfo.size)}</span>
        </div>
        
        <div className="flex-between">
          <span className="text-description">Uploaded:</span>
          <span className="text-primary">{formatDate(fileInfo.uploadedAt)}</span>
        </div>
        
        <div className="flex-between">
          <span className="text-description">Rows:</span>
          <span className="text-highlight">{data.length.toLocaleString()}</span>
        </div>

        <div className="flex-between">
          <span className="text-description">Columns:</span>
          <span className="text-highlight">{headers.length}</span>
        </div>
      </div>

      {/* SIMPLIFIED: Show only first 3-4 columns with +X more */}
      {headers.length > 0 && (
        <div style={{paddingTop: '1rem', borderTop: '1px solid hsl(var(--border-subtle))'}}>
          <p className="text-description" style={{marginBottom: '0.5rem'}}>Column Preview:</p>
          <div className="flex gap-2" style={{flexWrap: 'wrap'}}>
            {headers.slice(0, 4).map((header: string, index: number) => (
              <span
                key={index}
                className="badge badge-categorical"
              >
                {header}
              </span>
            ))}
            {headers.length > 4 && (
              <span className="badge badge-more">
                +{headers.length - 4} more
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileStatus;