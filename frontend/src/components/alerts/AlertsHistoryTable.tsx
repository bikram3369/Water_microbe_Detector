import React, { useState } from 'react';
import { Eye, Trash2, CheckCheck, ShieldCheck, RefreshCw } from 'lucide-react';
import { AlertHistoryItem } from '../../services/alertsService';
import Input from '../Input';
import Select from '../Select';

interface AlertsHistoryTableProps {
  alerts: AlertHistoryItem[];
  onSelect: (alert: AlertHistoryItem) => void;
  onAcknowledge: (id: string) => void;
  onResolve: (id: string) => void;
  onReopen: (id: string) => void;
  onDelete: (id: string) => void;
}

const ITEMS_PER_PAGE = 8;

export const AlertsHistoryTable: React.FC<AlertsHistoryTableProps> = ({
  alerts, onSelect, onAcknowledge, onResolve, onReopen, onDelete
}) => {
  const [search, setSearch] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterParam, setFilterParam] = useState('');
  const [sortKey, setSortKey] = useState<'timestamp' | 'severity' | 'status_state'>('timestamp');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  // Filter
  let filtered = [...alerts];
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(a =>
      a.message.toLowerCase().includes(q) ||
      a.id.toLowerCase().includes(q) ||
      a.parameter.toLowerCase().includes(q)
    );
  }
  if (filterSeverity) filtered = filtered.filter(a => a.severity === filterSeverity);
  if (filterStatus) filtered = filtered.filter(a => a.status_state === filterStatus);
  if (filterParam) filtered = filtered.filter(a => a.parameter === filterParam);

  // Sort
  filtered.sort((a, b) => {
    let cmp = 0;
    if (sortKey === 'timestamp') {
      cmp = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    } else if (sortKey === 'severity') {
      const order = { critical: 0, warning: 1, info: 2 };
      cmp = (order[a.severity] ?? 2) - (order[b.severity] ?? 2);
    } else if (sortKey === 'status_state') {
      const order = { active: 0, acknowledged: 1, resolved: 2 };
      cmp = (order[a.status_state] ?? 0) - (order[b.status_state] ?? 0);
    }
    return sortDir === 'desc' ? -cmp : cmp;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  // Unique parameters for filter
  const allParams = [...new Set(alerts.map(a => a.parameter))];

  const toggleSort = (key: typeof sortKey) => {
    if (sortKey === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  };

  const SortIcon = ({ k }: { k: typeof sortKey }) => (
    <span className="ml-1 text-slate-350 dark:text-slate-600">
      {sortKey === k ? (sortDir === 'desc' ? '↓' : '↑') : '↕'}
    </span>
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-5">
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Alert History</h4>
        <span className="text-[10px] font-semibold text-slate-400">{filtered.length} records</span>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <Input
          placeholder="Search alerts…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
          className="py-1.5"
        />
        <Select
          options={[
            { value: '', label: 'All Severities' },
            { value: 'critical', label: 'Critical' },
            { value: 'warning', label: 'Warning' },
            { value: 'info', label: 'Info' },
          ]}
          value={filterSeverity}
          onChange={e => { setFilterSeverity(e.target.value); setPage(1); }}
          className="py-1.5"
        />
        <Select
          options={[
            { value: '', label: 'All Statuses' },
            { value: 'active', label: 'Active' },
            { value: 'acknowledged', label: 'Acknowledged' },
            { value: 'resolved', label: 'Resolved' },
          ]}
          value={filterStatus}
          onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
          className="py-1.5"
        />
        <Select
          options={[
            { value: '', label: 'All Parameters' },
            ...allParams.map(p => ({ value: p, label: p }))
          ]}
          value={filterParam}
          onChange={e => { setFilterParam(e.target.value); setPage(1); }}
          className="py-1.5"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-900">
              <th className="py-2.5 font-bold text-[10px] uppercase tracking-wider text-slate-400">Alert ID</th>
              <th
                className="py-2.5 font-bold text-[10px] uppercase tracking-wider text-slate-400 cursor-pointer select-none"
                onClick={() => toggleSort('timestamp')}
              >Date <SortIcon k="timestamp" /></th>
              <th className="py-2.5 font-bold text-[10px] uppercase tracking-wider text-slate-400">Parameter</th>
              <th
                className="py-2.5 font-bold text-[10px] uppercase tracking-wider text-slate-400 cursor-pointer select-none"
                onClick={() => toggleSort('severity')}
              >Severity <SortIcon k="severity" /></th>
              <th className="py-2.5 font-bold text-[10px] uppercase tracking-wider text-slate-400 hidden sm:table-cell">Message</th>
              <th
                className="py-2.5 font-bold text-[10px] uppercase tracking-wider text-slate-400 cursor-pointer select-none"
                onClick={() => toggleSort('status_state')}
              >Status <SortIcon k="status_state" /></th>
              <th className="py-2.5 font-bold text-[10px] uppercase tracking-wider text-slate-400 hidden md:table-cell">Acknowledged By</th>
              <th className="py-2.5 font-bold text-[10px] uppercase tracking-wider text-slate-400 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map(alert => (
              <tr
                key={alert.id}
                className="border-b border-slate-50 dark:border-slate-900/40 last:border-0 hover:bg-slate-50/40 dark:hover:bg-slate-900/10 transition-colors"
              >
                <td className="py-3 font-bold text-brand-500 font-mono text-[10px]">{alert.id.slice(0, 12)}</td>
                <td className="py-3 text-slate-400 font-semibold whitespace-nowrap">
                  {new Date(alert.timestamp).toLocaleDateString()}
                </td>
                <td className="py-3 font-semibold text-slate-600 dark:text-slate-300">{alert.parameter}</td>
                <td className="py-3">
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    alert.severity === 'critical' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' :
                    alert.severity === 'warning' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20' :
                    'bg-brand-50 text-brand-600 dark:bg-brand-950/20'
                  }`}>{alert.severity}</span>
                </td>
                <td className="py-3 text-slate-400 font-semibold hidden sm:table-cell max-w-[180px] truncate">{alert.message}</td>
                <td className="py-3">
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    alert.status_state === 'active' ? 'bg-slate-100 text-slate-500 dark:bg-slate-900' :
                    alert.status_state === 'acknowledged' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20' :
                    'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20'
                  }`}>{alert.status_state}</span>
                </td>
                <td className="py-3 text-slate-400 font-semibold hidden md:table-cell">
                  {alert.acknowledged_by ?? <span className="text-slate-300 dark:text-slate-700">—</span>}
                </td>
                <td className="py-3 text-right">
                  <div className="flex items-center justify-end gap-1" onClick={e => e.stopPropagation()}>
                    <button onClick={() => onSelect(alert)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-700 dark:hover:text-white transition-all" title="View">
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    {alert.status_state === 'active' && (
                      <button onClick={() => onAcknowledge(alert.id)} className="p-1.5 rounded-lg text-slate-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 hover:text-indigo-600 transition-all" title="Acknowledge">
                        <CheckCheck className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {alert.status_state !== 'resolved' && (
                      <button onClick={() => onResolve(alert.id)} className="p-1.5 rounded-lg text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 hover:text-emerald-600 transition-all" title="Resolve">
                        <ShieldCheck className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {alert.status_state === 'resolved' && (
                      <button onClick={() => onReopen(alert.id)} className="p-1.5 rounded-lg text-slate-400 hover:bg-amber-50 dark:hover:bg-amber-950/20 hover:text-amber-600 transition-all" title="Reopen">
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button onClick={() => onDelete(alert.id)} className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-500 transition-all" title="Delete">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {paginated.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400 font-semibold">
                  No alerts match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-5 pt-4 border-t border-slate-100 dark:border-slate-900">
          <button
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="px-3 py-1 text-xs font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none rounded-lg border border-slate-200 dark:border-slate-800 transition-colors"
          >Previous</button>
          <span className="text-xs font-semibold text-slate-400">Page {page} of {totalPages}</span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
            className="px-3 py-1 text-xs font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none rounded-lg border border-slate-200 dark:border-slate-800 transition-colors"
          >Next</button>
        </div>
      )}
    </div>
  );
};
export default AlertsHistoryTable;
