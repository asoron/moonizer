import React from 'react';
import DatasetManager from '../features/dataset-manager/components/DatasetManager';
import MainContent from '../features/data-table/components/MainContent';
import AnalysisPanel from '../features/column-analysis/components/AnalysisPanel';
import ColumnEditorDrawer from '../features/column-analysis/components/ColumnEditorDrawer';
import { useDataStore } from '../state/useDataStore';

const App: React.FC = () => {
  const { 
    editingColumnId, 
    setEditingColumnId, 
    getActiveDataset,
    leftPanelCollapsed,
    rightPanelCollapsed,
    toggleLeftPanel,
    toggleRightPanel
  } = useDataStore();
  
  const activeDataset = getActiveDataset();
  const currentColumnStats = editingColumnId && activeDataset?.analysisReport 
    ? activeDataset.analysisReport[editingColumnId] 
    : null;

  // Check if we're in home screen mode (no active dataset)
  const isHomeScreen = !activeDataset || !activeDataset.data.length || !activeDataset.headers.length;

  return (
    <div className="app-container" data-theme="dark">
      {/* Left Panel - Hidden on Home Screen */}
      {!isHomeScreen && (
        <>
          <div className={`panel-left ${leftPanelCollapsed ? 'collapsed' : ''}`}>
            <DatasetManager />
          </div>
          
          {/* Left Panel Handle */}
          {leftPanelCollapsed && (
            <div 
              className="panel-left-handle"
              onClick={toggleLeftPanel}
            >
              <svg 
                width="20" 
                height="20" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="hsl(var(--text-secondary))" 
                strokeWidth="2"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </div>
          )}
        </>
      )}
      
      {/* Main Content Area - Full Width on Home Screen */}
      <div className={`panel-center ${isHomeScreen ? 'home-mode' : ''}`}>
        <MainContent />
      </div>
      
      {/* Right Panel - Hidden on Home Screen */}
      {!isHomeScreen && (
        <>
          <div className={`panel-right ${rightPanelCollapsed ? 'collapsed' : ''}`}>
            <AnalysisPanel />
          </div>
          
          {/* Right Panel Handle */}
          {rightPanelCollapsed && (
            <div 
              className="panel-right-handle"
              onClick={toggleRightPanel}
            >
              <svg 
                width="20" 
                height="20" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="hsl(var(--text-secondary))" 
                strokeWidth="2"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </div>
          )}
        </>
      )}
      
      {/* Column Editor Drawer */}
      <ColumnEditorDrawer 
        isOpen={!!editingColumnId}
        columnStats={currentColumnStats}
        onClose={() => setEditingColumnId(null)}
      />
    </div>
  );
};

export default App;