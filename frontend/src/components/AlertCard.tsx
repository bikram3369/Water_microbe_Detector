import React from 'react';
import { AlertTriangle, Info, BellRing } from 'lucide-react';
import StatusBadge from './StatusBadge';

interface AlertCardProps {
  message: string;
  severity: 'critical' | 'warning' | 'info';
  timestamp: string;
  parameter?: string;
  value?: number;
  limit?: string;
  isResolved?: boolean;
}

export const AlertCard: React.FC<AlertCardProps> = ({
  message,
  severity,
  timestamp,
  parameter,
  value,
  limit,
  isResolved = false,
}) => {
  const iconConfig = {
    critical: { icon: BellRing, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20' },
    warning: { icon: AlertTriangle, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20' },
    info: { icon: Info, color: 'text-brand-500 bg-brand-50 dark:bg-brand-950/20' },
  };

  const currentIcon = iconConfig[severity] || iconConfig.info;
  const Icon = currentIcon.icon;

  return (
    <div className={`flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 transition-all ${
      isResolved ? 'opacity-65' : ''
    }`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${currentIcon.color}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h5 className="text-sm font-bold leading-tight">{message}</h5>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{timestamp}</span>
          </div>
        </div>
        <StatusBadge status={isResolved ? 'resolved' : severity} />
      </div>

      {parameter && value !== undefined && limit && (
        <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs dark:bg-slate-900">
          <div>
            <p className="font-semibold text-slate-400">Parameter</p>
            <p className="mt-0.5 font-bold uppercase text-slate-700 dark:text-slate-350">{parameter}</p>
          </div>
          <div>
            <p className="font-semibold text-slate-400">Value</p>
            <p className="mt-0.5 font-bold text-slate-800 dark:text-white">{value}</p>
          </div>
          <div>
            <p className="font-semibold text-slate-400">Safe Limit</p>
            <p className="mt-0.5 font-bold text-slate-850 dark:text-slate-300">{limit}</p>
          </div>
        </div>
      )}
    </div>
  );
};
export default AlertCard;
