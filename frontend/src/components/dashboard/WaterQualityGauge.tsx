import React from 'react';
import { motion } from 'framer-motion';
import QualityGauge from '../QualityGauge';

interface WaterQualityGaugeProps {
  score: number;
  verdict: string;
}

export const WaterQualityGauge: React.FC<WaterQualityGaugeProps> = ({ score, verdict }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 text-center"
    >
      <div className="w-full flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-900/60 mb-5">
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Water Purity Index</h4>
        <span className="text-[10px] font-bold text-slate-400">WQI SCALE</span>
      </div>

      <QualityGauge score={score} verdict={verdict} />

      <div className="mt-4 text-xs text-slate-400 font-semibold max-w-[240px]">
        {score >= 90 ? 'Pristine drinking water. No advanced purification treatments needed.' :
         score >= 75 ? 'Safe drinking water. Standard active filtration recommended.' :
         score >= 60 ? 'Acceptable limit. Basic boiling or carbon filtration advised.' :
         score >= 40 ? 'Marginal quality. Needs Reverse Osmosis (RO) processing before drinking.' :
         'Highly contaminated water. Hazardous. Consume only after boiling and chemical filtration.'}
      </div>
    </motion.div>
  );
};
export default WaterQualityGauge;
