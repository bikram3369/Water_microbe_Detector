import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import ChartCard from '../ChartCard';
import { SensorReading } from '../../types/sensor';

interface LiveChartsProps {
  latestReading: SensorReading;
  initialHistory: SensorReading[];
}

const mergeReadings = (readings: SensorReading[], latestReading: SensorReading): SensorReading[] => {
  const readingsByTimestamp = new Map<number, SensorReading>();

  for (const reading of readings) {
    const timestamp = Date.parse(reading.timestamp);
    if (Number.isFinite(timestamp)) {
      readingsByTimestamp.set(timestamp, reading);
    }
  }

  const latestTimestamp = Date.parse(latestReading.timestamp);
  if (Number.isFinite(latestTimestamp)) {
    readingsByTimestamp.set(latestTimestamp, latestReading);
  }

  return [...readingsByTimestamp.entries()]
    .sort(([timestampA], [timestampB]) => timestampA - timestampB)
    .map(([, reading]) => reading)
    .slice(-50);
};

export const LiveCharts: React.FC<LiveChartsProps> = ({ latestReading, initialHistory }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'ph' | 'tds' | 'temp' | 'turb'>('all');
  const [rollingBuffer, setRollingBuffer] = useState<SensorReading[]>([]);

  // Seed the rolling buffer once, then merge each new sample in timestamp order.
  useEffect(() => {
    setRollingBuffer((current) =>
      mergeReadings(current.length > 0 ? current : initialHistory, latestReading)
    );
  }, [initialHistory, latestReading]);

  // Construct label timelines and data arrays
  const chartLabels = rollingBuffer.map(item => {
    const time = new Date(item.timestamp);
    return time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  });

  const phPoints = rollingBuffer.map(item => item.ph);
  const tdsPoints = rollingBuffer.map(item => item.tds);
  const tempPoints = rollingBuffer.map(item => item.temperature);
  const turbPoints = rollingBuffer.map(item => item.turbidity);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-900/60 pb-3">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <Activity className="h-5 w-5 text-brand-500" /> Live Parametric History
        </h3>
        
        {/* Navigation Tabs */}
        <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-900 text-[10px] font-bold">
          {(['all', 'ph', 'tds', 'temp', 'turb'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-md px-2.5 py-1.5 uppercase transition-all ${
                activeTab === tab
                  ? 'bg-white text-brand-500 shadow-sm dark:bg-slate-800 dark:text-brand-400'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {(activeTab === 'all' || activeTab === 'ph') && (
          <motion.div layout>
            <ChartCard
              title="Live pH Profile"
              labels={chartLabels}
              dataPoints={phPoints}
              labelName="pH level"
              borderColor="rgba(20, 184, 166, 1)"
              backgroundColor="rgba(20, 184, 166, 0.08)"
            />
          </motion.div>
        )}
        {(activeTab === 'all' || activeTab === 'tds') && (
          <motion.div layout>
            <ChartCard
              title="Live TDS Profile"
              labels={chartLabels}
              dataPoints={tdsPoints}
              labelName="TDS (ppm)"
              borderColor="rgba(14, 145, 235, 1)"
              backgroundColor="rgba(14, 145, 235, 0.08)"
            />
          </motion.div>
        )}
        {(activeTab === 'all' || activeTab === 'temp') && (
          <motion.div layout>
            <ChartCard
              title="Live Temperature Profile"
              labels={chartLabels}
              dataPoints={tempPoints}
              labelName="Temperature (°C)"
              borderColor="rgba(245, 158, 11, 1)"
              backgroundColor="rgba(245, 158, 11, 0.08)"
            />
          </motion.div>
        )}
        {(activeTab === 'all' || activeTab === 'turb') && (
          <motion.div layout>
            <ChartCard
              title="Live Turbidity Profile"
              labels={chartLabels}
              dataPoints={turbPoints}
              labelName="Turbidity (NTU)"
              borderColor="rgba(244, 63, 94, 1)"
              backgroundColor="rgba(244, 63, 94, 0.08)"
            />
          </motion.div>
        )}
      </div>
    </div>
  );
};
export default LiveCharts;
