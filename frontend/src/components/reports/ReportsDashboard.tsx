import React from 'react';
import { motion } from 'framer-motion';
import { FileText, ShieldCheck, AlertTriangle, ShieldAlert, Award } from 'lucide-react';
import { WaterQualityReport } from '../../types/report';

interface ReportsDashboardProps {
  reports: WaterQualityReport[];
}

export const ReportsDashboard: React.FC<ReportsDashboardProps> = ({ reports }) => {
  const total = reports.length;
  const safe = reports.filter(r => r.prediction.status === 'Safe').length;
  const critical = reports.filter(r => r.prediction.water_quality === 'Dangerous').length;
  const warning = total - safe - critical > 0 ? total - safe - critical : 0;
  
  const avgWqiSum = reports.reduce((acc, curr) => acc + curr.summary.avgWqi, 0);
  const avgWqi = total > 0 ? Math.round(avgWqiSum / total) : 0;

  const cardData = [
    { title: 'Total Reports', value: total, icon: FileText, color: 'text-brand-500 bg-brand-50 dark:bg-brand-950/20' },
    { title: 'Safe Reports', value: safe, icon: ShieldCheck, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20' },
    { title: 'Warning Reports', value: warning, icon: AlertTriangle, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20' },
    { title: 'Critical Reports', value: critical, icon: ShieldAlert, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20' },
    { title: 'Average WQI', value: total > 0 ? `${avgWqi}/100` : 'N/A', icon: Award, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/20' },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cardData.map((card, idx) => {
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
                {card.value}
              </h3>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
export default ReportsDashboard;
