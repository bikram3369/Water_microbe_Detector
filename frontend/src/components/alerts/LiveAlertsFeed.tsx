import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BellRing, AlertTriangle, Info, Eye, CheckCheck, ShieldCheck, RefreshCw } from 'lucide-react';
import { AlertHistoryItem } from '../../services/alertsService';

interface LiveAlertsFeedProps {
  alerts: AlertHistoryItem[];
  onSelect: (alert: AlertHistoryItem) => void;
  onAcknowledge: (id: string) => void;
  onResolve: (id: string) => void;
  onReopen: (id: string) => void;
}

const SEVERITY_CONFIG = {
  critical: { icon: BellRing, pill: 'bg-rose-50 text-rose-600 dark:bg-rose-950/20', iconColor: 'text-rose-500 bg-rose-50 dark:bg-rose-950/20', border: 'border-rose-200 dark:border-rose-900/40' },
  warning: { icon: AlertTriangle, pill: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20', iconColor: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20', border: 'border-amber-200 dark:border-amber-900/40' },
  info: { icon: Info, pill: 'bg-brand-50 text-brand-600 dark:bg-brand-950/20', iconColor: 'text-brand-500 bg-brand-50 dark:bg-brand-950/20', border: 'border-slate-200 dark:border-slate-800' },
};

export const LiveAlertsFeed: React.FC<LiveAlertsFeedProps> = ({
  alerts, onSelect, onAcknowledge, onResolve, onReopen
}) => {
  const feed = alerts.slice(0, 10); // Show last 10 for live feed

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-5">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 animate-pulse rounded-full bg-rose-500" />
          <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Live Alerts Feed</h4>
        </div>
        <span className="text-[10px] font-bold text-slate-400 uppercase">{alerts.filter(a => a.status_state === 'active').length} active</span>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {feed.map((alert, idx) => {
            const cfg = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.info;
            const Icon = cfg.icon;
            const isResolved = alert.status_state === 'resolved';

            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ delay: idx * 0.04 }}
                className={`flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border p-3 transition-all cursor-pointer hover:shadow-sm ${cfg.border} ${isResolved ? 'opacity-55' : ''} bg-white dark:bg-slate-950`}
                onClick={() => onSelect(alert)}
              >
                {/* Icon */}
                <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ${cfg.iconColor}`}>
                  <Icon className="h-4 w-4" />
                </div>

                {/* Body */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-white truncate leading-snug">{alert.message}</p>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="text-[10px] font-semibold text-slate-400">{new Date(alert.timestamp).toLocaleString()}</span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${cfg.pill}`}>{alert.severity}</span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      alert.status_state === 'active' ? 'bg-slate-100 text-slate-500 dark:bg-slate-900' :
                      alert.status_state === 'acknowledged' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20' :
                      'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20'
                    }`}>{alert.status_state}</span>
                  </div>
                  <div className="flex gap-2 mt-1 text-[10px] text-slate-400 font-semibold">
                    <span>{alert.parameter}</span>
                    <span>·</span>
                    <span>Value: <strong className="text-slate-600 dark:text-slate-300">{alert.value}</strong></span>
                    <span>·</span>
                    <span>Limit: {alert.threshold_limit}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
                  <button
                    onClick={() => onSelect(alert)}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-700 dark:hover:text-white transition-all"
                    title="View Details"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  {alert.status_state === 'active' && (
                    <button
                      onClick={() => onAcknowledge(alert.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 hover:text-indigo-600 transition-all"
                      title="Acknowledge"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {alert.status_state !== 'resolved' && (
                    <button
                      onClick={() => onResolve(alert.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 hover:text-emerald-600 transition-all"
                      title="Resolve"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                    </button>
                  )}
                  {alert.status_state === 'resolved' && (
                    <button
                      onClick={() => onReopen(alert.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-amber-50 dark:hover:bg-amber-950/20 hover:text-amber-600 transition-all"
                      title="Reopen"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {feed.length === 0 && (
          <div className="py-10 text-center">
            <ShieldCheck className="h-10 w-10 text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-400">No active alerts — all parameters normal.</p>
          </div>
        )}
      </div>
    </div>
  );
};
export default LiveAlertsFeed;
