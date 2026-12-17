import React from 'react';
import { motion } from 'framer-motion';
import {
  Droplets, Thermometer, Gauge, FlaskConical,
  ShieldCheck, Activity, AlertTriangle, Award
} from 'lucide-react';
import { AnalyticsSummary } from '../../services/analyticsService';

interface AnalyticsOverviewProps {
  summary: AnalyticsSummary;
  isLoading: boolean;
}

export const AnalyticsOverview: React.FC<AnalyticsOverviewProps> = ({ summary, isLoading }) => {
  const cards = [
    { label: 'Avg Water Quality Index', value: `${summary.avgWqi}/100`, icon: Award, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20' },
    { label: 'Avg pH Level', value: `${summary.avgPh} pH`, icon: FlaskConical, color: 'text-brand-500 bg-brand-50 dark:bg-brand-950/20' },
    { label: 'Avg TDS', value: `${summary.avgTds} ppm`, icon: Droplets, color: 'text-teal-500 bg-teal-50 dark:bg-teal-950/20' },
    { label: 'Avg Temperature', value: `${summary.avgTemp} °C`, icon: Thermometer, color: 'text-orange-500 bg-orange-50 dark:bg-orange-950/20' },
    { label: 'Avg Turbidity', value: `${summary.avgTurbidity} NTU`, icon: Gauge, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20' },
    { label: 'Total Predictions', value: summary.totalPredictions, icon: Activity, color: 'text-violet-500 bg-violet-50 dark:bg-violet-950/20' },
    { label: 'Safe Water %', value: `${summary.safePercentage}%`, icon: ShieldCheck, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' },
    { label: 'Critical Events', value: summary.criticalEvents, icon: AlertTriangle, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20' },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.045, duration: 0.35 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{card.label}</span>
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.color}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              {isLoading ? (
                <div className="h-7 w-20 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-900" />
              ) : (
                <span className="text-2xl font-extrabold leading-tight text-slate-800 dark:text-white">
                  {card.value}
                </span>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
export default AnalyticsOverview;
