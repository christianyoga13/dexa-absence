import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

export interface TableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

interface CustomTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyMessage?: string;
  page?: number;
  totalPages?: number;
  onPageChange?: (nextPage: number) => void;
  renderMobileRow?: (row: T) => React.ReactNode;
}

export function CustomTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  emptyMessage = 'Tidak ada data tersedia.',
  page = 1,
  totalPages = 1,
  onPageChange,
  renderMobileRow,
}: CustomTableProps<T>) {
  return (
    <div className="w-full min-w-0 overflow-hidden rounded border border-line bg-paper-card">
      {renderMobileRow && (
        <div className="divide-y divide-paper-base sm:hidden">
          {loading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="space-y-2 p-4">
                <div className="h-4 w-32 animate-pulse rounded-sm bg-paper-high" />
                <div className="h-3 w-48 animate-pulse rounded-sm bg-paper-high" />
              </div>
            ))
          ) : data.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-ink-muted">
              {emptyMessage}
            </div>
          ) : (
            data.map((row) => (
              <div key={rowKey(row)} className="p-3.5">
                {renderMobileRow(row)}
              </div>
            ))
          )}
        </div>
      )}

      <div className={`${renderMobileRow ? 'hidden sm:block' : ''} overflow-x-auto`}>
        <table className="min-w-full divide-y divide-line text-left text-sm">
          <thead className="bg-paper-low text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={`px-3 py-2.5 sm:px-4 sm:py-3 ${col.className || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-base bg-paper-card">
            {loading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <tr key={idx}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3.5">
                      <div className="h-4 w-24 animate-pulse rounded-sm bg-paper-high" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-10 text-center text-sm text-ink-muted"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={rowKey(row)}
                  className="transition-colors duration-100 ease-out hover:bg-paper-low/70"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`whitespace-nowrap px-3 py-2.5 text-ink sm:px-4 sm:py-3 ${col.className || ''}`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {onPageChange && totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 border-t border-line bg-paper-low px-3 py-2.5 sm:px-4">
          <span className="tabular-mono text-xs text-ink-muted">
            Hal. {page} / {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              icon={<ChevronLeft className="h-4 w-4" />}
            >
              Prev
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              icon={<ChevronRight className="h-4 w-4" />}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
