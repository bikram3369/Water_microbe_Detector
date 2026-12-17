import React, { useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ShieldAlert, RefreshCw } from 'lucide-react';
import PageWrapper from '../layout/PageWrapper';

// Import refactored dashboard sub-components
import DashboardHeader from '../components/dashboard/DashboardHeader';
import StatisticsGrid from '../components/dashboard/StatisticsGrid';
import WaterQualityGauge from '../components/dashboard/WaterQualityGauge';
import PredictionCard from '../components/dashboard/PredictionCard';
import RecommendationPanel from '../components/dashboard/RecommendationPanel';
import HealthRiskPanel from '../components/dashboard/HealthRiskPanel';
import LiveCharts from '../components/dashboard/LiveCharts';
import AlertsPanel from '../components/dashboard/AlertsPanel';
import SystemStatusPanel from '../components/dashboard/SystemStatusPanel';
import ActivityTimeline from '../components/dashboard/ActivityTimeline';

import { useSensorContext } from '../contexts/SensorContext';
import { dashboardService } from '../services/dashboardService';
import { SensorReading } from '../types/sensor';

export const Dashboard: React.FC = () => {
  const { sensorProvider, predictionProvider, alertProvider, systemProvider, mode } = useSensorContext();
  const previousReadingRef = useRef<SensorReading | undefined>(undefined);

  // React Query to retrieve data with auto-refresh every 3 seconds
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['dashboardData', mode],
    queryFn: () => dashboardService.getDashboardData(
      sensorProvider,
      predictionProvider,
      alertProvider,
      systemProvider,
      mode === 'demo' ? 'synthetic-demo-001' : 'esp32_device_001',
      mode === 'demo'
    ),
    refetchInterval: 3000,
    refetchOnWindowFocus: true
  });

  // Accumulate previous reading for trend analysis
  useEffect(() => {
    if (data?.sensors) {
      previousReadingRef.current = data.sensors;
    }
  }, [data?.sensors?.timestamp]);

  if (isLoading) {
    return (
      <PageWrapper>
        <div className="flex h-[80vh] flex-col items-center justify-center gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
            className="h-12 w-12 rounded-full border-4 border-slate-200 border-t-brand-500"
          />
          <p className="text-sm font-semibold text-slate-500 animate-pulse">
            Connecting to active telemetry providers...
          </p>
        </div>
      </PageWrapper>
    );
  }

  if (error || !data) {
    return (
      <PageWrapper>
        <div className="flex h-[80vh] flex-col items-center justify-center gap-6 px-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-950/20">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Telemetry Disconnected</h2>
            <p className="mt-2 max-w-sm text-sm text-slate-550 dark:text-slate-400">
              Could not resolve metrics from telemetry providers. Confirm backend service status.
            </p>
          </div>
          <button
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-brand-500/20 hover:bg-brand-650 transition-all"
          >
            <RefreshCw className="h-4 w-4" /> Try Reconnecting
          </button>
        </div>
      </PageWrapper>
    );
  }

  const { sensors, history, prediction, alerts, systemStatus } = data;

  const lastUpdated = new Date(sensors.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        {mode !== 'live' && (
          <div role="status" className={`rounded-xl border px-4 py-3 text-center text-xs font-black tracking-wide ${
            mode === 'demo'
              ? 'border-amber-300 bg-amber-100 text-amber-900'
              : 'border-slate-300 bg-slate-100 text-slate-700'
          }`}>
            {mode === 'demo'
              ? 'DEMO DATA — SYNTHETIC — NOT REAL SENSOR MEASUREMENTS'
              : 'SIMULATION MODE — GENERATED VALUES — NOT REAL SENSOR MEASUREMENTS'}
          </div>
        )}
        {/* Header */}
        <DashboardHeader
          isFetching={isFetching}
          lastUpdated={lastUpdated}
          onRefresh={() => refetch()}
        />

        {/* Statistics cards */}
        <StatisticsGrid
          reading={sensors}
          previousReading={previousReadingRef.current}
        />

        {/* Main Grid Section */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Columns (Charts and alarms) */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <LiveCharts
              key={`${mode}:${sensors.sensor_id}`}
              latestReading={sensors}
              initialHistory={history}
            />
            <AlertsPanel
              alerts={alerts}
            />
          </div>

          {/* Right Column (Overview, ML, and diagnostics) */}
          <div className="flex flex-col gap-6">
            <WaterQualityGauge
              score={prediction.water_quality_index}
              verdict={prediction.water_quality}
            />
            
            <PredictionCard
              prediction={prediction}
            />

            <SystemStatusPanel
              status={systemStatus}
              mode={mode}
            />

            <ActivityTimeline
              reading={sensors}
              prediction={prediction}
            />

            <HealthRiskPanel
              prediction={prediction}
            />

            <RecommendationPanel
              prediction={prediction}
            />
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Dashboard;
