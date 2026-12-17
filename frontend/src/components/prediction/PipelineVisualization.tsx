import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, User, Server, Brain, Gauge, Wrench, ShieldAlert, FileOutput } from 'lucide-react';

const steps = [
  { label: 'User Input', icon: User, description: 'pH, TDS, Temperature, Turbidity' },
  { label: 'FastAPI Gateway', icon: Server, description: 'Request validation & routing' },
  { label: 'Random Forest', icon: Brain, description: 'Multi-class classification' },
  { label: 'Prediction Engine', icon: Brain, description: 'Confidence scoring' },
  { label: 'WQI Calculator', icon: Gauge, description: 'Weighted index (0–100)' },
  { label: 'Recommendations', icon: Wrench, description: 'Treatment action rules' },
  { label: 'Health Risks', icon: ShieldAlert, description: 'Clinical exposure hazards' },
  { label: 'Output', icon: FileOutput, description: 'Structured JSON response' },
];

export const PipelineVisualization: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-4 border-b border-slate-100 dark:border-slate-900">
        Prediction Pipeline
      </h4>

      <div className="mt-5 flex flex-col items-center">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <React.Fragment key={step.label}>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="flex items-center gap-3 w-full max-w-[280px]"
              >
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-950/20">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-white">{step.label}</p>
                  <p className="text-[10px] text-slate-400 font-semibold">{step.description}</p>
                </div>
              </motion.div>

              {idx < steps.length - 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.08 + 0.04 }}
                  className="my-1.5 text-slate-300 dark:text-slate-700"
                >
                  <ArrowDown className="h-4 w-4" />
                </motion.div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </motion.div>
  );
};
export default PipelineVisualization;
