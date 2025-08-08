import React, { useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
  type ColumnFiltersState,
} from '@tanstack/react-table';
import { DataRow, useDataStore } from '../../../state/useDataStore';

interface DataTableProps {
  data: DataRow[];
  headers: string[];
}

const DataTable: React.FC<DataTableProps> = ({ data, headers }) => {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = React.useState('');
  const tableRef = React.useRef<HTMLTableElement>(null);
  const currentHoverColumn = React.useRef<number | null>(null);
  const [clickedColumn, setClickedColumn] = React.useState<number | null>(null);
  const clickedRowRef = React.useRef<number | null>(null);
  const [persistentCellSelection, setPersistentCellSelection] = React.useState<{
    globalRowIndex: number;
    columnIndex: number;
  } | null>(null);
  const { deleteColumn, undoLastTransformation, redoLastTransformation, getActiveDataset } = useDataStore();
  
  const activeDataset = getActiveDataset();

  // Dual highlight system - Hover (temporary)
  const handleCellMouseEnter = (columnIndex: number) => {
    if (currentHoverColumn.current === columnIndex) return; // Avoid redundant operations
    
    if (tableRef.current) {
      // Clear previous hover highlights
      clearHoverHighlights();
      
      // Add hover highlights for new column (only if not the clicked column)
      if (clickedColumn !== columnIndex) {
        const columnCells = tableRef.current.querySelectorAll(`th:nth-child(${columnIndex + 1}), td:nth-child(${columnIndex + 1})`);
        columnCells.forEach(cell => cell.classList.add('column-highlighted-hover'));
      }
      
      currentHoverColumn.current = columnIndex;
    }
  };

  // Click highlighting (persistent) - both row and column with global tracking
  const handleCellClick = (visibleRowIndex: number, columnIndex: number) => {
    // Calculate global row index (accounts for pagination)
    const currentPage = table.getState().pagination.pageIndex;
    const pageSize = table.getState().pagination.pageSize;
    const globalRowIndex = currentPage * pageSize + visibleRowIndex;
    
    // Store persistent selection
    setPersistentCellSelection({ globalRowIndex, columnIndex });
    
    if (tableRef.current) {
      // Clear previous click highlights
      clearClickHighlights();
      
      // Clear hover highlights
      clearHoverHighlights();
      
      // Add column highlights
      const columnCells = tableRef.current.querySelectorAll(`th:nth-child(${columnIndex + 1}), td:nth-child(${columnIndex + 1})`);
      columnCells.forEach(cell => cell.classList.add('column-highlighted-click'));
      
      // Add row highlight
      const rows = tableRef.current.querySelectorAll('tbody tr');
      if (rows[visibleRowIndex]) {
        rows[visibleRowIndex].classList.add('row-highlighted-click');
      }
      
      setClickedColumn(columnIndex);
      clickedRowRef.current = visibleRowIndex;
    }
  };

  const clearHoverHighlights = () => {
    if (tableRef.current) {
      const highlighted = tableRef.current.querySelectorAll('.column-highlighted-hover');
      highlighted.forEach(cell => cell.classList.remove('column-highlighted-hover'));
    }
    currentHoverColumn.current = null;
  };

  const clearClickHighlights = (clearPersistent = false) => {
    if (tableRef.current) {
      // Clear column highlights
      const columnHighlighted = tableRef.current.querySelectorAll('.column-highlighted-click');
      columnHighlighted.forEach(cell => cell.classList.remove('column-highlighted-click'));
      
      // Clear row highlights
      const rowHighlighted = tableRef.current.querySelectorAll('.row-highlighted-click');
      rowHighlighted.forEach(row => row.classList.remove('row-highlighted-click'));
    }
    setClickedColumn(null);
    clickedRowRef.current = null;
    
    if (clearPersistent) {
      setPersistentCellSelection(null);
    }
  };

  const handleTableMouseLeave = () => {
    clearHoverHighlights();
  };

  // Right click handler to clear persistent selection
  const handleTableRightClick = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent context menu
    if (persistentCellSelection) {
      clearClickHighlights(true); // Clear persistent selection too
    }
  };



  // Dynamically generate column definitions from headers
  const columns = useMemo<ColumnDef<DataRow>[]>(() => {
    return headers.map((header) => ({
      accessorKey: header,
      header: () => (
        <span>{header}</span>
      ),
      cell: ({ getValue }) => {
        const value = getValue();
        if (value === null || value === undefined) {
          return <span className="table-empty">—</span>;
        }
        if (typeof value === 'number') {
          return <span className="table-numeric">{value.toLocaleString()}</span>;
        }
        return <span>{String(value)}</span>;
      },
      filterFn: 'includesString',
    }));
  }, [headers, deleteColumn]);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 50,
      },
    },
  });

  // Restore persistent selection after pagination changes
  React.useEffect(() => {
    if (persistentCellSelection && tableRef.current) {
      const currentPage = table.getState().pagination.pageIndex;
      const pageSize = table.getState().pagination.pageSize;
      
      // Clear existing highlights
      clearClickHighlights();
      
      // ALWAYS highlight the column (regardless of row visibility)
      const columnCells = tableRef.current.querySelectorAll(`th:nth-child(${persistentCellSelection.columnIndex + 1}), td:nth-child(${persistentCellSelection.columnIndex + 1})`);
      columnCells.forEach(cell => cell.classList.add('column-highlighted-click'));
      
      setClickedColumn(persistentCellSelection.columnIndex);
      
      // Check if selected cell's ROW is on current page for row highlight
      const pageStartIndex = currentPage * pageSize;
      const pageEndIndex = pageStartIndex + pageSize - 1;
      
      if (persistentCellSelection.globalRowIndex >= pageStartIndex && 
          persistentCellSelection.globalRowIndex <= pageEndIndex) {
        
        // Calculate visible row index on current page and highlight it
        const visibleRowIndex = persistentCellSelection.globalRowIndex - pageStartIndex;
        const rows = tableRef.current.querySelectorAll('tbody tr');
        if (rows[visibleRowIndex]) {
          rows[visibleRowIndex].classList.add('row-highlighted-click');
        }
        clickedRowRef.current = visibleRowIndex;
      } else {
        // Row not visible, but column still highlighted
        clickedRowRef.current = null;
      }
    }
  }, [table.getState().pagination.pageIndex, table.getState().pagination.pageSize, persistentCellSelection]);

  if (!data.length || !headers.length) {
    return null;
  }

  return (
    <div className="flex-col h-full">
      {/* Search and Controls */}
      <div className="table-header">
        <div className="flex-center gap-4">
          {/* Undo/Redo Controls - Left Side */}
          <div className="flex gap-2">
            <button
              onClick={undoLastTransformation}
              disabled={!activeDataset?.canUndo}
              className="btn btn-outline btn-sm"
              title={`Undo last transformation${activeDataset?.transformationLog?.length ? ` (${activeDataset.transformationLog.length} operations)` : ''}`}
              style={{
                opacity: activeDataset?.canUndo ? 1 : 0.5,
                transition: 'all 0.2s ease',
                minWidth: '2.5rem'
              }}
            >
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
              </svg>
            </button>
            
            <button
              onClick={redoLastTransformation}
              disabled={!activeDataset?.canRedo}
              className="btn btn-outline btn-sm"
              title="Redo last transformation"
              style={{
                opacity: activeDataset?.canRedo ? 1 : 0.5,
                transition: 'all 0.2s ease',
                minWidth: '2.5rem'
              }}
            >
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6" />
              </svg>
            </button>
            
            {/* Operation Count Badge */}
            {activeDataset?.transformationLog && activeDataset.transformationLog.length > 0 && (
              <div 
                className="badge badge-info" 
                style={{
                  fontSize: '0.75rem',
                  padding: '0.25rem 0.5rem',
                  alignSelf: 'center'
                }}
                title={`${activeDataset.transformationLog.length} transformations applied`}
              >
                {activeDataset.transformationLog.length} ops
              </div>
            )}
          </div>

          <div className="search-container">
            <svg className="search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="input input-search"
              placeholder="Search all columns..."
            />
          </div>
          
          <div className="text-description">
            Showing <span className="text-highlight">
              {table.getFilteredRowModel().rows.length.toLocaleString()}
            </span> of <span className="text-primary" style={{fontWeight: 500}}>
              {data.length.toLocaleString()}
            </span> rows
            {globalFilter && (
              <span className="badge badge-more" style={{marginLeft: '0.5rem'}}>
                Filtered
              </span>
            )}
          </div>
        </div>

        <div className="flex-center gap-2">
          <span className="text-description">Rows per page:</span>
          <select
            value={table.getState().pagination.pageSize}
            onChange={(e) => table.setPageSize(Number(e.target.value))}
            className="input"
            style={{width: 'auto', padding: '0.25rem 0.5rem'}}
          >
            {[10, 25, 50, 100, 200].map((pageSize) => (
              <option key={pageSize} value={pageSize}>
                {pageSize}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* CRITICAL: Table with proper overflow handling */}
      <div style={{flex: 1, overflow: 'auto', minHeight: 0}}>
        <table 
          ref={tableRef}
          className="table" 
          onMouseLeave={handleTableMouseLeave}
          onContextMenu={handleTableRightClick}
        >
          <thead className="table-head">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="table-header-cell"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex-center gap-1">
                      <span>
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </span>
                      <span className="text-highlight">
                        {{
                          asc: '↑',
                          desc: '↓',
                        }[header.column.getIsSorted() as string] ?? '↕'}
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row, index) => (
              <tr 
                key={row.id}
                className="table-row-animated"
                style={{
                  animationDelay: `${index * 25}ms`,
                  animationFillMode: 'both'
                }}
              >
                {row.getVisibleCells().map((cell, cellIndex) => (
                  <td 
                    key={cell.id} 
                    className="table-body-cell"
                    onMouseEnter={() => handleCellMouseEnter(cellIndex)}
                    onClick={() => handleCellClick(index, cellIndex)}
                    style={{ cursor: 'pointer' }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <div className="text-description">
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
        </div>
        
        <div className="pagination-controls">
          <button
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            className="page-button"
            title="First page"
          >
            First
          </button>
          
          <button
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="page-button"
            title="Previous page"
          >
            Prev
          </button>
          
          <button
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="page-button"
            title="Next page"
          >
            Next
          </button>
          
          <button
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
            className="page-button"
            title="Last page"
          >
            Last
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataTable;