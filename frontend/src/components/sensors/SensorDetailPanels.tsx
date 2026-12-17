import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Droplet, Zap, Thermometer, Eye, CheckCircle } from 'lucide-react';
import { SensorReading } from '../../types/sensor';
import ChartCard from '../ChartCard';

interface SensorDetailPanelsProps {
  reading: SensorReading;
  history: SensorReading[];
}

interface PanelConfig {
  key: 'ph' | 'tds' | 'temperature' | 'turbidity';
  title: string;
  description: string;
  normalRange: string;
  standard: string;
  icon: React.FC<{ className?: string }>;
  chartColor: string;
  chartBg: string;
  chartLabel: string;
  decimals: number;
  getStatus: (v: number) => 'Normal' | 'Warning' | 'Critical';
}

const PANELS: PanelConfig[] = [
  {
    key: 'ph', title: 'pH Sensor Probe', description: 'Measures hydrogen ion concentration indicating acidity or alkalinity of the water sample.',
    normalRange: '6.5 – 8.5', standard: 'BIS IS 10500:2012', icon: Droplet,
    chartColor: 'rgba(20, 184, 166, 1)', chartBg: 'rgba(20, 184, 166, 0.08)', chartLabel: 'pH Level', decimals: 2,
    getStatus: (v) => v >= 6.5 && v <= 8.5 ? 'Normal' : v >= 6.0 && v <= 9.0 ? 'Warning' : 'Critical',
  },
  {
    key: 'tds', title: 'TDS Sensor Probe', description: 'Quantifies total dissolved mineral content including salts, metals, and organic compounds.',
    normalRange: '≤ 500 ppm', standard: 'WHO Guidelines', icon: Zap,
    chartColor: 'rgba(14, 145, 235, 1)', chartBg: 'rgba(14, 145, 235, 0.08)', chartLabel: 'TDS (ppm)', decimals: 1,
    getStatus: (v) => v <= 300 ? 'Normal' : v <= 500 ? 'Warning' : 'Critical',
  },
  {
    key: 'temperature', title: 'DS18B20 Temperature Probe', description: 'Digital waterproof temperature sensor measuring thermal state of the water body.',
    normalRange: '≤ 25°C', standard: 'WHO Drinking Water', icon: Thermometer,
    chartColor: 'rgba(245, 158, 11, 1)', chartBg: 'rgba(245, 158, 11, 0.08)', chartLabel: 'Temperature (°C)', decimals: 1,
    getStatus: (v) => v <= 25 ? 'Normal' : v <= 32 ? 'Warning' : 'Critical',
  },
  {
    key: 'turbidity', title: 'Turbidity Sensor Probe', description: 'Optical sensor measuring suspended particle concentration affecting water clarity.',
    normalRange: '≤ 1.0 NTU', standard: 'BIS / WHO', icon: Eye,
    chartColor: 'rgba(244, 63, 94, 1)', chartBg: 'rgba(244, 63, 94, 0.08)', chartLabel: 'Turbidity (NTU)', decimals: 2,
    getStatus: (v) => v <= 1.0 ? 'Normal' : v <= 5.0 ? 'Warning' : 'Critical',
  },
];

export const SensorDetailPanels: React.FC<SensorDetailPanelsProps> = ({ reading, history }) => {
  const [expanded, setExpanded] = useState<string | null>(null);

  const chartLabels = history.map(r => {
    const d = new Date(r.timestamp);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  });

  return (
    <div className="flex flex-col gap-4">
      {PANELS.map((panel) => {
        const Icon = panel.icon;
        const value = reading[panel.key];
        const status = panel.getStatus(value);
        const isOpen = expanded === panel.key;
        const dataPoints = history.map(r => r[panel.key]);

        return (
          <motion.div
            key={panel.key}
            layout
            className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950 overflow-hidden"
          >
            {/* Header — always visible */}
            <button
              onClick={() => setExpanded(isOpen ? null : panel.key)}
              className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900/60 text-brand-500">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white">{panel.title}</h4>
                  <span className="text-[10px] font-semibold text-slate-400">{panel.standard} · Range: {panel.normalRange}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-lg font-extrabold text-slate-800 dark:text-white">{value.toFixed(panel.decimals)}</span>
                  <span className={`ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    status === 'Normal' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' :
                    status === 'Warning' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' :
                    'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                  }`}>
                    {status}
                  </span>
                </div>
                {isOpen ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
              </div>
            </button>

            {/* Expanded content */}
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="border-t border-slate-100 dark:border-slate-900"
                >
                  <div className="p-5 space-y-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">{panel.description}</p>

                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3">
                        <span className="text-[9px] font-bold text-slate-400 block uppercase">Calibration</span>
                        <span className="text-xs font-bold text-emerald-500 flex items-center justify-center gap-1 mt-1">
                          <CheckCircle className="h-3 w-3" /> Calibrated
                        </span>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3">
                        <span className="text-[9px] font-bold text-slate-400 block uppercase">Trend</span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1 block">
                          {dataPoints.length >= 2 && dataPoints[dataPoints.length - 1] > dataPoints[dataPoints.length - 2] ? '↑ Rising' :
                           dataPoints.length >= 2 && dataPoints[dataPoints.length - 1] < dataPoints[dataPoints.length - 2] ? '↓ Falling' : '→ Stable'}
                        </span>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3">
                        <span className="text-[9px] font-bold text-slate-400 block uppercase">Samples</span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1 block">{dataPoints.length}</span>
                      </div>
                    </div>

                    <ChartCard
                      title={`${panel.title} — Historical`}
                      labels={chartLabels}
                      dataPoints={dataPoints}
                      labelName={panel.chartLabel}
                      borderColor={panel.chartColor}
                      backgroundColor={panel.chartBg}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
};
export default SensorDetailPanels;
