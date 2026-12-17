import React from 'react';
import { motion } from 'framer-motion';
import { Database, ShieldCheck, AlertTriangle, ShieldAlert, Award, Wifi } from 'lucide-react';
import { HistoryOverview } from '../../services/historyService';

interface HistoryOverviewCardsProps {
  overview: HistoryOverview & { sensorMode: string };
  isLoading: boolean;
}

export const HistoryOverviewCards: React.FC<HistoryOverviewCardsProps> = ({ overview, isLoading }) => {
  const cards = [
    { label: 'Total Readings', value: overview.totalReadings, icon: Database, color: 'text-brand-500 bg-brand-50 dark:bg-brand-950/20' },
    { label: 'Average WQI', value: overview.avgWqi === null ? 'N/A' : `${overview.avgWqi}/100`, icon: Award, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20' },
    { label: 'Safe Readings', value: overview.safeReadings, icon: ShieldCheck, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' },
    { label: 'Warning Readings', value: overview.warningReadings, icon: AlertTriangle, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20' },
    { label: 'Critical Readings', value: overview.criticalReadings, icon: ShieldAlert, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20' },
    { label: 'Sensor Mode', value: overview.sensorMode.charAt(0).toUpperCase() + overview.sensorMode.slice(1), icon: Wifi, color: overview.sensorMode === 'live' ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' : 'text-slate-500 bg-slate-50 dark:bg-slate-900' },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">{card.label}</span>
              <div className={`flex h-7 w-7 items-center justify-center rounded-lg ${card.color}`}>
                <Icon className="h-3.5 w-3.5" />
              </div>
            </div>
            {isLoading ? (
              <div className="h-7 w-16 animate-pulse rounded-md bg-slate-100 dark:bg-slate-900" />
            ) : (
              <span className="text-xl font-extrabold text-slate-800 dark:text-white leading-tight">{card.value}</span>
            )}
          </motion.div>
        );
      })}
    </div>
  );
};
export default HistoryOverviewCards;
