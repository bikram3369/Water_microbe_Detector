import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Clock, Cpu } from 'lucide-react';
import { PredictionResult } from '../../types/prediction';

interface PredictionCardProps {
  prediction: PredictionResult;
}

export const PredictionCard: React.FC<PredictionCardProps> = ({ prediction }) => {
  const isSafe = prediction.status === 'Safe';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 transition-all duration-300"
    >
      <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-900 pb-4 mb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-950/20">
          <Brain className="h-5 w-5" />
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI DIAGNOSIS</span>
          <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
            Classifier Inference
          </h4>
        </div>
      </div>

      <div className="space-y-4 text-xs">
        <div className="flex items-center justify-between border-b border-slate-50 pb-2 dark:border-slate-900">
          <span className="font-semibold text-slate-400">Class Verdict</span>
          <span className={`font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider ${
            prediction.water_quality === 'Excellent' || prediction.water_quality === 'Good'
              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400'
              : prediction.water_quality === 'Moderate'
              ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400'
              : 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400'
          }`}>
            {prediction.water_quality}
          </span>
        </div>

        <div className="flex items-center justify-between border-b border-slate-50 pb-2 dark:border-slate-900">
          <span className="font-semibold text-slate-400">Model Confidence</span>
          <span className="font-bold text-slate-800 dark:text-white">
            {(prediction.confidence * 100).toFixed(1)}%
          </span>
        </div>

        <div className="flex items-center justify-between border-b border-slate-50 pb-2 dark:border-slate-900">
          <span className="font-semibold text-slate-400">Status Output</span>
          <span className={`font-bold inline-flex items-center gap-1 ${
            isSafe ? 'text-emerald-500' : 'text-rose-500'
          }`}>
            <span className={`h-1.5 w-1.5 rounded-full ${isSafe ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            {prediction.status}
          </span>
        </div>

        <div className="flex items-center justify-between border-b border-slate-50 pb-2 dark:border-slate-900">
          <span className="font-semibold text-slate-400">Inference Core</span>
          <span className="font-bold text-slate-800 dark:text-white flex items-center gap-1">
            <Cpu className="h-3.5 w-3.5 text-slate-450" /> {prediction.modelVersion}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-400">Prediction Time</span>
          <span className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" /> 
            {new Date(prediction.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
export default PredictionCard;
