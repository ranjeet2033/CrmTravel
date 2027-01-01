import React from 'react';
import { useAuthStore } from '../../store/authStore';
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Inbox,
  AlertCircle,
  RefreshCw,
  MoreVertical,
  Trash2,
  Edit,
  Eye
} from 'lucide-react';

export interface ColumnDef<T = any> {
  key: string;
  label?: string;
  header?: string;
  sortable?: boolean;
  className?: string;
  render?: (row: T, index: number) => React.ReactNode;
}

interface DataTableProps<T = any> {
  title?: string;
  exportFilename?: string;
  columns: ColumnDef<T>[];
  data: T[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  // Sorting
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  // Pagination
  currentPage?: number;
  totalPages?: number;
  totalRecords?: number;
  perPage?: number;
  onPageChange?: (page: number) => void;
  onPerPageChange?: (limit: number) => void;
  // Selection
  selectedIds?: (string | number)[];
  onToggleSelect?: (id: string | number) => void;
  onToggleSelectAll?: () => void;
  bulkActions?: React.ReactNode;
  // Empty State
  emptyTitle?: string;
  emptyDescription?: string;
  onEmptyAction?: () => void;
  emptyActionLabel?: string;
  // Row Actions
  onRowClick?: (row: T) => void;
  compact?: boolean;
  theme?: 'light' | 'dark';
}

export default function DataTable<T extends { id?: string | number } = Record<string, any>>({
  title,
  columns,
  data,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  sortBy,
  sortOrder = 'asc',
  onSort,
  currentPage = 1,
  totalPages = 1,
  totalRecords,
  perPage = 10,
  onPageChange,
  onPerPageChange,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  bulkActions,
  emptyTitle = 'No records found',
  emptyDescription = 'There are no records matching your current filter criteria.',
  onEmptyAction,
  emptyActionLabel = 'Create New Record',
  onRowClick,
  compact = false,
  theme,
}: DataTableProps<T>) {
  const storeTheme = useAuthStore((s) => s.theme);
  const resolvedTheme = theme ?? storeTheme;
  const isDark = resolvedTheme === 'dark';
  const cellPad = compact ? 'py-2.5 px-2.5' : 'py-3.5 px-4';
  const headPad = compact ? 'py-2.5 px-2.5' : 'py-3.5 px-4';
  const allSelected = data.length > 0 && selectedIds.length === data.length;
  const isIndeterminate = selectedIds.length > 0 && selectedIds.length < data.length;

  return (
    <div
      className={`rounded-[14px] border overflow-hidden flex flex-col transition-colors ${
        isDark
          ? 'bg-slate-900 border-slate-800 shadow-lg shadow-black/20'
          : 'bg-white border-[#EBECE6] shadow-[0_1px_2px_rgba(23,35,63,0.04),0_8px_24px_rgba(23,35,63,0.05)]'
      }`}
    >
      {title && (
        <div
          className={`px-5 py-3.5 border-b flex items-center justify-between gap-2 ${
            isDark
              ? 'border-slate-800 bg-slate-900/90 text-slate-100'
              : 'border-[#EBECE6] bg-[#FAFBF9] text-[#17233F]'
          }`}
        >
          <span className="text-sm font-display font-bold tracking-tight">{title}</span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
              isDark ? 'bg-slate-800 text-slate-300 border border-slate-700' : 'bg-[#FBF1DD] text-[#B87F1B] border border-[#EFDDAE]'
            }`}
          >
            {totalRecords ?? data.length}
          </span>
        </div>
      )}
      {/* Bulk Actions Header */}
      {selectedIds.length > 0 && bulkActions && (
        <div className="bg-emerald-500/10 border-b border-emerald-500/20 px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-emerald-400">
          <span className="font-semibold">
            {selectedIds.length} {selectedIds.length === 1 ? 'item' : 'items'} selected
          </span>
          <div className="flex items-center gap-2">{bulkActions}</div>
        </div>
      )}

      {/* Mobile Card View (< sm) */}
      <div className="sm:hidden divide-y divide-inherit">
        {!isLoading && data.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400">{emptyTitle}</div>
        ) : (
          data.map((row, idx) => (
            <div
              key={row.id ?? idx}
              onClick={() => onRowClick && onRowClick(row)}
              className="p-3.5 space-y-2 text-xs"
            >
              {columns.map((col) => (
                <div key={col.key} className="flex items-start justify-between gap-2">
                  <span className="text-slate-400 font-medium">{col.label ?? col.header}</span>
                  <div className="text-right">
                    {col.render ? col.render(row, idx) : String((row as Record<string, unknown>)[col.key] ?? '—')}
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      {/* Desktop / Tablet Table Container (>= sm) */}
      <div className="hidden sm:block overflow-x-auto min-h-[260px] flex-1">
        <table className={`w-full text-left border-collapse ${compact ? 'text-xs' : 'text-[13px]'}`}>
          {/* Table Header */}
          <thead
            className={`sticky top-0 z-10 border-b font-mono select-none backdrop-blur-sm ${
              isDark
                ? 'bg-slate-950/90 border-slate-800 text-slate-300'
                : 'bg-[#FAFBF9] border-[#EBECE6] text-[#4B5670]'
            }`}
          >
            <tr>
              {onToggleSelect && (
                <th className={`${headPad} w-8`}>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = isIndeterminate;
                    }}
                    onChange={() => onToggleSelectAll && onToggleSelectAll()}
                    className="rounded border-slate-500 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                  />
                </th>
              )}

              {columns.map((col) => {
                const isSorted = sortBy === col.key;
                return (
                  <th
                    key={col.key}
                    onClick={() => col.sortable && onSort && onSort(col.key)}
                    className={`${headPad} uppercase tracking-wider text-[11px] font-bold transition-colors whitespace-nowrap ${
                      col.sortable
                        ? isDark
                          ? 'cursor-pointer hover:text-white'
                          : 'cursor-pointer hover:text-slate-950'
                        : ''
                    } ${col.className || ''}`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{col.label ?? col.header ?? col.key}</span>
                      {col.sortable && (
                        <span className="text-slate-500">
                          {isSorted ? (
                            sortOrder === 'desc' ? (
                              <ArrowDown className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <ArrowUp className="h-3.5 w-3.5 text-emerald-400" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-40 hover:opacity-100" />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className={`divide-y ${isDark ? 'divide-slate-800/80' : 'divide-[#EBECE6]'}`}>
            {isLoading ? (
              // Skeleton loading rows
              Array.from({ length: perPage > 8 ? 8 : perPage }).map((_, rIdx) => (
                <tr key={rIdx} className="animate-pulse">
                  {onToggleSelect && (
                    <td className="py-3.5 px-4">
                      <div className={`h-4 w-4 rounded ${isDark ? 'bg-slate-800/70' : 'bg-slate-200'}`} />
                    </td>
                  )}
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className="py-3.5 px-4">
                      <div
                        className={`h-3.5 rounded ${isDark ? 'bg-slate-800/70' : 'bg-slate-200'}`}
                        style={{ width: `${Math.floor(40 + (cIdx * 17) % 55)}%` }}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : isError ? (
              // Error state
              <tr>
                <td colSpan={columns.length + (onToggleSelect ? 1 : 0)} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-rose-500/15 text-rose-400 flex items-center justify-center">
                      <AlertCircle className="h-5 w-5" />
                    </div>
                    <div className="max-w-md">
                      <p className={`font-semibold text-sm ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Failed to load data</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {errorMessage || 'An error occurred while fetching module records from Laravel backend.'}
                      </p>
                    </div>
                    {onRetry && (
                      <button
                        onClick={onRetry}
                        className={`mt-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isDark
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                            : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300'
                        }`}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              // Empty state
              <tr>
                <td colSpan={columns.length + (onToggleSelect ? 1 : 0)} className="py-14 text-center">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div
                      className={`h-12 w-12 rounded-2xl flex items-center justify-center border ${
                        isDark
                          ? 'bg-slate-800/50 text-slate-400 border-slate-700/50'
                          : 'bg-slate-100 text-slate-400 border-slate-200'
                      }`}
                    >
                      <Inbox className="h-6 w-6" />
                    </div>
                    <div className="max-w-sm">
                      <h4 className={`font-bold text-sm ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{emptyTitle}</h4>
                      <p className="text-xs text-slate-400 mt-1">{emptyDescription}</p>
                    </div>
                    {onEmptyAction && (
                      <button
                        onClick={onEmptyAction}
                        className="mt-2 px-4 py-2 rounded-[9px] text-xs font-display font-bold bg-[#D99A2B] hover:bg-[#B87F1B] text-[#17233F] transition-colors cursor-pointer"
                      >
                        {emptyActionLabel}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              // Data rows
              data.map((row, index) => {
                const isSelected = row.id !== undefined && selectedIds.includes(row.id);
                return (
                  <tr
                    key={row.id ?? index}
                    onClick={() => onRowClick && onRowClick(row)}
                    className={`transition-colors ${
                      isSelected
                        ? 'bg-[#FBF1DD]/70 dark:bg-amber-500/10'
                        : isDark
                        ? 'hover:bg-slate-800/50 text-slate-200'
                        : 'bg-white hover:bg-[#FAFBF9] text-[#17233F]'
                    } ${onRowClick ? 'cursor-pointer' : ''}`}
                  >
                  {onToggleSelect && (
                      <td
                        className={`${cellPad} w-8`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (row.id !== undefined) onToggleSelect(row.id);
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="rounded border-slate-500 text-emerald-500 focus:ring-emerald-500 cursor-pointer"
                        />
                      </td>
                    )}

                    {columns.map((col) => (
                      <td key={col.key} className={`${cellPad} align-middle ${col.className || ''}`}>
                        {col.render ? col.render(row, index) : (row as any)[col.key] ?? '—'}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div
        className={`px-5 py-3 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
          resolvedTheme === 'dark' ? 'border-slate-800 bg-slate-950/40 text-slate-400' : 'border-[#EBECE6] bg-[#FAFBF9] text-[#4B5670]'
        }`}
      >
        <div className="flex items-center gap-3">
          <span>
            Showing page <strong className={resolvedTheme === 'dark' ? 'text-slate-200' : 'text-slate-900'}>{currentPage}</strong> of{' '}
            <strong className={resolvedTheme === 'dark' ? 'text-slate-200' : 'text-slate-900'}>{totalPages || 1}</strong> ({totalRecords ?? data.length} records)
          </span>

          {onPerPageChange && (
            <div className="flex items-center gap-1.5 ml-2">
              <span>Per page:</span>
              <select
                value={perPage}
                onChange={(e) => onPerPageChange(Number(e.target.value))}
                className={`py-1 px-2 rounded-lg border text-xs ${
                  resolvedTheme === 'dark' ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-200'
                }`}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={() => onPageChange && onPageChange(currentPage - 1)}
            disabled={currentPage <= 1 || isLoading}
            className={`p-1.5 rounded-lg border border-inherit disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer ${
              resolvedTheme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-200'
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono px-2">{currentPage}</span>
          <button
            onClick={() => onPageChange && onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages || isLoading}
            className={`p-1.5 rounded-lg border border-inherit disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer ${
              resolvedTheme === 'dark' ? 'hover:bg-slate-800' : 'hover:bg-slate-200'
            }`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
