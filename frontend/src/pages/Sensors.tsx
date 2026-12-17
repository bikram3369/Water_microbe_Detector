import React from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, ShieldAlert, Cpu } from 'lucide-react';
import PageWrapper from '../layout/PageWrapper';
import { useSensorData, useSystemStatus } from '../hooks/useSensor';
import { useSensorContext } from '../contexts/SensorContext';

// Sub-components
import SensorOverviewGrid from '../components/sensors/SensorOverviewGrid';
import SensorDetailPanels from '../components/sensors/SensorDetailPanels';
import SensorHealthCard from '../components/sensors/SensorHealthCard';
import CalibrationCard from '../components/sensors/CalibrationCard';
import ThresholdTable from '../components/sensors/ThresholdTable';
import SensorTimeline from '../components/sensors/SensorTimeline';

export const Sensors: React.FC = () => {
  const { mode } = useSensorContext();
  const { latestQuery, historyQuery } = useSensorData();
  const { systemQuery } = useSystemStatus();

  const isLoading = latestQuery.isLoading || historyQuery.isLoading;
  const isFetching = latestQuery.isFetching;
  const error = latestQuery.error || historyQuery.error;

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
            Initializing sensor telemetry stream...
          </p>
        </div>
      </PageWrapper>
    );
  }

  if (error || !latestQuery.data) {
    return (
      <PageWrapper>
        <div className="flex h-[80vh] flex-col items-center justify-center gap-6 px-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-950/20">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Sensor Stream Unavailable</h2>
            <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Unable to establish telemetry stream. Check that the sensor provider is active.
            </p>
          </div>
          <button
            onClick={() => latestQuery.refetch()}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-brand-500/20 hover:bg-brand-600 transition-all"
          >
            <RefreshCw className="h-4 w-4" /> Retry Connection
          </button>
        </div>
      </PageWrapper>
    );
  }

  const reading = latestQuery.data;
  const history = historyQuery.data || [];
  const systemStatus = systemQuery.data || { backend: 'offline' as const, mlModel: 'offline' as const, database: 'offline' as const, predictionService: 'offline' as const, overallHealth: 'red' as const };

  const lastUpdated = new Date(reading.timestamp).toLocaleTimeString([], {
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">
              Sensors Telemetry
            </h1>
            <p className="text-sm font-semibold text-slate-400">
              Real-time monitoring, calibration, and threshold analysis for all probes
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-brand-500 bg-brand-50 dark:bg-brand-950/20 px-3 py-1.5 rounded-lg uppercase tracking-wider">
              <Cpu className="h-3 w-3" /> Mode: {mode}
            </span>
            {isFetching && (
              <span className="flex items-center gap-1.5 text-xs text-slate-400 animate-pulse font-semibold">
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-brand-500" /> Polling...
              </span>
            )}
            <span className="text-xs text-slate-400 font-semibold bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200/50 dark:border-slate-800/40">
              {lastUpdated}
            </span>
          </div>
        </div>

        {/* Section 1: Overview Cards */}
        <SensorOverviewGrid reading={reading} history={history} />

        {/* Main Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column: Detail Panels + Threshold Table */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Section 2: Expandable Detail Panels */}
            <SensorDetailPanels reading={reading} history={history} />

            {/* Section 6: Threshold Reference */}
            <ThresholdTable reading={reading} />
          </div>

          {/* Right Column: Health + Calibration + Timeline */}
          <div className="flex flex-col gap-6">
            {/* Section 4: Sensor Health */}
            <SensorHealthCard
              status={systemStatus}
              mode={mode}
              lastUpdated={lastUpdated}
            />

            {/* Section 5: Calibration */}
            <CalibrationCard />

            {/* Section 7: Timeline */}
            <SensorTimeline reading={reading} />
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Sensors;
