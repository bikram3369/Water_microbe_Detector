import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Clock, ShieldCheck, ShieldAlert } from 'lucide-react';
import { PredictionResult } from '../../types/prediction';
import QualityGauge from '../QualityGauge';

interface PredictionResultCardProps {
  prediction: PredictionResult;
}

export const PredictionResultCard: React.FC<PredictionResultCardProps> = ({ prediction }) => {
  const isSafe = prediction.status === 'Safe';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 100 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-900 mb-5">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
          isSafe ? 'bg-emerald-50 text-emerald-500 dark:bg-emerald-950/20' : 'bg-rose-50 text-rose-500 dark:bg-rose-950/20'
        }`}>
          {isSafe ? <ShieldCheck className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">CLASSIFICATION OUTPUT</span>
          <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
            {prediction.water_quality} Water — {prediction.status}
          </h4>
        </div>
      </div>

      {/* Gauge */}
      <div className="flex justify-center mb-5">
        <QualityGauge score={prediction.water_quality_index} verdict={prediction.water_quality} />
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-2 gap-3 text-xs mb-5">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Confidence</span>
          <span className="text-lg font-extrabold text-slate-800 dark:text-white">{(prediction.confidence * 100).toFixed(1)}%</span>
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">WQI Score</span>
          <span className="text-lg font-extrabold text-slate-800 dark:text-white">{prediction.water_quality_index}/100</span>
        </div>
      </div>

      {/* Meta */}
      <div className="space-y-2.5 text-xs border-t border-slate-100 dark:border-slate-900 pt-4">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-400 flex items-center gap-1.5">
            <Brain className="h-3.5 w-3.5" /> Model
          </span>
          <span className="font-bold text-slate-800 dark:text-white">{prediction.modelVersion}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-400 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> Prediction Time
          </span>
          <span className="font-bold text-slate-800 dark:text-white">
            {new Date(prediction.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
export default PredictionResultCard;
