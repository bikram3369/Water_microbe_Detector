import React from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { HistoryFilters, WaterQuality, ReadingStatus } from '../../services/historyService';
import Input from '../Input';
import Select from '../Select';

interface HistoryFiltersBarProps {
  filters: HistoryFilters;
  onChange: (filters: HistoryFilters) => void;
  onReset: () => void;
  resultCount: number;
}

const QUALITY_OPTIONS = [
  { value: '', label: 'All Qualities' },
  { value: 'Excellent', label: 'Excellent' },
  { value: 'Good', label: 'Good' },
  { value: 'Moderate', label: 'Moderate' },
  { value: 'Poor', label: 'Poor' },
  { value: 'Dangerous', label: 'Dangerous' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'Safe', label: 'Safe' },
  { value: 'Warning', label: 'Warning' },
  { value: 'Critical', label: 'Critical' },
];

export const HistoryFiltersBar: React.FC<HistoryFiltersBarProps> = ({
  filters, onChange, onReset, resultCount
}) => {
  const set = <K extends keyof HistoryFilters>(key: K, value: HistoryFilters[K]) =>
    onChange({ ...filters, [key]: value });

  const hasActiveFilters =
    filters.search || filters.waterQuality || filters.status ||
    filters.dateFrom || filters.dateTo || filters.wqiMin || filters.wqiMax;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-slate-400" />
          <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Filters & Search</h4>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-semibold text-slate-400">{resultCount} results</span>
          {hasActiveFilters && (
            <button
              onClick={onReset}
              className="flex items-center gap-1 text-[10px] font-bold text-rose-500 hover:text-rose-600 transition-colors"
            >
              <X className="h-3 w-3" /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Row 1: Search + dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search readings…"
            value={filters.search}
            onChange={e => set('search', e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
          />
        </div>
        <Select
          options={QUALITY_OPTIONS}
          value={filters.waterQuality}
          onChange={e => set('waterQuality', e.target.value as WaterQuality | '')}
          className="py-2 text-xs"
        />
        <Select
          options={STATUS_OPTIONS}
          value={filters.status}
          onChange={e => set('status', e.target.value as ReadingStatus | '')}
          className="py-2 text-xs"
        />
        <div className="flex gap-2">
          <input
            type="number"
            min={0} max={100}
            placeholder="WQI min"
            value={filters.wqiMin || ''}
            onChange={e => set('wqiMin', Number(e.target.value))}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
          />
          <input
            type="number"
            min={0} max={100}
            placeholder="WQI max"
            value={filters.wqiMax || ''}
            onChange={e => set('wqiMax', Number(e.target.value))}
            className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
          />
        </div>
      </div>

      {/* Row 2: Date range */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
        <Input
          label="From Date"
          type="datetime-local"
          value={filters.dateFrom}
          onChange={e => set('dateFrom', e.target.value)}
        />
        <Input
          label="To Date"
          type="datetime-local"
          value={filters.dateTo}
          onChange={e => set('dateTo', e.target.value)}
        />
      </div>
    </div>
  );
};
export default HistoryFiltersBar;
