import React, { useState } from 'react';
import { useDataStore } from '../../../state/useDataStore';
import { generateAnalysisSummary, type ColumnStats } from '../../../lib/dataAnalysis';

// Modern Column Summary Card - matches dataset card style
const ColumnSummaryCard: React.FC<{ 
  stats: ColumnStats;
  onClick: () => void;
}> = ({ stats, onClick }) => {
  return (
    <div className="column-card card-interactive" onClick={onClick}>
      {/* Modern Card Header */}
      <div className="column-card-header">
        <h4 className="text-section-title" style={{
          flex: 1, 
          whiteSpace: "nowrap", 
          overflow: "hidden", 
          textOverflow: "ellipsis",
          margin: 0
        }} title={stats.name}>
          {stats.name}
        </h4>
        <span className={`badge ${
          stats.dataType === "Numeric" ? "badge-numeric" : 
          stats.dataType === "Unique" ? "badge-unique" : 
          "badge-categorical"
        }`}>
          {stats.dataType}
        </span>
      </div>

      {/* Modern Card Body */}
      <div className="column-card-body">
        <div className="dataset-info">
          <div className="dataset-stat-row">
            <span className="dataset-stat-label">Unique</span>
            <span className="dataset-stat-value">{stats.uniqueCount.toLocaleString()}</span>
          </div>
          <div className="dataset-stat-row">
            <span className="dataset-stat-label">Nulls</span>
            <span className={`dataset-stat-value ${stats.nullCount > 0 ? '' : 'text-success'}`}>
              {stats.nullCount.toLocaleString()}
            </span>
          </div>
          
          {/* Quick preview of key stat */}
          {stats.dataType === 'Numeric' && stats.mean !== undefined && (
            <div className="dataset-stat-row" style={{marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid hsl(var(--border-subtle))'}}>
              <span className="dataset-stat-label">Mean</span>
              <span className="dataset-stat-value">{stats.mean.toFixed(2)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AnalysisPanel: React.FC = () => {
  const { 
    getActiveDataset, 
    setEditingColumnId, 
    rightPanelCollapsed, 
    toggleRightPanel 
  } = useDataStore();
  
  const activeDataset = getActiveDataset();
  
  // CRITICAL FIX: More robust condition checking
  // Show panel if we have data, regardless of analysis status
  const hasData = activeDataset && activeDataset.data.length > 0 && activeDataset.headers.length > 0;

  if (!hasData) {
    return (
      <>
        <div className="analysis-header">
          <div className="flex-between">
            <h2 className="text-subtitle">
              Column Analysis
            </h2>
            <button
              onClick={toggleRightPanel}
              className="btn btn-sm"
              style={{
                width: '2rem',
                height: '2rem',
                padding: '0',
                backgroundColor: 'transparent',
                border: '1px solid hsl(var(--border-subtle))'
              }}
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
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
        <div className="empty-container">
          <div className="empty-content">
            <h3 className="text-section-title" style={{marginBottom: '1rem'}}>
              Upload data to begin analysis
            </h3>
            <p className="text-description">
              This panel will display automated column analysis, data type detection, 
              statistical summaries, and data transformation tools.
            </p>
          </div>
        </div>
      </>
    );
  }

  if (activeDataset?.isAnalyzing) {
    return (
      <>
        <div className="analysis-header">
          <div className="flex-between">
            <h2 className="text-subtitle">
              Column Analysis
            </h2>
            <button
              onClick={toggleRightPanel}
              className="btn btn-sm"
              style={{
                width: '2rem',
                height: '2rem',
                padding: '0',
                backgroundColor: 'transparent',
                border: '1px solid hsl(var(--border-subtle))'
              }}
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
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
        <div className="loading-container">
          <div className="flex-col gap-4" style={{alignItems: 'center'}}>
            <div className="loading-spinner"></div>
            <p className="text-description">
              Analyzing your dataset...
            </p>
          </div>
        </div>
      </>
    );
  }

  // CRITICAL FIX: Even if analysis fails, show basic info
  // This prevents the panel from disappearing
  if (!activeDataset.analysisReport || Object.keys(activeDataset.analysisReport).length === 0) {
    return (
      <>
        <div className="analysis-header">
          <div className="flex-between">
            <h2 className="text-subtitle">
              Column Analysis
            </h2>
            <button
              onClick={toggleRightPanel}
              className="btn btn-sm"
              style={{
                width: '2rem',
                height: '2rem',
                padding: '0',
                backgroundColor: 'transparent',
                border: '1px solid hsl(var(--border-subtle))'
              }}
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
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </div>
        </div>
        <div className="analysis-overview">
          <div className="card">
            <h3 className="text-section-title">Dataset Summary</h3>
            <div className="stats-grid">
              <div className="stat-item stat-item-rows">
                <div className="stat-value stat-value-rows">
                  {activeDataset.data.length.toLocaleString()}
                </div>
                <div className="stat-label">Rows</div>
              </div>
              <div className="stat-item stat-item-columns">
                <div className="stat-value stat-value-columns">
                  {activeDataset.headers.length}
                </div>
                <div className="stat-label">Columns</div>
              </div>
            </div>
            <p className="text-description" style={{marginTop: '1rem'}}>
              Detailed analysis unavailable. Basic dataset information shown.
            </p>
          </div>
        </div>
        <div className="analysis-content">
          <h3 className="text-section-title" style={{marginBottom: '1rem'}}>Columns</h3>
          <div className="column-list">
            {activeDataset.headers.map((header) => (
              <div key={header} className="card">
                <div className="flex-between">
                  <span className="text-section-title">{header}</span>
                  <span className="badge badge-info">Unknown</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  const summary = generateAnalysisSummary(activeDataset.analysisReport);

  return (
          <> 
        {/* Header with collapse button - collapse left, title right */}
        <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
          <button
            onClick={toggleRightPanel}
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
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
          <h2 className="text-subtitle">
            Column Analysis
          </h2>
        </div>
      
      {/* Fixed Dataset Overview */}
              {/* Fixed Dataset Overview */}
        <div className="analysis-overview" style={{ padding: '0' }}>
          <div className="card">
            <h3 className="text-section-title" style={{ marginBottom: '1rem' }}>Data Overview</h3>
            <div className="stats-grid">
              <div className="stat-item stat-item-rows">
                <div className="stat-value stat-value-rows">
                  {activeDataset.data.length.toLocaleString()}
                </div>
                <div className="stat-label">Rows</div>
              </div>
              <div className="stat-item stat-item-columns">
                <div className="stat-value stat-value-columns">
                  {activeDataset.headers.length}
                </div>
                <div className="stat-label">Columns</div>
              </div>
              <div className="stat-item stat-item-numeric">
                <div className="stat-value stat-value-numeric">
                  {summary.numericColumns}
                </div>
                <div className="stat-label">Numeric</div>
              </div>
              <div className="stat-item stat-item-categorical">
                <div className="stat-value stat-value-categorical">
                  {summary.categoricalColumns}
                </div>
                <div className="stat-label">Categorical</div>
              </div>
              <div className="stat-item stat-item-unique">
                <div className="stat-value stat-value-unique">
                  {summary.uniqueColumns}
                </div>
                <div className="stat-label">Unique</div>
              </div>
            </div>

            {summary.averageNullPercentage > 0 && (
              <div className="badge badge-more" style={{marginTop: '1rem'}}>
                Average nulls: {summary.averageNullPercentage}%
              </div>
            )}
          </div>
        </div>

            {/* Column Details Section */}
      <div className="flex-1 overflow-hidden" style={{ paddingTop: '2.5rem' }}>
        <h3 className="text-section-title" style={{ marginBottom: '2rem', paddingLeft: '1rem', paddingRight: '1rem' }}>
          Column Details ({Object.keys(activeDataset.analysisReport).length})
        </h3>
        <div style={{ height: '100%', overflow: 'auto', paddingTop: '1rem' }}>
          <div className="flex-col gap-3">
            {Object.values(activeDataset.analysisReport).map((columnStats) => (
              <ColumnSummaryCard
                key={columnStats.name}
                stats={columnStats}
                onClick={() => setEditingColumnId(columnStats.name)}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default AnalysisPanel;