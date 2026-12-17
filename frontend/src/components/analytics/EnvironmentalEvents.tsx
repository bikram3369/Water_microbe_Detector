import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Clock, AlertTriangle, Cpu } from 'lucide-react';
import { EnvironmentalEventRecord } from '../../services/analyticsService';

interface EnvironmentalEventsProps {
  events: EnvironmentalEventRecord[];
}

const IMPACT_CONFIG = {
  High: { badge: 'bg-rose-50 text-rose-600 dark:bg-rose-950/20', bar: 'w-full bg-rose-400' },
  Medium: { badge: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20', bar: 'w-2/3 bg-amber-400' },
  Low: { badge: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20', bar: 'w-1/4 bg-emerald-400' },
};

export const EnvironmentalEvents: React.FC<EnvironmentalEventsProps> = ({ events }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
  >
    <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-900 pb-4 mb-5">
      <Zap className="h-4 w-4 text-amber-500" />
      <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Environmental Events</h4>
    </div>

    <div className="space-y-4">
      {events.map((evt, idx) => {
        const impact = IMPACT_CONFIG[evt.impact];
        return (
          <motion.div
            key={evt.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06 }}
            className="rounded-xl border border-slate-100 dark:border-slate-900 p-4 hover:border-slate-200 dark:hover:border-slate-800 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className={`h-3 w-3 rounded-full flex-shrink-0 ${evt.color}`} />
                <h5 className="text-xs font-extrabold text-slate-800 dark:text-white">{evt.name}</h5>
              </div>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0 ${impact.badge}`}>
                {evt.impact} Impact
              </span>
            </div>

            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 font-semibold">{evt.description}</p>

            <div className="grid grid-cols-2 gap-3 mt-3 text-[10px]">
              <div className="flex items-center gap-1.5 text-slate-400 font-semibold">
                <Clock className="h-3 w-3" />
                <span>{new Date(evt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400 font-semibold">
                <AlertTriangle className="h-3 w-3" />
                <span>{evt.duration}</span>
              </div>
            </div>

            {evt.affectedSensors.length > 0 && (
              <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                <Cpu className="h-3 w-3 text-slate-400" />
                {evt.affectedSensors.map(s => (
                  <span key={s} className="text-[9px] font-bold bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-md">
                    {s}
                  </span>
                ))}
              </div>
            )}

            {/* Impact bar */}
            <div className="mt-3 h-1 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
              <div className={`h-full rounded-full transition-all ${impact.bar}`} />
            </div>
          </motion.div>
        );
      })}
    </div>
  </motion.div>
);
export default EnvironmentalEvents;
