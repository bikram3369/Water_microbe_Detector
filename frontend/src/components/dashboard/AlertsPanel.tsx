import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert } from 'lucide-react';
import AlertCard from '../AlertCard';
import { TelemetryAlert } from '../../types/alert';

interface AlertsPanelProps {
  alerts: TelemetryAlert[];
}

export const AlertsPanel: React.FC<AlertsPanelProps> = ({ alerts }) => {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
        <ShieldAlert className="h-5 w-5 text-rose-500" /> Active Threshold Notices
      </h3>

      {alerts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-950">
          No warnings or alert exceptions recorded.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {alerts.map((alert, idx) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <AlertCard
                message={alert.message}
                severity={alert.severity}
                timestamp={new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                parameter={alert.parameter}
                value={alert.value}
                limit={alert.threshold_limit}
                isResolved={alert.is_resolved}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
export default AlertsPanel;
