import React, { useState, useEffect } from 'react';
import { Eye, Trash2, Download, FileText } from 'lucide-react';
import PageWrapper from '../layout/PageWrapper';
import { useSensorData, useSystemStatus } from '../hooks/useSensor';
import { useSensorContext } from '../contexts/SensorContext';

// Services & Types
import { reportsService } from '../services/reportsService';
import { WaterQualityReport, ReportMetadata } from '../types/report';

// Components
import ReportsDashboard from '../components/reports/ReportsDashboard';
import GenerateReportForm from '../components/reports/GenerateReportForm';
import ReportPreviewModal from '../components/reports/ReportPreviewModal';
import ReportCharts from '../components/reports/ReportCharts';
import Input from '../components/Input';
import Select from '../components/Select';

export const Reports: React.FC = () => {
  const { mode, predictionProvider } = useSensorContext();
  const { latestQuery, historyQuery } = useSensorData();
  const { systemQuery } = useSystemStatus();

  // Local state
  const [reports, setReports] = useState<WaterQualityReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<WaterQualityReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<WaterQualityReport | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Filters state
  const [search, setSearch] = useState('');
  const [filterPrediction, setFilterPrediction] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterMode, setFilterMode] = useState('');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'wqi-desc' | 'wqi-asc'>('date-desc');

  // Pagination state
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  // Load saved reports
  useEffect(() => {
    setReports(reportsService.getSavedReports());
  }, []);

  // Filter & Sort Logic
  useEffect(() => {
    let result = [...reports];

    // Search query
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(r =>
        r.metadata.reportId.toLowerCase().includes(q) ||
        r.prediction.water_quality.toLowerCase().includes(q)
      );
    }

    // Prediction filter
    if (filterPrediction) {
      result = result.filter(r => r.prediction.water_quality === filterPrediction);
    }

    // Status filter
    if (filterStatus) {
      result = result.filter(r => r.prediction.status === filterStatus);
    }

    // Sensor mode filter
    if (filterMode) {
      result = result.filter(r => r.metadata.sensorMode === filterMode);
    }

    // Sorting
    result.sort((a, b) => {
      const dateA = new Date(a.metadata.generatedTime).getTime();
      const dateB = new Date(b.metadata.generatedTime).getTime();
      
      if (sortBy === 'date-desc') return dateB - dateA;
      if (sortBy === 'date-asc') return dateA - dateB;
      if (sortBy === 'wqi-desc') return b.summary.avgWqi - a.summary.avgWqi;
      if (sortBy === 'wqi-asc') return a.summary.avgWqi - b.summary.avgWqi;
      return 0;
    });

    setFilteredReports(result);
    setPage(1); // Reset page on filter/sort change
  }, [reports, search, filterPrediction, filterStatus, filterMode, sortBy]);

  // Handle report generation
  const handleGenerateReport = async (range: ReportMetadata['timeRange'], dates?: { start: string; end: string }) => {
    setGenerationError(null);
    if (!latestQuery.data) {
      setGenerationError('No sensor reading is available to generate a report.');
      return;
    }
    if (!systemQuery.data) {
      setGenerationError('System status is unavailable; try again after the backend responds.');
      return;
    }
    setIsGenerating(true);

    try {
      const latestReading = latestQuery.data;
      const history = historyQuery.data || [];
      if (historyQuery.isError) {
        throw new Error('Could not load sensor history for this report.');
      }
      const systemStatus = systemQuery.data;

      // Get real prediction
      const prediction = await predictionProvider.getPrediction(latestReading);

      // Generate report using service
      const newReport = reportsService.generateReport(
        history,
        latestReading,
        prediction,
        systemStatus,
        range,
        mode,
        dates
      );

      // Update state
      setReports(prev => [newReport, ...prev]);
      setSelectedReport(newReport);
      setIsPreviewOpen(true);
    } catch (err) {
      setGenerationError(err instanceof Error ? err.message : 'Could not generate the report.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle delete
  const handleDeleteReport = (id: string) => {
    if (window.confirm('Are you sure you want to delete this report?')) {
      const updated = reportsService.deleteReport(id);
      setReports(updated);
    }
  };

  // Pagination helper
  const paginated = filteredReports.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  const totalPages = Math.ceil(filteredReports.length / itemsPerPage) || 1;

  return (
    <PageWrapper>
      {/* Print View Styles (A4 print layout) */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-report-document, #printable-report-document * {
            visibility: visible !important;
          }
          #printable-report-document {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            background: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
          }
        }
      `}</style>

      <div className="flex flex-col gap-6 print:hidden">
        {mode !== 'live' && (
          <div role="status" className="rounded-xl border border-amber-300 bg-amber-100 px-4 py-3 text-center text-xs font-black tracking-wide text-amber-900">
            {mode === 'demo'
              ? 'DEMO DATA — SYNTHETIC — NOT REAL SENSOR MEASUREMENTS'
              : 'SIMULATION MODE — GENERATED VALUES — NOT REAL SENSOR MEASUREMENTS'}
          </div>
        )}
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">
              Reports & Audits
            </h1>
            <p className="text-sm font-semibold text-slate-400">
              Reports are saved in this browser. Report values come from the selected sensor mode and backend predictions where available.
            </p>
          </div>
        </div>

        {generationError && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            {generationError}
          </p>
        )}

        {/* Section 1: Reports Dashboard Cards */}
        <ReportsDashboard reports={reports} />

        {/* Section 6: Report Charts */}
        <ReportCharts reports={reports} />

        {/* Generate Form + History Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column: Generate Form */}
          <div>
            <GenerateReportForm
              onGenerate={handleGenerateReport}
              isLoading={isGenerating}
            />
          </div>

          {/* Right Column: Historical Reports list */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-900 mb-5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4.5 w-4.5 text-slate-400" />
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                    Historical Reports
                  </h4>
                </div>
              </div>

              {/* Filters Block */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                <Input
                  placeholder="Search report ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="py-1.5"
                />
                <Select
                  options={[
                    { value: '', label: 'All Predictions' },
                    { value: 'Excellent', label: 'Excellent' },
                    { value: 'Good', label: 'Good' },
                    { value: 'Moderate', label: 'Moderate' },
                    { value: 'Poor', label: 'Poor' },
                    { value: 'Dangerous', label: 'Dangerous' }
                  ]}
                  value={filterPrediction}
                  onChange={(e) => setFilterPrediction(e.target.value)}
                  className="py-1.5"
                />
                <Select
                  options={[
                    { value: '', label: 'All Statuses' },
                    { value: 'Safe', label: 'Safe' },
                    { value: 'Contaminated', label: 'Contaminated' }
                  ]}
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="py-1.5"
                />
                <Select
                  options={[
                    { value: '', label: 'All Modes' },
                    { value: 'simulation', label: 'Simulation' },
                    { value: 'live', label: 'Live' }
                  ]}
                  value={filterMode}
                  onChange={(e) => setFilterMode(e.target.value)}
                  className="py-1.5"
                />
              </div>

              <div className="flex justify-between items-center mb-4 text-xs font-semibold text-slate-400">
                <span>Showing {filteredReports.length} results</span>
                <div className="flex items-center gap-2">
                  <span>Sort By:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-transparent border-0 font-bold text-slate-600 dark:text-slate-300 focus:ring-0 cursor-pointer outline-none"
                  >
                    <option value="date-desc">Newest First</option>
                    <option value="date-asc">Oldest First</option>
                    <option value="wqi-desc">Highest WQI</option>
                    <option value="wqi-asc">Lowest WQI</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-900 text-slate-450">
                      <th className="py-2.5 font-bold uppercase tracking-wider text-[10px]">Report ID</th>
                      <th className="py-2.5 font-bold uppercase tracking-wider text-[10px]">Date</th>
                      <th className="py-2.5 font-bold uppercase tracking-wider text-[10px]">Prediction</th>
                      <th className="py-2.5 font-bold uppercase tracking-wider text-[10px] text-right">WQI</th>
                      <th className="py-2.5 font-bold uppercase tracking-wider text-[10px] text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((rep) => {
                      const isRepSafe = rep.prediction.status === 'Safe';
                      return (
                        <tr key={rep.metadata.reportId} className="border-b border-slate-50 dark:border-slate-900/40 last:border-0 hover:bg-slate-50/30 dark:hover:bg-slate-900/10">
                          <td className="py-3 font-bold text-brand-500">
                            {rep.metadata.reportId}
                          </td>
                          <td className="py-3 text-slate-400 font-semibold">
                            {new Date(rep.metadata.generatedTime).toLocaleDateString()}
                          </td>
                          <td className="py-3">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                              isRepSafe ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
                            }`}>
                              {rep.prediction.water_quality}
                            </span>
                          </td>
                          <td className="py-3 text-right font-extrabold text-slate-750 dark:text-slate-350">
                            {rep.summary.avgWqi}
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  setSelectedReport(rep);
                                  setIsPreviewOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-55 hover:text-slate-700 dark:hover:bg-slate-900 dark:hover:text-white transition-all"
                                title="Preview Document"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => reportsService.exportToCSV(rep)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-55 hover:text-slate-700 dark:hover:bg-slate-900 dark:hover:text-white transition-all"
                                title="Download CSV"
                              >
                                <Download className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteReport(rep.metadata.reportId)}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 dark:hover:text-rose-500 transition-all"
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {paginated.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold">
                          No historical reports match the filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="flex justify-between items-center mt-5 border-t border-slate-100 dark:border-slate-900 pt-4">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                    className="px-3 py-1 text-xs font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none rounded-lg border border-slate-200 dark:border-slate-800 transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-xs font-semibold text-slate-400">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage(p => p + 1)}
                    className="px-3 py-1 text-xs font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none rounded-lg border border-slate-200 dark:border-slate-800 transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Report Document Modal Preview */}
      <ReportPreviewModal
        report={selectedReport}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />
    </PageWrapper>
  );
};

export default Reports;
