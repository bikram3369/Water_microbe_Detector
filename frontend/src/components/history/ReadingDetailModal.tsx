import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Droplets, Thermometer, Gauge, FlaskConical,
  ShieldCheck, ShieldAlert, Wrench, Bot, Activity
} from 'lucide-react';
import { HistoryRecord } from '../../services/historyService';

interface ReadingDetailModalProps {
  record: HistoryRecord | null;
  onClose: () => void;
}

const QUALITY_COLOR: Record<string, string> = {
  Excellent: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20',
  Good: 'text-teal-600 bg-teal-50 dark:bg-teal-950/20',
  Moderate: 'text-amber-600 bg-amber-50 dark:bg-amber-950/20',
  Poor: 'text-orange-600 bg-orange-50 dark:bg-orange-950/20',
  Dangerous: 'text-rose-600 bg-rose-50 dark:bg-rose-950/20',
};

export const ReadingDetailModal: React.FC<ReadingDetailModalProps> = ({ record, onClose }) => {
  if (!record) return null;

  const isSafe = record.status === 'Safe';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ type: 'spring', damping: 25, stiffness: 250 }}
          className="relative w-full max-w-2xl bg-white dark:bg-slate-950 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-900">
            <div>
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-brand-500" />
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Reading Details</h3>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                {new Date(record.timestamp).toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${QUALITY_COLOR[record.waterQuality] ?? ''}`}>
                {record.waterQuality}
              </span>
              <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Parameter Grid */}
            <div>
              <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-3">Sensor Readings</h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { icon: FlaskConical, label: 'pH Level', value: record.ph.toFixed(2), unit: 'pH', color: 'text-brand-500 bg-brand-50 dark:bg-brand-950/20' },
                  { icon: Droplets, label: 'TDS', value: record.tds.toFixed(0), unit: 'ppm', color: 'text-teal-500 bg-teal-50 dark:bg-teal-950/20' },
                  { icon: Thermometer, label: 'Temperature', value: record.temperature.toFixed(1), unit: '°C', color: 'text-orange-500 bg-orange-50 dark:bg-orange-950/20' },
                  { icon: Gauge, label: 'Turbidity', value: record.turbidity.toFixed(2), unit: 'NTU', color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20' },
                ].map(p => {
                  const PIcon = p.icon;
                  return (
                    <div key={p.label} className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3 text-center">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg mx-auto mb-2 ${p.color}`}>
                        <PIcon className="h-4 w-4" />
                      </div>
                      <p className="text-[9px] font-bold text-slate-400 uppercase">{p.label}</p>
                      <p className="text-base font-extrabold text-slate-800 dark:text-white mt-0.5">
                        {p.value}<span className="text-[10px] font-semibold text-slate-400 ml-0.5">{p.unit}</span>
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AI Assessment */}
            <div>
              <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-3">AI Prediction</h4>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3 text-center">
                  <p className="text-[9px] font-bold text-slate-400 uppercase">WQI Score</p>
                  <p className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{record.wqi ?? 'N/A'}<span className="text-xs font-semibold text-slate-400">/100</span></p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3 text-center">
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Classification</p>
                  <p className="text-sm font-extrabold text-slate-800 dark:text-white mt-1">{record.waterQuality}</p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3 text-center">
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Confidence</p>
                  <p className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{record.confidence === null ? 'N/A' : (record.confidence * 100).toFixed(1)}<span className="text-xs font-semibold text-slate-400">%</span></p>
                </div>
              </div>
            </div>

            {/* Recommendations & Risks */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Wrench className="h-3.5 w-3.5 text-emerald-500" />
                  <h5 className="text-[9px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Recommendations</h5>
                </div>
                <ul className="space-y-1.5">
                  {record.recommendations.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      <span className="text-emerald-500 flex-shrink-0">✓</span>{r}
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`rounded-xl p-4 ${isSafe ? 'bg-slate-50 dark:bg-slate-900' : 'bg-rose-50/40 dark:bg-rose-950/10 border border-rose-100 dark:border-rose-900/30'}`}>
                <div className="flex items-center gap-2 mb-2">
                  {isSafe
                    ? <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    : <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />
                  }
                  <h5 className="text-[9px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Health Risks</h5>
                </div>
                {record.healthRisks.length > 0 ? (
                  <ul className="space-y-1.5">
                    {record.healthRisks.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        <span className="text-rose-500 flex-shrink-0">⚠</span>{r}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[10px] font-semibold text-emerald-600">No significant health risks identified.</p>
                )}
              </div>
            </div>

            {/* Device info / Replay-ready footer */}
            <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 border-t border-slate-100 dark:border-slate-900 pt-4">
              <div className="flex items-center gap-1.5">
                <Bot className="h-3.5 w-3.5" />
                <span>Device: {record.sensorId}</span>
              </div>
              <span className="font-mono text-slate-300 dark:text-slate-700">idx #{record.replayIndex}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
export default ReadingDetailModal;
