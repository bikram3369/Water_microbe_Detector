import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, AlertTriangle, ShieldCheck, Bell } from 'lucide-react';
import { AlertHistoryItem } from '../../services/alertsService';

interface AlertsSummaryProps {
  alerts: AlertHistoryItem[];
}

export const AlertsSummary: React.FC<AlertsSummaryProps> = ({ alerts }) => {
  const active = alerts.filter(a => a.status_state === 'active').length;
  const critical = alerts.filter(a => a.severity === 'critical' && a.status_state !== 'resolved').length;
  const warning = alerts.filter(a => a.severity === 'warning' && a.status_state !== 'resolved').length;
  const resolved = alerts.filter(a => a.status_state === 'resolved').length;

  const cards = [
    { title: 'Active Alerts', count: active, icon: Bell, color: 'text-brand-500 bg-brand-50 dark:bg-brand-950/20' },
    { title: 'Critical Alerts', count: critical, icon: ShieldAlert, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20' },
    { title: 'Warning Alerts', count: warning, icon: AlertTriangle, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20' },
    { title: 'Resolved Alerts', count: resolved, icon: ShieldCheck, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{card.title}</span>
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.color}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white leading-tight">
                {card.count}
              </h3>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
export default AlertsSummary;
