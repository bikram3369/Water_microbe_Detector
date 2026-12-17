import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Database, Layers, Target, BarChart3, TreeDeciduous } from 'lucide-react';

const specs = [
  { label: 'Algorithm', value: 'Random Forest Classifier', icon: TreeDeciduous },
  { label: 'Synthetic Training Samples', value: '50,000', icon: Database },
  { label: 'Features', value: '4 (pH, TDS, Temp, Turbidity)', icon: Layers },
  { label: 'Output Classes', value: '5 (Excellent → Dangerous)', icon: Target },
  { label: 'Synthetic Holdout Accuracy', value: '100%', icon: BarChart3 },
  { label: 'Serialization', value: 'Joblib (.joblib)', icon: Cpu },
];

export const ModelInfoCard: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-4 border-b border-slate-100 dark:border-slate-900">
        Model Specifications
      </h4>

      <div className="mt-4 space-y-3.5 text-xs">
        {specs.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex items-center justify-between border-b border-slate-50 dark:border-slate-900 pb-2.5 last:border-0 last:pb-0">
              <span className="font-semibold text-slate-400 flex items-center gap-2">
                <Icon className="h-3.5 w-3.5" /> {item.label}
              </span>
              <span className="font-bold text-slate-800 dark:text-white">{item.value}</span>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-[10px] text-slate-400 font-semibold leading-relaxed">
        The Random Forest Classifier was trained on generated synthetic records, with 10,000 samples in each class.
        The reported holdout result is synthetic-only; real-world performance has not been validated.
      </p>
    </motion.div>
  );
};
export default ModelInfoCard;
