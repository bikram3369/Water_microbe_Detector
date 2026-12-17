import React from 'react';
import { SensorMode } from '../../types/sensor';
import { motion } from 'framer-motion';
import { Wifi, Clock, Signal, Radio, Activity, CheckCircle, XCircle } from 'lucide-react';
import { SystemStatus } from '../../types/system';

interface SensorHealthCardProps {
  status: SystemStatus;
  mode: SensorMode;
  lastUpdated: string;
}

export const SensorHealthCard: React.FC<SensorHealthCardProps> = ({ status, mode, lastUpdated }) => {
  const isConnected = mode === 'live' && status.backend === 'online';

  const rows = [
    { label: 'Connection Status', value: isConnected ? 'Connected' : 'Simulated', icon: Wifi, ok: isConnected },
    { label: 'Last Update', value: lastUpdated, icon: Clock, ok: true },
    { label: 'Signal Quality', value: isConnected ? 'Strong' : 'N/A (Simulation)', icon: Signal, ok: isConnected },
    { label: 'Sensor Mode', value: mode.charAt(0).toUpperCase() + mode.slice(1), icon: Radio, ok: true },
    { label: 'Sampling Rate', value: '3s polling interval', icon: Activity, ok: true },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-4 border-b border-slate-100 dark:border-slate-900">
        Sensor Health Diagnostics
      </h4>

      <div className="mt-4 space-y-3.5 text-xs">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <div key={row.label} className="flex items-center justify-between border-b border-slate-50 dark:border-slate-900 pb-2.5 last:border-0 last:pb-0">
              <span className="font-semibold text-slate-400 flex items-center gap-2">
                <Icon className="h-3.5 w-3.5" /> {row.label}
              </span>
              <span className={`font-bold flex items-center gap-1 ${row.ok ? 'text-emerald-500' : 'text-slate-400'}`}>
                {row.ok ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                {row.value}
              </span>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
export default SensorHealthCard;
