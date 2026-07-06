import React from 'react';
import { LucideIcon, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import StatusBadge from './StatusBadge';

interface SensorCardProps {
  title: string;
  value: number;
  unit: string;
  status: 'safe' | 'warning' | 'critical';
  trend?: 'up' | 'down' | 'stable';
  icon: LucideIcon;
}

export const SensorCard: React.FC<SensorCardProps> = ({
  title,
  value,
  unit,
  status,
  trend = 'stable',
  icon: Icon,
}) => {
  const borderColors = {
    safe: 'hover:border-emerald-500/30 dark:hover:border-emerald-500/20',
    warning: 'hover:border-amber-500/30 dark:hover:border-amber-500/20',
    critical: 'hover:border-rose-500/30 dark:hover:border-rose-500/20',
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-950 ${borderColors[status]}`}>
      {/* Decorative Gradient Background */}
      <div className="absolute right-0 top-0 -mr-6 -mt-6 h-24 w-24 rounded-full bg-slate-50 dark:bg-slate-900/30 blur-2xl"></div>

      <div className="flex items-center justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-brand-500 dark:bg-slate-900 dark:text-brand-400">
          <Icon className="h-6 w-6" />
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="mt-4">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</span>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white">
            {value.toFixed(2)}
          </span>
          <span className="text-sm font-semibold text-slate-550 dark:text-slate-400">{unit}</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 mt-4 border-t border-slate-100 pt-3 dark:border-slate-900 text-xs font-semibold text-slate-500 dark:text-slate-400">
        {trend === 'up' && (
          <span className="flex items-center text-accent-rose">
            <ArrowUpRight className="h-4 w-4 mr-0.5" /> +1.2%
          </span>
        )}
        {trend === 'down' && (
          <span className="flex items-center text-accent-emerald">
            <ArrowDownRight className="h-4 w-4 mr-0.5" /> -0.8%
          </span>
        )}
        <span>since last hour</span>
      </div>
    </div>
  );
};
export default SensorCard;
