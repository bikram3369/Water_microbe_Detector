import React from 'react';
import { motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import { InsightItem } from '../../services/analyticsService';

interface InsightsPanelProps {
  insights: InsightItem[];
}

const TYPE_CONFIG = {
  positive: { bg: 'bg-emerald-50 dark:bg-emerald-950/20', border: 'border-emerald-100 dark:border-emerald-900/30', text: 'text-emerald-800 dark:text-emerald-300' },
  warning: { bg: 'bg-amber-50 dark:bg-amber-950/20', border: 'border-amber-100 dark:border-amber-900/30', text: 'text-amber-800 dark:text-amber-300' },
  info: { bg: 'bg-brand-50 dark:bg-brand-950/20', border: 'border-brand-100 dark:border-brand-900/30', text: 'text-brand-800 dark:text-brand-300' },
  critical: { bg: 'bg-rose-50 dark:bg-rose-950/20', border: 'border-rose-100 dark:border-rose-900/30', text: 'text-rose-800 dark:text-rose-300' },
};

export const InsightsPanel: React.FC<InsightsPanelProps> = ({ insights }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
  >
    <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-900 pb-4 mb-5">
      <Lightbulb className="h-4 w-4 text-amber-400" />
      <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Automated Insights</h4>
      <span className="ml-auto text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-50 dark:bg-slate-900 text-slate-400 uppercase tracking-wider">Rule-based</span>
    </div>

    <div className="space-y-3">
      {insights.map((ins, idx) => {
        const cfg = TYPE_CONFIG[ins.type];
        return (
          <motion.div
            key={ins.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.06 }}
            className={`flex items-start gap-3 rounded-xl border p-3.5 ${cfg.bg} ${cfg.border}`}
          >
            <span className="text-base flex-shrink-0 leading-none mt-0.5">{ins.icon}</span>
            <p className={`text-xs font-semibold leading-relaxed ${cfg.text}`}>{ins.text}</p>
          </motion.div>
        );
      })}

      {insights.length === 0 && (
        <p className="text-sm font-semibold text-slate-400 text-center py-4">Collecting data to generate insights…</p>
      )}
    </div>
  </motion.div>
);
export default InsightsPanel;
