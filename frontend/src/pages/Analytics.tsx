import React, { useMemo } from 'react';
import { FileDown, FileJson, Printer } from 'lucide-react';
import PageWrapper from '../layout/PageWrapper';
import { useSensorData, usePrediction, useAlerts, useSystemStatus } from '../hooks/useSensor';
import { useSensorContext } from '../contexts/SensorContext';

// Service
import { analyticsService } from '../services/analyticsService';

// Components
import AnalyticsOverview from '../components/analytics/AnalyticsOverview';
import TrendAnalysis from '../components/analytics/TrendAnalysis';
import PredictionAnalytics from '../components/analytics/PredictionAnalytics';
import SensorCorrelation from '../components/analytics/SensorCorrelation';
import WaterQualityTimeline from '../components/analytics/WaterQualityTimeline';
import EnvironmentalEvents from '../components/analytics/EnvironmentalEvents';
import PerformanceMetrics from '../components/analytics/PerformanceMetrics';
import InsightsPanel from '../components/analytics/InsightsPanel';

// Section heading helper
const SectionHeading: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex items-center gap-3 mb-4">
    <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap">{title}</h2>
    <div className="flex-1 h-px bg-slate-100 dark:bg-slate-900" />
  </div>
);

export const Analytics: React.FC = () => {
  const { mode } = useSensorContext();
  const { latestQuery, historyQuery } = useSensorData();
  const { predictionQuery } = usePrediction(latestQuery.data);
  const { alertsQuery } = useAlerts();
  const { systemQuery } = useSystemStatus();

  const history = historyQuery.data ?? [];
  const prediction = predictionQuery.data ?? null;
  const alerts = alertsQuery.data ?? [];
  const systemStatus = systemQuery.data ?? null;

  const isLoading = latestQuery.isLoading || historyQuery.isLoading;

  // All derived data computed inside useMemo — pure, no side effects
  const summary = useMemo(
    () => analyticsService.computeSummary(history, prediction, alerts),
    [history, prediction, alerts]
  );

  const predDist = useMemo(
    () => analyticsService.computePredictionDistribution(history, prediction),
    [history, prediction]
  );

  const events = useMemo(
    () => analyticsService.getEnvironmentalEvents(mode === 'simulation' || mode === 'replay'),
    [mode]
  );

  const insights = useMemo(
    () => analyticsService.generateInsights(summary, history, prediction),
    [summary, history, prediction]
  );

  const handleExportCSV = () => analyticsService.exportCSV(summary, history);
  const handleExportJSON = () => analyticsService.exportJSON(summary, history);
  const handlePrint = () => window.print();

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
        {(latestQuery.isError || historyQuery.isError || predictionQuery.isError || alertsQuery.isError) && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            Some analytics data could not be retrieved. Values shown may be incomplete; check backend and sign-in status.
          </p>
        )}

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">
              Analytics Center
            </h1>
            <p className="text-sm font-semibold text-slate-400 mt-0.5">
              Deep telemetry analysis, prediction trends, and environmental event tracking
            </p>
          </div>

          {/* Export actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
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
          <SectionHeading title="Analytics Overview" />
          <AnalyticsOverview summary={summary} isLoading={isLoading} />
        </section>

        {/* ── Section 2: Trend Analysis ── */}
        <section>
          <SectionHeading title="Trend Analysis" />
          <TrendAnalysis history={history} />
        </section>

        {/* ── Section 3 + 4: Prediction Distribution & Sensor Correlation ── */}
        <section>
          <SectionHeading title="Prediction Analytics & Sensor Correlation" />
          <div className="grid gap-6 lg:grid-cols-2">
            <PredictionAnalytics distribution={predDist} />
            <SensorCorrelation history={history} />
          </div>
        </section>

        {/* ── Section 5 + 6: Timeline & Environmental Events ── */}
        <section>
          <SectionHeading title="Timeline & Environmental Events" />
          <div className="grid gap-6 lg:grid-cols-2">
            <WaterQualityTimeline events={events} alerts={alerts} prediction={prediction} />
            <EnvironmentalEvents events={events} />
          </div>
        </section>

        {/* ── Section 7 + 8: Performance Metrics & Insights ── */}
        <section>
          <SectionHeading title="Performance Metrics & Automated Insights" />
          <div className="grid gap-6 lg:grid-cols-2">
            <PerformanceMetrics systemStatus={systemStatus} sensorMode={mode} />
            <InsightsPanel insights={insights} />
          </div>
        </section>

      </div>
    </PageWrapper>
  );
};

export default Analytics;
