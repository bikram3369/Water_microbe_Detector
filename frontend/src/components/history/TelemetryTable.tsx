import React from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { HistoryRecord, SortKey, SortDir, PageSize } from '../../services/historyService';

interface TelemetryTableProps {
  records: HistoryRecord[];
  totalCount: number;
  page: number;
  pageSize: PageSize;
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
  onPageChange: (page: number) => void;  // plain number, not updater fn
  onPageSizeChange: (size: PageSize) => void;
  onRowClick: (record: HistoryRecord) => void;
}

const QUALITY_COLORS: Record<string, string> = {
  Excellent: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20',
  Good: 'bg-teal-50 text-teal-700 dark:bg-teal-950/20',
  Moderate: 'bg-amber-50 text-amber-700 dark:bg-amber-950/20',
  Poor: 'bg-orange-50 text-orange-700 dark:bg-orange-950/20',
  Dangerous: 'bg-rose-50 text-rose-700 dark:bg-rose-950/20',
};

const STATUS_COLORS: Record<string, string> = {
  Safe: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20',
  Warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/20',
  Critical: 'bg-rose-50 text-rose-700 dark:bg-rose-950/20',
};

const SortIcon: React.FC<{ col: SortKey; active: SortKey; dir: SortDir }> = ({ col, active, dir }) => {
  if (col !== active) return <ChevronsUpDown className="h-3 w-3 text-slate-300 dark:text-slate-700 ml-1 inline-block" />;
  return dir === 'asc'
    ? <ChevronUp className="h-3 w-3 text-brand-500 ml-1 inline-block" />
    : <ChevronDown className="h-3 w-3 text-brand-500 ml-1 inline-block" />;
};

const SORTABLE_COLS: { key: SortKey; label: string }[] = [
  { key: 'timestamp', label: 'Timestamp' },
  { key: 'ph', label: 'pH' },
  { key: 'tds', label: 'TDS' },
  { key: 'temperature', label: 'Temp' },
  { key: 'turbidity', label: 'Turbidity' },
  { key: 'wqi', label: 'WQI' },
  { key: 'prediction', label: 'Quality' },
];

export const TelemetryTable: React.FC<TelemetryTableProps> = ({
  records, totalCount, page, pageSize, sortKey, sortDir,
  onSort, onPageChange, onPageSizeChange, onRowClick
}) => {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalCount);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950 overflow-hidden">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-900 bg-slate-50 dark:bg-slate-900/50">
              {SORTABLE_COLS.map(col => (
                <th
                  key={col.key}
                  onClick={() => onSort(col.key)}
                  className="px-4 py-3.5 font-bold text-[10px] uppercase tracking-wider text-slate-400 cursor-pointer select-none whitespace-nowrap hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  {col.label}
                  <SortIcon col={col.key} active={sortKey} dir={sortDir} />
                </th>
              ))}
              <th className="px-4 py-3.5 font-bold text-[10px] uppercase tracking-wider text-slate-400">Status</th>
              <th className="px-4 py-3.5 font-bold text-[10px] uppercase tracking-wider text-slate-400 text-right">Confidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-900/60">
            {records.map((r, _idx) => (
              <tr
                key={r.id}
                onClick={() => onRowClick(r)}
                className="hover:bg-brand-50/30 dark:hover:bg-brand-950/10 cursor-pointer transition-colors"
              >
                <td className="px-4 py-3 text-slate-400 font-semibold whitespace-nowrap">
                  {new Date(r.timestamp).toLocaleString([], {
                    month: 'short', day: 'numeric',
                    hour: '2-digit', minute: '2-digit', second: '2-digit'
                  })}
                </td>
                <td className="px-4 py-3 font-extrabold text-slate-800 dark:text-white">{r.ph.toFixed(2)}</td>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">{r.tds.toFixed(0)}</td>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">{r.temperature.toFixed(1)}</td>
                <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-300">{r.turbidity.toFixed(2)}</td>
                <td className="px-4 py-3 font-extrabold text-slate-800 dark:text-white">{r.wqi ?? 'N/A'}</td>
                <td className="px-4 py-3">
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${QUALITY_COLORS[r.waterQuality] ?? ''}`}>
                    {r.waterQuality}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${STATUS_COLORS[r.status] ?? ''}`}>
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-bold text-slate-500 dark:text-slate-400">
                  {r.confidence === null ? 'N/A' : `${(r.confidence * 100).toFixed(1)}%`}
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr>
                <td colSpan={9} className="px-6 py-10 text-center text-slate-400 font-semibold">
                  No records match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer / Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-900 px-5 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <span>Rows per page:</span>
          {([25, 50, 100] as PageSize[]).map(size => (
            <button
              key={size}
              onClick={() => { onPageSizeChange(size); onPageChange(1); }}
              className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                pageSize === size
                  ? 'bg-brand-500 text-white'
                  : 'bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500'
              }`}
            >{size}</button>
          ))}
        </div>

        <span className="text-[10px] font-semibold text-slate-400">
          {totalCount > 0 ? `${start}–${end} of ${totalCount}` : '0 results'}
        </span>

        <div className="flex items-center gap-1">
          <button
            disabled={page === 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="px-3 py-1 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >Prev</button>
          <span className="px-2 text-xs font-semibold text-slate-400">{page}/{totalPages}</span>
          <button
            disabled={page === totalPages}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            className="px-3 py-1 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >Next</button>
        </div>
      </div>
    </div>
  );
};
export default TelemetryTable;
