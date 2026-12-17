import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Clock, Zap, ShieldCheck } from 'lucide-react';
import { EnvironmentalEventRecord } from '../../services/analyticsService';
import { TelemetryAlert } from '../../types/alert';
import { PredictionResult } from '../../types/prediction';

interface WaterQualityTimelineProps {
  events: EnvironmentalEventRecord[];
  alerts: TelemetryAlert[];
  prediction: PredictionResult | null;
}

export const WaterQualityTimeline: React.FC<WaterQualityTimelineProps> = ({ events, alerts, prediction }) => {
  // Merge events + alerts into a unified timeline, sorted newest first
  type TimelineItem =
    | { kind: 'event'; data: EnvironmentalEventRecord }
    | { kind: 'alert'; data: TelemetryAlert }
    | { kind: 'prediction'; data: PredictionResult };

  const items: TimelineItem[] = [
    ...events.map(e => ({ kind: 'event' as const, data: e, ts: new Date(e.startTime).getTime() })),
    ...alerts.map(a => ({ kind: 'alert' as const, data: a, ts: new Date(a.timestamp).getTime() })),
    ...(prediction ? [{ kind: 'prediction' as const, data: prediction, ts: new Date(prediction.timestamp).getTime() }] : []),
  ].sort((a, b) => b.ts - a.ts);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-900 pb-4 mb-5">
        <Activity className="h-4 w-4 text-brand-500" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Water Quality Timeline</h4>
      </div>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[18px] top-2 bottom-2 w-px bg-slate-100 dark:bg-slate-900" />

        <div className="space-y-4">
          {items.slice(0, 10).map((item, idx) => {
            if (item.kind === 'event') {
              const evt = item.data as EnvironmentalEventRecord;
              return (
                <motion.div
                  key={`evt-${evt.id}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="flex gap-4 items-start pl-1"
                >
                  <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full ${evt.color} text-white z-10`}>
                    <Zap className="h-4 w-4" />
                  </div>
                  <div className="pt-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800 dark:text-white leading-tight">{evt.name}</p>
                    <p className="text-[10px] font-semibold text-slate-400 flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3" /> {new Date(evt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {evt.duration}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">{evt.description}</p>
                    <span className={`inline-block mt-1 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      evt.impact === 'High' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' :
                      evt.impact === 'Medium' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20' :
                      'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20'
                    }`}>{evt.impact} Impact</span>
                  </div>
                </motion.div>
              );
            }

            if (item.kind === 'alert') {
              const al = item.data as TelemetryAlert;
              return (
                <motion.div
                  key={`al-${al.id}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="flex gap-4 items-start pl-1"
                >
                  <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full z-10 ${
                    al.severity === 'critical' ? 'bg-rose-500' : al.severity === 'warning' ? 'bg-amber-500' : 'bg-brand-500'
                  } text-white`}>
                    <Activity className="h-4 w-4" />
                  </div>
                  <div className="pt-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800 dark:text-white leading-tight truncate">{al.message}</p>
                    <p className="text-[10px] font-semibold text-slate-400 mt-0.5 flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {new Date(al.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <span className={`inline-block mt-1 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      al.severity === 'critical' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20'
                    }`}>Alert · {al.severity}</span>
                  </div>
                </motion.div>
              );
            }

            if (item.kind === 'prediction') {
              const pred = item.data as PredictionResult;
              return (
                <motion.div
                  key="pred-latest"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="flex gap-4 items-start pl-1"
                >
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-indigo-500 text-white z-10">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="pt-1">
                    <p className="text-xs font-bold text-slate-800 dark:text-white">
                      Model classified: <span className="text-indigo-500">{pred.water_quality}</span>
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Confidence {(pred.confidence * 100).toFixed(1)}% · WQI {pred.water_quality_index}</p>
                    <span className={`inline-block mt-1 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      pred.status === 'Safe'
                        ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20'
                        : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
                    }`}>{pred.status}</span>
                  </div>
                </motion.div>
              );
            }

            return null;
          })}

          {items.length === 0 && (
            <p className="text-sm text-slate-400 font-semibold text-center py-6">No events yet — collecting telemetry…</p>
          )}
        </div>
      </div>
    </motion.div>
  );
};
export default WaterQualityTimeline;
