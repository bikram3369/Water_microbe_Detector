import React from 'react';
import { SensorMode } from '../../types/sensor';
import { motion } from 'framer-motion';
import { Cpu, Database, GitBranch, Layers, Wifi, Zap } from 'lucide-react';
import { SystemStatus } from '../../types/system';

interface PerformanceMetricsProps {
  systemStatus: SystemStatus | null;
  sensorMode: SensorMode;
}

export const PerformanceMetrics: React.FC<PerformanceMetricsProps> = ({ systemStatus, sensorMode }) => {
  const metrics = [
    { icon: Zap, label: 'Prediction Latency', value: 'Not benchmarked', color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20' },
    { icon: GitBranch, label: 'ML Model', value: 'Random Forest', color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20' },
    { icon: Database, label: 'Synthetic Training Data', value: '50,000 samples', color: 'text-teal-500 bg-teal-50 dark:bg-teal-950/20' },
    { icon: Layers, label: 'Input Features', value: '4 (pH, TDS, Temp, Turb)', color: 'text-violet-500 bg-violet-50 dark:bg-violet-950/20' },
    { icon: Cpu, label: 'Output Classes', value: '5 quality levels', color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20' },
    { icon: Wifi, label: 'Sensor Mode', value: sensorMode.charAt(0).toUpperCase() + sensorMode.slice(1), color: sensorMode === 'live' ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' : 'text-brand-500 bg-brand-50 dark:bg-brand-950/20' },
  ];

  const systemMetrics = systemStatus
    ? [
        { label: 'Backend API', value: systemStatus.backend, ok: systemStatus.backend === 'online' },
        { label: 'ML Engine', value: systemStatus.mlModel, ok: systemStatus.mlModel === 'online' },
        { label: 'Database', value: systemStatus.database, ok: systemStatus.database === 'online' },
        { label: 'Prediction Service', value: systemStatus.predictionService, ok: systemStatus.predictionService === 'online' },
      ]
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-900 pb-4 mb-5">
        <Cpu className="h-4 w-4 text-brand-500" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Performance Metrics</h4>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {metrics.map(m => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3">
              <div className={`flex h-7 w-7 items-center justify-center rounded-lg mb-2 ${m.color}`}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{m.label}</p>
              <p className="text-xs font-extrabold text-slate-800 dark:text-white mt-0.5">{m.value}</p>
            </div>
          );
        })}
      </div>

      {systemMetrics.length > 0 && (
        <div className="mt-5 border-t border-slate-100 dark:border-slate-900 pt-4 space-y-2">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-3">System Health</p>
          {systemMetrics.map(sm => (
            <div key={sm.label} className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-semibold">{sm.label}</span>
              <span className={`font-extrabold capitalize ${sm.ok ? 'text-emerald-500' : 'text-rose-500'}`}>{sm.value}</span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};
export default PerformanceMetrics;
