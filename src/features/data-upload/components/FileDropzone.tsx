import React, { useState, useCallback } from 'react';
import { useDataStore } from '../../../state/useDataStore';
import { parseCSV } from '../../../lib/csv';

interface FileDropzoneProps {
  compact?: boolean;
}

const FileDropzone: React.FC<FileDropzoneProps> = ({ compact = false }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const { addDataset, setLoading, setError, isLoading } = useDataStore();

  const handleFileSelect = useCallback(async (file: File) => {
    if (file.type !== 'text/csv' && !file.name.toLowerCase().endsWith('.csv')) {
      setError('Please select a valid CSV file.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const fileInfo = {
        name: file.name.replace('.csv', ''), // Remove extension for display
        size: file.size,
      };

      const text = await file.text();
      const { headers, data } = parseCSV(text);
      
      if (headers.length === 0) {
        throw new Error('No columns found in the CSV file.');
      }

      addDataset(fileInfo, headers, data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to parse CSV file.';
      setError(errorMessage);
      setLoading(false);
    }
  }, [addDataset, setLoading, setError]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleClick = useCallback(() => {
    if (!isLoading) {
      const inputId = compact ? 'file-input-compact' : 'file-input';
      const fileInput = document.getElementById(inputId) as HTMLInputElement;
      fileInput?.click();
    }
  }, [isLoading, compact]);

  if (compact) {
    return (
      <div className="flex-col gap-3">
        {/* Compact Drag and Drop Zone */}
        <div
          className={`dropzone-compact ${isLoading ? "dropzone-disabled" : ""} ${isDragOver ? "dropzone-active" : ""}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={handleClick}
        >
          <div className="flex items-center gap-3">
            {isLoading ? (
              <div className="loading-spinner" style={{ width: '20px', height: '20px' }}></div>
            ) : (
              <svg 
                width="24" 
                height="24" 
                className="dropzone-compact-icon"
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" 
                />
              </svg>
            )}
            
            <div className="flex-1">
              <p className="dropzone-compact-text">
                {isLoading ? 'Processing...' : 'Drop CSV or click to browse'}
              </p>
            </div>
          </div>
        </div>

        {/* Hidden File Input */}
        <input
          id={`file-input-${compact ? 'compact' : 'main'}`}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileInputChange}
          style={{ display: 'none' }}
        />
      </div>
    );
  }

  return (
    <div className="flex-col gap-4">
      {/* Full Drag and Drop Zone */}
      <div
        className={`dropzone ${isLoading ? "dropzone-disabled" : ""} ${isDragOver ? "dropzone-active" : ""}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
      >
        <div className="flex-col gap-4" style={{alignItems: 'center'}}>
          <div className="flex-center">
            {isLoading ? (
              <div className="loading-spinner"></div>
            ) : (
              <svg 
                width="48" 
                height="48" 
                className="text-highlight"
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={1.5} 
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" 
                />
              </svg>
            )}
          </div>
          
          <div className="text-center">
            <p className="text-subtitle" style={{marginBottom: '0.5rem'}}>
              {isLoading ? 'Processing file...' : 'Drop your CSV file here'}
            </p>
            <p className="text-description">
              {isLoading ? 'Please wait while we parse your data' : 'or click to browse files'}
            </p>
          </div>
          
          <p className="text-description text-center">
            Supports CSV files up to 100MB
          </p>
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        id="file-input"
        type="file"
        accept=".csv,text/csv"
        onChange={handleFileInputChange}
        style={{ display: 'none' }}
      />
    </div>
  );
};

export default FileDropzone;