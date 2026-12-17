import React, { useState, useMemo, useCallback } from 'react';
import { FileDown, FileJson, Printer, TableIcon, AlignLeft } from 'lucide-react';
import PageWrapper from '../layout/PageWrapper';
import { useSensorData, usePrediction, useSystemStatus } from '../hooks/useSensor';
import { useSensorContext } from '../contexts/SensorContext';

// Service & Types
import {
  historyService,
  HistoryRecord,
  HistoryFilters,
  SortKey,
  SortDir,
  PageSize,
} from '../services/historyService';

// Components
import HistoryOverviewCards from '../components/history/HistoryOverviewCards';
import HistoryFiltersBar from '../components/history/HistoryFiltersBar';
import TelemetryTable from '../components/history/TelemetryTable';
import HistoryTimeline from '../components/history/HistoryTimeline';
import ReadingDetailModal from '../components/history/ReadingDetailModal';

// ─── Default filter state ────────────────────────────────────────────────────

const DEFAULT_FILTERS: HistoryFilters = {
  search: '',
  waterQuality: '',
  status: '',
  wqiMin: 0,
  wqiMax: 0,
  dateFrom: '',
  dateTo: '',
};

// ─── Page ────────────────────────────────────────────────────────────────────

export const History: React.FC = () => {
  const { mode } = useSensorContext();
  const { latestQuery, historyQuery } = useSensorData();
  const { predictionQuery } = usePrediction(latestQuery.data);
  const { systemQuery: _systemQuery } = useSystemStatus();

  const rawHistory = historyQuery.data ?? [];
  const prediction = predictionQuery.data ?? null;
  const isLoading = historyQuery.isLoading || latestQuery.isLoading;

  // ── Build enriched records (memoised — pure transform, no side effects) ──
  const allRecords: HistoryRecord[] = useMemo(
    () => historyService.buildRecords(rawHistory, prediction),
    [rawHistory, prediction]
  );

  // ── Overview (memoised) ──
  const overview = useMemo(
    () => historyService.computeOverview(allRecords, mode),
    [allRecords, mode]
  );

  // ── UI state ──
  const [view, setView] = useState<'table' | 'timeline'>('table');
  const [filters, setFilters] = useState<HistoryFilters>(DEFAULT_FILTERS);
  const [sortKey, setSortKey] = useState<SortKey>('timestamp');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(25);
  const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(null);

  // ── Derived data pipeline: filter → sort → paginate ──
  const filtered = useMemo(
    () => historyService.applyFilters(allRecords, filters),
    [allRecords, filters]
  );

  const sorted = useMemo(
    () => historyService.sortRecords(filtered, sortKey, sortDir),
    [filtered, sortKey, sortDir]
  );

  const paginated = useMemo(
    () => historyService.paginate(sorted, page, pageSize),
    [sorted, page, pageSize]
  );

  // ── Handlers ──
  const handleSort = useCallback((key: SortKey) => {
    setSortDir(prev => (sortKey === key ? (prev === 'asc' ? 'desc' : 'asc') : 'desc'));
    setSortKey(key);
    setPage(1);
  }, [sortKey]);

  const handleFiltersChange = useCallback((f: HistoryFilters) => {
    setFilters(f);
    setPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  }, []);

  const handleExportCSV = () => historyService.exportCSV(filtered);
  const handleExportJSON = () => historyService.exportJSON(filtered);
  const handlePrint = () => window.print();

  // ── Replay-Mode preparation ──
  // This hook point is intentionally left empty.
  // Future: implement useReplayMode(allRecords) here and pass replayIndex
  // to TelemetryTable to highlight the playback cursor row.

  return (
    <PageWrapper>
      <div className="flex flex-col gap-8">
        {mode !== 'live' && (
          <div role="status" className="rounded-xl border border-amber-300 bg-amber-100 px-4 py-3 text-center text-xs font-black tracking-wide text-amber-900">
            {mode === 'demo'
              ? 'DEMO DATA — SYNTHETIC — NOT REAL SENSOR MEASUREMENTS'
              : 'SIMULATION MODE — GENERATED VALUES — NOT REAL SENSOR MEASUREMENTS'}
          </div>
        )}
        {(historyQuery.isError || latestQuery.isError) && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            Could not load telemetry history from the backend. Check the connection and sign-in state, then retry.
          </p>
        )}

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">
              Telemetry History
            </h1>
            <p className="text-sm font-semibold text-slate-400 mt-0.5">
              Browse, search, filter, and export all historical sensor readings and predictions
            </p>
          </div>

          {/* Controls row */}
          <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
            {/* View toggle */}
            <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <button
                onClick={() => setView('table')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                  view === 'table' ? 'bg-brand-500 text-white' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                <TableIcon className="h-3.5 w-3.5" /> Table
              </button>
              <button
                onClick={() => setView('timeline')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors ${
                  view === 'timeline' ? 'bg-brand-500 text-white' : 'text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900'
                }`}
              >
                <AlignLeft className="h-3.5 w-3.5" /> Timeline
              </button>
            </div>

            {/* Export */}
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
            >
              <FileDown className="h-3.5 w-3.5" /> CSV
            </button>
            <button
              onClick={handleExportJSON}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
            >
              <FileJson className="h-3.5 w-3.5" /> JSON
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl bg-brand-500 text-white hover:bg-brand-600 transition-colors shadow-sm"
            >
              <Printer className="h-3.5 w-3.5" /> Print
            </button>
          </div>
        </div>

        {/* ── Section 1: Overview ── */}
        <section>
          <HistoryOverviewCards overview={overview} isLoading={isLoading} />
        </section>

        {/* ── Sections 3 & 4: Filters & Search ── */}
        <section>
          <HistoryFiltersBar
            filters={filters}
            onChange={handleFiltersChange}
            onReset={handleResetFilters}
            resultCount={filtered.length}
          />
        </section>

        {/* ── Sections 2, 5, 6 / Section 7 ── */}
        <section>
          {view === 'table' ? (
            <TelemetryTable
              records={paginated}
              totalCount={filtered.length}
              page={page}
              pageSize={pageSize}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={handleSort}
              onPageChange={setPage}
              onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
              onRowClick={setSelectedRecord}
            />
          ) : (
            <HistoryTimeline records={sorted} />
          )}
        </section>

      </div>

      {/* ── Section 8: Reading Detail Modal ── */}
      <ReadingDetailModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />
    </PageWrapper>
  );
};

export default History;
