import React from 'react';
import { motion } from 'framer-motion';
import { Activity, ShieldCheck, Wrench, AlertTriangle, RefreshCw } from 'lucide-react';
import { HistoryRecord } from '../../services/historyService';

interface HistoryTimelineProps {
  records: HistoryRecord[];
}

const QUALITY_DOT: Record<string, string> = {
  Excellent: 'bg-emerald-500',
  Good: 'bg-teal-500',
  Moderate: 'bg-amber-500',
  Poor: 'bg-orange-500',
  Dangerous: 'bg-rose-500',
};

export const HistoryTimeline: React.FC<HistoryTimelineProps> = ({ records }) => {
  // Show most recent 15 for readability
  const slice = [...records].reverse().slice(0, 15);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-900 pb-4 mb-5">
        <Activity className="h-4 w-4 text-brand-500" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Timeline View</h4>
        <span className="ml-auto text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-50 dark:bg-slate-900 text-slate-400">Latest {slice.length}</span>
      </div>

      {slice.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-400 font-semibold">Collecting readings…</p>
      )}

      <div className="relative space-y-0">
        {/* Vertical line */}
        <div className="absolute left-[16px] top-2 bottom-2 w-px bg-slate-100 dark:bg-slate-900" />

        {slice.map((r, idx) => {
          const hasAlert = r.status !== 'Safe' && r.status !== 'Unknown';
          return (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="flex gap-4 pb-5 last:pb-0"
            >
              {/* Dot */}
              <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full z-10 ${QUALITY_DOT[r.waterQuality] ?? 'bg-slate-400'} text-white`}>
                <Activity className="h-3.5 w-3.5" />
              </div>

              {/* Content */}
              <div className="flex-1 pt-1 min-w-0">
                {/* Step 1: Reading */}
                <div className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-2 flex-wrap">
                  <span>pH {r.ph.toFixed(2)} · TDS {r.tds.toFixed(0)} · {r.temperature.toFixed(1)}°C · {r.turbidity.toFixed(2)} NTU</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-500">WQI {r.wqi ?? 'N/A'}</span>
                </div>

                {/* Step 2: Prediction */}
                <div className="flex items-center gap-1.5 mt-1 text-[10px] font-semibold text-slate-400">
                  <ShieldCheck className="h-3 w-3" />
                  <span>Prediction: <strong className="text-slate-600 dark:text-slate-300">{r.waterQuality}</strong> · {r.confidence === null ? 'N/A' : `${(r.confidence * 100).toFixed(0)}%`} conf</span>
                </div>

                {/* Step 3: Alert (conditional) */}
                {hasAlert && (
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] font-semibold text-amber-500">
                    <AlertTriangle className="h-3 w-3 flex-shrink-0" />
                    <span>Threshold breach detected — {r.status} status</span>
                  </div>
                )}

                {/* Step 4: Recommendation */}
                {r.recommendations.length > 0 && (
                  <div className="flex items-start gap-1.5 mt-1 text-[10px] font-semibold text-slate-400">
                    <Wrench className="h-3 w-3 flex-shrink-0 mt-0.5" />
                    <span className="truncate">{r.recommendations[0]}</span>
                  </div>
                )}

                {/* Step 5: Recovery (if safe after a warning) */}
                {idx > 0 && slice[idx - 1].status !== 'Safe' && r.status === 'Safe' && (
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] font-bold text-emerald-500">
                    <RefreshCw className="h-3 w-3" />
                    <span>Parameters recovered to safe levels</span>
                  </div>
                )}

                <p className="text-[9px] font-semibold text-slate-400 mt-1">
                  {new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
export default HistoryTimeline;
