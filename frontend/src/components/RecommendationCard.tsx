import React from 'react';
import { Wrench, CheckCircle, ArrowRight } from 'lucide-react';

interface ActionItem {
  id: string;
  task: string;
  description: string;
}

interface RecommendationCardProps {
  category: string;
  actions: ActionItem[];
  urgency: 'high' | 'normal';
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  category,
  actions,
  urgency,
}) => {
  return (
    <div className={`rounded-2xl border bg-white p-6 shadow-sm dark:bg-slate-950 ${
      urgency === 'high' 
        ? 'border-rose-200 dark:border-rose-900/40 bg-gradient-to-br from-white to-rose-50/10 dark:from-slate-950 dark:to-rose-950/5' 
        : 'border-slate-200 dark:border-slate-800'
    }`}>
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${
          urgency === 'high' 
            ? 'bg-rose-50 text-rose-500 dark:bg-rose-950/40' 
            : 'bg-slate-50 text-brand-500 dark:bg-slate-900'
        }`}>
          <Wrench className="h-5 w-5" />
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">TREATMENT RECOMMENDATION</span>
          <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">{category}</h4>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {actions.map((action) => (
          <div key={action.id} className="flex items-start gap-3 text-xs leading-normal">
            <CheckCircle className="h-4 w-4 mt-0.5 text-emerald-500 flex-shrink-0" />
            <div>
              <p className="font-bold text-slate-750 dark:text-white">{action.task}</p>
              <p className="mt-0.5 text-slate-500 dark:text-slate-400">{action.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-end">
        <button className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-500 hover:text-brand-650 hover:underline">
          View Detailed Guide <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
export default RecommendationCard;
