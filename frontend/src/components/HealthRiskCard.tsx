import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

interface Hazard {
  name: string;
  level: 'negligible' | 'moderate' | 'high';
  implication: string;
}

interface HealthRiskCardProps {
  hazards: Hazard[];
  overallRiskLevel: 'low' | 'moderate' | 'severe';
}

export const HealthRiskCard: React.FC<HealthRiskCardProps> = ({
  hazards,
  overallRiskLevel,
}) => {
  const bgStyles = {
    low: 'border-emerald-200 bg-emerald-50/10 dark:border-emerald-950/30',
    moderate: 'border-amber-200 bg-amber-50/10 dark:border-amber-950/30',
    severe: 'border-rose-200 bg-rose-50/10 dark:border-rose-950/30',
  };

  const riskColors = {
    low: 'text-emerald-500',
    moderate: 'text-amber-500',
    severe: 'text-rose-500',
  };

  return (
    <div className={`rounded-2xl border p-6 shadow-sm dark:bg-slate-950 ${bgStyles[overallRiskLevel]}`}>
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-900 ${
          overallRiskLevel === 'severe' ? 'text-rose-500' : 'text-slate-700'
        }`}>
          {overallRiskLevel === 'low' ? <ShieldCheck className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}
        </div>
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">HEALTH RISK PROFILE</span>
          <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
            Exposure Level: <span className={`capitalize ${riskColors[overallRiskLevel]}`}>{overallRiskLevel}</span>
          </h4>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {hazards.map((haz, idx) => (
          <div key={idx} className="flex justify-between items-start gap-4 border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-slate-900 text-xs">
            <div>
              <p className="font-bold text-slate-750 dark:text-white">{haz.name}</p>
              <p className="mt-0.5 text-slate-500 dark:text-slate-400">{haz.implication}</p>
            </div>
            <span className={`uppercase font-bold tracking-wider px-2 py-0.5 rounded-full text-[9px] ${
              haz.level === 'high' 
                ? 'bg-rose-50 text-rose-500 dark:bg-rose-950/30' 
                : haz.level === 'moderate' 
                ? 'bg-amber-50 text-amber-500 dark:bg-amber-950/30' 
                : 'bg-emerald-50 text-emerald-500 dark:bg-emerald-950/30'
            }`}>
              {haz.level}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
export default HealthRiskCard;
