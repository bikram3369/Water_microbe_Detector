import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Trash2 } from 'lucide-react';
import { PredictionResult } from '../../types/prediction';

interface HistoryEntry {
  id: string;
  ph: number;
  tds: number;
  temperature: number;
  turbidity: number;
  prediction: PredictionResult;
}

interface PredictionHistoryProps {
  entries: HistoryEntry[];
  onClear: () => void;
}

export const PredictionHistory: React.FC<PredictionHistoryProps> = ({ entries, onClear }) => {
  if (entries.length === 0) {
    return null;
  }

  const getVerdictColor = (quality: string) => {
    switch (quality) {
      case 'Excellent': return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20';
      case 'Good': return 'text-teal-500 bg-teal-50 dark:bg-teal-950/20';
      case 'Moderate': return 'text-amber-500 bg-amber-50 dark:bg-amber-950/20';
      case 'Poor': return 'text-orange-500 bg-orange-50 dark:bg-orange-950/20';
      case 'Dangerous': return 'text-rose-500 bg-rose-50 dark:bg-rose-950/20';
      default: return 'text-slate-500 bg-slate-50 dark:bg-slate-900';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-900">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-slate-400" />
          <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Session History ({entries.length})
          </h4>
        </div>
        <button
          onClick={onClear}
          className="flex items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-rose-500 transition-colors uppercase tracking-wider"
        >
          <Trash2 className="h-3 w-3" /> Clear
        </button>
      </div>

      <div className="mt-4 max-h-[300px] overflow-y-auto pr-1 space-y-3">
        <AnimatePresence>
          {entries.map((entry, idx) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-900 p-3 text-xs"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${getVerdictColor(entry.prediction.water_quality)}`}>
                    {entry.prediction.water_quality}
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold">
                    WQI {entry.prediction.water_quality_index}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-semibold truncate">
                  pH {entry.ph} · TDS {entry.tds} · {entry.temperature}°C · {entry.turbidity} NTU
                </p>
              </div>
              <div className="text-right flex-shrink-0 ml-3">
                <span className="text-sm font-extrabold text-slate-800 dark:text-white">{(entry.prediction.confidence * 100).toFixed(0)}%</span>
                <p className="text-[10px] text-slate-400 font-semibold">
                  {new Date(entry.prediction.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
export default PredictionHistory;
