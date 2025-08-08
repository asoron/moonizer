import React, { useState, useEffect } from 'react';
import { useDataStore } from '../../../state/useDataStore';
import { type ColumnStats } from '../../../lib/dataAnalysis';

interface ColumnEditorDrawerProps {
  isOpen: boolean;
  columnStats: ColumnStats | null;
  onClose: () => void;
}

const ColumnEditorDrawer: React.FC<ColumnEditorDrawerProps> = ({ 
  isOpen, 
  columnStats, 
  onClose 
}) => {
  const { 
    deleteColumn, 
    fillNullsWithMean, 
    fillNullsWithMedian, 
    fillNullsWithValue,
    fillNullsWithMode,
    fillNullsWithUnknown, 
    deleteRowsWithNulls,
    normalizeMinMax,
    standardizeZScore,
    scaleToRange,
    robustScale,
    maxAbsScale,
    logTransform,
    oneHotEncode,
    ordinalEncode,
    frequencyEncode,
    rareCategoryBucketing,
    clipOutliersIQR,
    convertToUppercase,
    convertToLowercase,
    trimWhitespace,
    forceConvertToNumeric,
    forceConvertToText,
    findAndReplace,
    undoLastTransformation,
    redoLastTransformation,
    getActiveDataset
  } = useDataStore();

  const activeDataset = getActiveDataset();

  const [customValue, setCustomValue] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEncodeConfirm, setShowEncodeConfirm] = useState(false);
  const [customMin, setCustomMin] = useState('');
  const [customMax, setCustomMax] = useState('');
  const [findValue, setFindValue] = useState('');
  const [replaceValue, setReplaceValue] = useState('');
  const [searchResults, setSearchResults] = useState<{exact: number, similar: string[]}>({exact: 0, similar: []});
  const [rareThreshold, setRareThreshold] = useState('10');
  const [outlierFactor, setOutlierFactor] = useState('1.5');

  // Arama sonuçlarını hesapla
  useEffect(() => {
    if (findValue.trim() && columnStats && activeDataset && activeDataset.data.length > 0) {
      const columnData = activeDataset.data.map(row => String(row[columnStats.name] || ''));
      
      // Tam eşleşme sayısı
      const exactMatches = columnData.filter(value => 
        String(value).toLowerCase() === findValue.toLowerCase()
      ).length;
      
      // Benzer değerler (içeriyor veya benziyor)
      const similarValues = [...new Set(columnData.filter(value => {
        const val = String(value).toLowerCase();
        const find = findValue.toLowerCase();
        return val !== find && (val.includes(find) || find.includes(val));
      }))].slice(0, 5); // İlk 5 benzer değer
      
      setSearchResults({ exact: exactMatches, similar: similarValues });
    } else {
      setSearchResults({ exact: 0, similar: [] });
    }
  }, [findValue, columnStats, activeDataset]);

  if (!isOpen || !columnStats) {
    return null;
  }

  const handleDeleteColumn = () => {
    deleteColumn(columnStats.name);
    onClose();
    setShowDeleteConfirm(false);
  };

  const handleFillCustom = () => {
    if (customValue.trim() !== '') {
      const value = columnStats.dataType === 'Numeric' ? parseFloat(customValue) : customValue;
      fillNullsWithValue(columnStats.name, value);
      setCustomValue('');
      setShowCustomInput(false);
    }
  };

  const handleOneHotEncode = () => {
    oneHotEncode(columnStats.name);
    onClose();
    setShowEncodeConfirm(false);
  };

  const handleCustomScaling = () => {
    const min = parseFloat(customMin);
    const max = parseFloat(customMax);
    if (!isNaN(min) && !isNaN(max) && min < max) {
      scaleToRange(columnStats.name, min, max);
      setCustomMin('');
      setCustomMax('');
    }
  };

  const handleFindAndReplace = () => {
    if (findValue.trim() !== '') {
      findAndReplace(columnStats.name, findValue, replaceValue);
      setFindValue('');
      setReplaceValue('');
      setSearchResults({ exact: 0, similar: [] });
    }
  };

  // Get categorical values with counts for display
  const getCategoricalValues = () => {
    if (columnStats?.dataType !== 'Categorical' || !activeDataset?.data) return [];
    
    const valueCount: { [key: string]: number } = {};
    activeDataset.data.forEach(row => {
      const value = row[columnStats.name];
      if (value !== null && value !== undefined && value !== '') {
        const stringValue = String(value);
        valueCount[stringValue] = (valueCount[stringValue] || 0) + 1;
      }
    });

    return Object.entries(valueCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10); // Show top 10 values
  };

  const categoricalValues = getCategoricalValues();

  return (
    <>
      {/* Scrim Overlay */}
      <div 
        className="fixed inset-0 z-40"
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          opacity: isOpen ? 1 : 0,
          transition: 'opacity 300ms cubic-bezier(0.4, 0, 0.2, 1)',
          pointerEvents: isOpen ? 'auto' : 'none'
        }}
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div 
        className="fixed top-0 right-0 z-50"
        style={{
          width: '32rem',
          height: '100vh',
          backgroundColor: 'hsl(var(--surface))',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1)',
          borderLeft: '1px solid hsl(var(--border-strong))',
          boxShadow: isOpen ? '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)' : 'none'
        }}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex-between" style={{
            padding: 'var(--space-6)',
            borderBottom: '1px solid hsl(var(--border-subtle))',
            backgroundColor: 'hsl(var(--background))'
          }}>
            <div>
              <h2 className="text-title" style={{marginBottom: '0.25rem'}}>
                Editing: {columnStats.name}
              </h2>
              <span className={`badge ${
                columnStats.dataType === "Numeric" ? "badge-numeric" : 
                columnStats.dataType === "Unique" ? "badge-unique" : 
                "badge-categorical"
              }`}>
                {columnStats.dataType}
              </span>
            </div>
            
            <div className="flex gap-2">
              {/* Undo/Redo Controls */}
              <button 
                onClick={undoLastTransformation}
                disabled={!activeDataset?.canUndo}
                className="btn btn-outline btn-small"
                title="Undo last transformation"
                style={{padding: 'var(--space-2)'}}
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
              </button>
              
              <button 
                onClick={redoLastTransformation}
                disabled={!activeDataset?.canRedo}
                className="btn btn-outline btn-small"
                title="Redo last transformation"
                style={{padding: 'var(--space-2)'}}
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6" />
                </svg>
              </button>
              
              <button 
                onClick={onClose}
                className="btn btn-outline btn-small"
                title="Close editor"
                style={{padding: 'var(--space-2)'}}
              >
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content - Scrollable Area */}
          <div 
            className="flex-1"
            style={{
              overflowY: 'auto',
              padding: '2rem',
              minHeight: 0
            }}
          >
            <div className="flex-col gap-8">
              
              {/* Statistics View */}
              <div className="card">
                <h3 className="text-section-title" style={{marginBottom: '1rem'}}>
                  Column Statistics
                </h3>
                <div className="stats-grid">
                  <div className="stat-item">
                    <div className="stat-value text-highlight">
                      {columnStats.totalValues.toLocaleString()}
                    </div>
                    <div className="stat-label">Total Values</div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-value text-highlight">
                      {columnStats.uniqueCount.toLocaleString()}
                    </div>
                    <div className="stat-label">Unique Values</div>
                  </div>
                  <div className="stat-item">
                    <div className={`stat-value ${columnStats.nullCount > 0 ? 'text-warning' : 'text-success'}`}>
                      {columnStats.nullCount.toLocaleString()}
                    </div>
                    <div className="stat-label">Null Values</div>
                  </div>
                  <div className="stat-item">
                    <div className={`stat-value ${columnStats.nullPercentage > 0 ? 'text-warning' : 'text-success'}`}>
                      {columnStats.nullPercentage.toFixed(1)}%
                    </div>
                    <div className="stat-label">Null Percentage</div>
                  </div>
                </div>

                {/* Numeric-specific stats */}
                {columnStats.dataType === 'Numeric' && columnStats.numericStats && (
                  <div style={{marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid hsl(var(--border-subtle))'}}>
                    <div className="stats-grid">
                      <div className="flex-between">
                        <span className="text-description">Mean</span>
                        <span className="text-mono text-highlight">{columnStats.numericStats.mean.toFixed(2)}</span>
                      </div>
                      <div className="flex-between">
                        <span className="text-description">Median</span>
                        <span className="text-mono text-highlight">{columnStats.numericStats.median.toFixed(2)}</span>
                      </div>
                      <div className="flex-between">
                        <span className="text-description">Min</span>
                        <span className="text-mono">{columnStats.numericStats.min.toLocaleString()}</span>
                      </div>
                      <div className="flex-between">
                        <span className="text-description">Max</span>
                        <span className="text-mono">{columnStats.numericStats.max.toLocaleString()}</span>
                      </div>
                      <div className="flex-between">
                        <span className="text-description">Std Dev</span>
                        <span className="text-mono">{columnStats.numericStats.standardDeviation.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Module A: General Operations */}
              <div className="card">
                <h3 className="text-section-title" style={{marginBottom: '1rem'}}>
                  General Operations
                </h3>
                <button 
                  onClick={() => setShowDeleteConfirm(true)}
                  className="btn btn-danger btn-full"
                  title="Permanently delete this column from the dataset"
                >
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete Column
                </button>
              </div>

              {/* Module B: Null Value Management */}
              {columnStats.nullCount > 0 && (
                <div className="card">
                  <h3 className="text-section-title" style={{marginBottom: '1rem'}}>
                    Null Value Management
                  </h3>
                  <p className="text-description" style={{marginBottom: '1rem'}}>
                    This column contains <span className="text-warning">{columnStats.nullCount}</span> null/empty values.
                  </p>
                  
                  <div className="flex-col gap-3">
                    <button 
                      onClick={() => deleteRowsWithNulls(columnStats.name)}
                      className="btn btn-outline btn-full"
                      title="Remove all rows that contain null values in this column"
                    >
                      Delete Rows with Nulls
                    </button>

                    {columnStats.dataType === 'Numeric' && (
                      <>
                        <button 
                          onClick={() => fillNullsWithMean(columnStats.name)}
                          className="btn btn-secondary btn-full"
                          title="Replace null values with the calculated mean of this column"
                        >
                          Fill Nulls with Mean ({columnStats.mean?.toFixed(2)})
                        </button>
                        <button 
                          onClick={() => fillNullsWithMedian(columnStats.name)}
                          className="btn btn-secondary btn-full"
                          title="Replace null values with the calculated median of this column"
                        >
                          Fill Nulls with Median ({columnStats.median?.toFixed(2)})
                        </button>
                      </>
                    )}

                    {columnStats.dataType === 'Categorical' && (
                      <>
                        <button 
                          onClick={() => fillNullsWithMode(columnStats.name)}
                          className="btn btn-secondary btn-full"
                          title="Replace null values with the most frequent value in this column"
                        >
                          Fill Nulls with Mode ({columnStats.mostFrequent})
                        </button>
                        <button 
                          onClick={() => fillNullsWithUnknown(columnStats.name)}
                          className="btn btn-secondary btn-full"
                          title="Replace null values with 'Unknown' label"
                        >
                          Fill Nulls with "Unknown"
                        </button>
                      </>
                    )}

                    <button 
                      onClick={() => setShowCustomInput(!showCustomInput)}
                      className="btn btn-outline btn-full"
                      title="Replace null values with a custom value you specify"
                    >
                      Fill Nulls with Custom Value
                    </button>

                    {showCustomInput && (
                      <div className="flex gap-2" style={{marginTop: '0.5rem'}}>
                        <input
                          type={columnStats.dataType === 'Numeric' ? 'number' : 'text'}
                          value={customValue}
                          onChange={(e) => setCustomValue(e.target.value)}
                          placeholder="Enter custom value"
                          className="input"
                          style={{flex: 1}}
                        />
                        <button 
                          onClick={handleFillCustom}
                          className="btn btn-primary"
                          title="Apply the custom value to all null cells"
                        >
                          Apply
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Module C: Numeric Scaling */}
              {columnStats.dataType === 'Numeric' && (
                <div className="card">
                  <h3 className="text-section-title" style={{marginBottom: '1rem'}}>
                    Numeric Scaling
                  </h3>
                  
                  <div className="flex-col gap-3">
                    <button 
                      onClick={() => normalizeMinMax(columnStats.name)}
                      className="btn btn-primary btn-full"
                      title="Scales all values in this column to fit within a 0 to 1 range"
                    >
                      Normalize (0 to 1)
                    </button>

                    <button 
                      onClick={() => standardizeZScore(columnStats.name)}
                      className="btn btn-outline btn-full"
                      title="Standardizes values to have mean=0 and standard deviation=1"
                    >
                      Standardize (Z-Score)
                    </button>

                    <button 
                      onClick={() => robustScale(columnStats.name)}
                      className="btn btn-outline btn-full"
                      title="Scales using median and IQR, robust to outliers"
                    >
                      Robust Scale (Median/IQR)
                    </button>

                    <button 
                      onClick={() => maxAbsScale(columnStats.name)}
                      className="btn btn-outline btn-full"
                      title="Scales by dividing by the maximum absolute value"
                    >
                      Max-Abs Scale
                    </button>

                    <button 
                      onClick={() => logTransform(columnStats.name)}
                      className="btn btn-outline btn-full"
                      title="Apply log(1+x) transformation to reduce skewness"
                    >
                      Log Transform
                    </button>

                    <div style={{paddingTop: '1rem', borderTop: '1px solid hsl(var(--border-subtle))'}}>
                      <p className="text-description" style={{marginBottom: '1rem'}}>Custom Range Scaling:</p>
                      
                      <div className="flex-col gap-3">
                        <div className="flex-col gap-2">
                          <label className="text-description">New Minimum Value:</label>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={customMin}
                            onChange={(e) => setCustomMin(e.target.value)}
                            placeholder="Enter minimum value"
                            className="input"
                            style={{
                              WebkitAppearance: 'none',
                              MozAppearance: 'textfield'
                            }}
                          />
                        </div>
                        
                        <div className="flex-col gap-2">
                          <label className="text-description">New Maximum Value:</label>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={customMax}
                            onChange={(e) => setCustomMax(e.target.value)}
                            placeholder="Enter maximum value"
                            className="input"
                            style={{
                              WebkitAppearance: 'none',
                              MozAppearance: 'textfield'
                            }}
                          />
                        </div>
                        
                        <button 
                          onClick={handleCustomScaling}
                          className="btn btn-outline btn-full"
                          disabled={!customMin.trim() || !customMax.trim()}
                          title="Scale all values in this column to fit within your specified range"
                        >
                          Apply Custom Scaling
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Module D: Outlier Management (Numeric Only) */}
              {columnStats.dataType === 'Numeric' && (
                <div className="card">
                  <h3 className="text-section-title" style={{marginBottom: '1rem'}}>
                    Outlier Management
                  </h3>
                  
                  <div className="flex-col gap-3">
                    <div className="flex-col gap-2">
                      <label className="text-description">IQR Factor (1.5 = standard, 3.0 = conservative):</label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={outlierFactor}
                        onChange={(e) => setOutlierFactor(e.target.value)}
                        placeholder="1.5"
                        className="input"
                      />
                    </div>
                    
                    <button 
                      onClick={() => clipOutliersIQR(columnStats.name, parseFloat(outlierFactor) || 1.5)}
                      className="btn btn-primary btn-full"
                      disabled={!outlierFactor.trim() || isNaN(parseFloat(outlierFactor))}
                      title="Clip outliers beyond Q1-factor*IQR and Q3+factor*IQR range"
                    >
                      Clip Outliers (IQR Method)
                    </button>
                    
                    <p className="text-description" style={{fontSize: '0.75rem', fontStyle: 'italic'}}>
                      • Factor 1.5: Standard outlier detection<br/>
                      • Factor 3.0: Conservative (fewer outliers)<br/>
                      • Clips values to bounds instead of removing rows
                    </p>
                  </div>
                </div>
              )}

              {/* New Module 1: Text Case & Formatting Tools (Text/Categorical Only) */}
              {columnStats.dataType === 'Categorical' && (
                <div className="card">
                  <h3 className="text-section-title" style={{marginBottom: '1rem'}}>
                    Text Case & Formatting Tools
                  </h3>
                  
                  <div className="flex-col gap-3">
                    <button 
                      onClick={() => convertToUppercase(columnStats.name)}
                      className="btn btn-outline btn-full"
                      title="Convert all text values to UPPERCASE (e.g., 'apple' becomes 'APPLE')"
                    >
                      Convert to UPPERCASE
                    </button>
                    
                    <button 
                      onClick={() => convertToLowercase(columnStats.name)}
                      className="btn btn-outline btn-full"
                      title="Convert all text values to lowercase (e.g., 'APPLE' becomes 'apple')"
                    >
                      Convert to lowercase
                    </button>
                    
                    <button 
                      onClick={() => trimWhitespace(columnStats.name)}
                      className="btn btn-outline btn-full"
                      title="Removes spaces from the beginning and end of text (e.g., ' apple ' becomes 'apple')"
                    >
                      Trim Whitespace
                    </button>
                  </div>
                </div>
              )}

              {/* New Module 2: Data Type Conversion Tools (All Column Types) */}
              <div className="card">
                <h3 className="text-section-title" style={{marginBottom: '1rem'}}>
                  Data Type Conversion Tools
                </h3>
                
                <div className="flex-col gap-3">
                  <button 
                    onClick={() => forceConvertToNumeric(columnStats.name)}
                    className="btn btn-primary btn-full"
                    title="This will try to change all values to numbers. Any text that cannot be converted (e.g., 'hello') will become a null value."
                  >
                    Attempt to Convert to Number
                  </button>
                  
                  <button 
                    onClick={() => forceConvertToText(columnStats.name)}
                    className="btn btn-outline btn-full"
                    title="This will safely convert all values in this column, including numbers, into text strings."
                  >
                    Convert to Text
                  </button>
                </div>
              </div>

              {/* New Module 3: Find and Replace Tool (All Column Types) */}
              <div className="card">
                <h3 className="text-section-title" style={{marginBottom: '1rem'}}>
                  Find and Replace Tool
                </h3>
                
                <div className="flex-col gap-3">
                  <div className="flex-col gap-2">
                    <label className="text-description">Find this value:</label>
                    <input
                      type="text"
                      value={findValue}
                      onChange={(e) => setFindValue(e.target.value)}
                      placeholder="Enter value to find"
                      className="input"
                    />
                    
                    {/* Arama Sonuçları */}
                    {findValue.trim() && (
                      <div style={{ 
                        padding: '0.75rem', 
                        backgroundColor: 'hsl(var(--background))', 
                        borderRadius: '0.375rem',
                        border: '1px solid hsl(var(--border-subtle))',
                        fontSize: '0.875rem'
                      }}>
                        <div style={{ marginBottom: '0.5rem' }}>
                          <strong>🎯 Tam Eşleşme:</strong> {searchResults.exact} adet bulundu
                        </div>
                        
                        {searchResults.similar.length > 0 && (
                          <div>
                            <strong>🔍 Benzer Değerler:</strong>
                            <div style={{ marginTop: '0.25rem' }}>
                              {searchResults.similar.map((value, index) => (
                                <span 
                                  key={index}
                                  onClick={() => setFindValue(value)}
                                  style={{
                                    display: 'inline-block',
                                    margin: '0.125rem 0.25rem 0.125rem 0',
                                    padding: '0.25rem 0.5rem',
                                    backgroundColor: 'hsl(var(--primary-accent) / 0.1)',
                                    border: '1px solid hsl(var(--primary-accent) / 0.3)',
                                    borderRadius: '0.25rem',
                                    cursor: 'pointer',
                                    fontSize: '0.75rem',
                                    transition: 'all 0.2s'
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'hsl(var(--primary-accent) / 0.2)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'hsl(var(--primary-accent) / 0.1)';
                                  }}
                                  title="Tıklayarak seç"
                                >
                                  "{value}"
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-col gap-2">
                    <label className="text-description">Replace with this value:</label>
                    <input
                      type="text"
                      value={replaceValue}
                      onChange={(e) => setReplaceValue(e.target.value)}
                      placeholder="Enter replacement value"
                      className="input"
                    />
                  </div>
                  
                  <button 
                    onClick={handleFindAndReplace}
                    className="btn btn-primary btn-full"
                    disabled={!findValue.trim() || searchResults.exact === 0}
                    title={`Replace ${searchResults.exact} exact matches with the replacement value`}
                  >
                    Replace {searchResults.exact > 0 ? `${searchResults.exact} ` : ''}Occurrences
                  </button>
                </div>
              </div>

              {/* Module for Unique Data Type - Limited Operations */}
              {columnStats.dataType === 'Unique' && (
                <div className="card">
                  <div className="flex-col gap-6">
                    <div className="flex-col gap-2">
                      <h3 className="text-subtitle">Unique Data Operations</h3>
                      <p className="text-description">
                        This column contains mostly unique values ({columnStats.uniqueCount} unique out of {columnStats.totalValues} total). 
                        Only specific operations are available.
                      </p>
                    </div>

                    <div className="flex-col gap-3">
                      <h4 className="text-section-title">Text Formatting</h4>
                      <div className="flex-col gap-2">
                        <button 
                          onClick={() => convertToUppercase(columnStats.name)}
                          className="btn btn-secondary btn-full"
                          title="Convert all text values to UPPERCASE"
                        >
                          Convert to UPPERCASE
                        </button>
                        <button 
                          onClick={() => convertToLowercase(columnStats.name)}
                          className="btn btn-secondary btn-full"
                          title="Convert all text values to lowercase"
                        >
                          Convert to lowercase
                        </button>
                        <button 
                          onClick={() => trimWhitespace(columnStats.name)}
                          className="btn btn-secondary btn-full"
                          title="Remove leading and trailing whitespace from all values"
                        >
                          Trim Whitespace
                        </button>
                      </div>
                    </div>

                    <div className="flex-col gap-3">
                      <h4 className="text-section-title">Data Cleaning</h4>
                      <div className="flex-col gap-2">
                        {/* Custom Fill Nulls */}
                        <button 
                          onClick={() => setShowCustomInput(!showCustomInput)}
                          className="btn btn-outline btn-full"
                          title="Replace null values with a custom value"
                        >
                          Fill Nulls with Custom Value
                        </button>

                        <button 
                          onClick={() => deleteRowsWithNulls(columnStats.name)}
                          className="btn btn-outline btn-full"
                          title="Remove all rows that have null values in this column"
                        >
                          Delete Rows with Nulls ({columnStats.nullCount})
                        </button>
                      </div>
                    </div>

                    <div className="flex-col gap-3">
                      <h4 className="text-section-title" style={{color: 'hsl(var(--text-secondary))'}}>
                        Limited Operations for Unique Data
                      </h4>
                      <p className="text-description" style={{fontSize: '0.75rem', fontStyle: 'italic'}}>
                        • No numeric conversion (values are too diverse)<br/>
                        • No one-hot encoding (would create too many columns)<br/>
                        • No statistical operations (mostly unique values)
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Module D: Categorical Data Handling */}
              {columnStats.dataType === 'Categorical' && (
                <div className="card">
                  <h3 className="text-section-title" style={{marginBottom: '1rem'}}>
                    Categorical Data Handling
                  </h3>
                  
                  {categoricalValues.length > 0 && (
                    <div style={{marginBottom: '1rem'}}>
                      <p className="text-description" style={{marginBottom: '0.5rem'}}>
                        Unique Values and Counts:
                      </p>
                      <div className="flex-col gap-2">
                        {categoricalValues.map(([value, count]) => (
                          <div key={value} className="flex-between" style={{
                            padding: 'var(--space-2)',
                            backgroundColor: 'hsl(var(--background))',
                            borderRadius: '0.25rem'
                          }}>
                            <span className="text-primary">{value}</span>
                            <span className="badge badge-info">{count.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex-col gap-2">
                    {columnStats.uniqueCount <= 10 && (
                      <button 
                        onClick={() => setShowEncodeConfirm(true)}
                        className="btn btn-primary btn-full"
                        title="Convert this categorical column into multiple binary (0/1) columns, one for each unique value"
                      >
                        One-Hot Encode
                      </button>
                    )}
                    
                    <button 
                      onClick={() => ordinalEncode(columnStats.name)}
                      className="btn btn-secondary btn-full"
                      title="Convert categories to numbers based on frequency (most frequent = 0)"
                    >
                      Ordinal Encode (by Frequency)
                    </button>
                    
                    <button 
                      onClick={() => frequencyEncode(columnStats.name)}
                      className="btn btn-secondary btn-full"
                      title="Replace each category with its frequency count"
                    >
                      Frequency Encode
                    </button>
                    
                    <div style={{paddingTop: '1rem', borderTop: '1px solid hsl(var(--border-subtle))'}}>
                      <p className="text-description" style={{marginBottom: '1rem'}}>Rare Category Bucketing:</p>
                      
                      <div className="flex-col gap-3">
                        <div className="flex-col gap-2">
                          <label className="text-description">Minimum count threshold:</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={rareThreshold}
                            onChange={(e) => setRareThreshold(e.target.value)}
                            placeholder="10"
                            className="input"
                          />
                        </div>
                        
                        <button 
                          onClick={() => rareCategoryBucketing(columnStats.name, parseInt(rareThreshold) || 10)}
                          className="btn btn-outline btn-full"
                          disabled={!rareThreshold.trim() || isNaN(parseInt(rareThreshold))}
                          title="Group categories with less than threshold occurrences into 'Other'"
                        >
                          Group Rare Categories as "Other"
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 flex items-center justify-center z-60">
          <div className="card" style={{maxWidth: '28rem', margin: '1rem'}}>
            <h3 className="text-subtitle" style={{marginBottom: '1rem'}}>
              Confirm Column Deletion
            </h3>
            <p className="text-description" style={{marginBottom: '1.5rem'}}>
              Are you sure you want to permanently delete the <strong>'{columnStats.name}'</strong> column? 
              This action cannot be undone.
            </p>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                className="btn btn-outline"
                style={{flex: 1}}
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteColumn}
                className="btn btn-danger"
                style={{flex: 1}}
              >
                Delete Column
              </button>
            </div>
          </div>
        </div>
      )}

      {/* One-Hot Encode Confirmation Modal */}
      {showEncodeConfirm && (
        <div className="fixed inset-0 flex items-center justify-center z-60">
          <div className="card" style={{maxWidth: '28rem', margin: '1rem'}}>
            <h3 className="text-subtitle" style={{marginBottom: '1rem'}}>
              Confirm One-Hot Encoding
            </h3>
            <p className="text-description" style={{marginBottom: '1.5rem'}}>
              This will remove the <strong>'{columnStats.name}'</strong> column and add {columnStats.uniqueCount} new 
              binary (0/1) columns, one for each unique value. Are you sure?
            </p>
            <div className="flex gap-2">
              <button 
                onClick={() => setShowEncodeConfirm(false)}
                className="btn btn-outline"
                style={{flex: 1}}
              >
                Cancel
              </button>
              <button 
                onClick={handleOneHotEncode}
                className="btn btn-primary"
                style={{flex: 1}}
              >
                One-Hot Encode
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ColumnEditorDrawer;