import React from 'react';

interface QualityGaugeProps {
  score: number; // 0 to 100
  verdict: string; // "Excellent", "Safe", "Contaminated"
}

export const QualityGauge: React.FC<QualityGaugeProps> = ({ score, verdict }) => {
  // SVG circles calculations
  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const scoreColors = (s: number) => {
    if (s >= 80) return 'text-emerald-500 stroke-emerald-500';
    if (s >= 50) return 'text-amber-500 stroke-amber-500';
    return 'text-rose-500 stroke-rose-500';
  };

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Overall Safety Index</h4>
      
      <div className="relative flex items-center justify-center h-32 w-32">
        <svg className="transform -rotate-90 w-full h-full">
          {/* Background circle */}
          <circle
            cx="64"
            cy="64"
            r={radius}
            className="stroke-slate-100 dark:stroke-slate-850"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Foreground progress circle */}
          <circle
            cx="64"
            cy="64"
            r={radius}
            className={`transition-all duration-500 ${scoreColors(score).split(' ')[1]}`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-2xl font-black">{score}%</span>
          <span className="text-[10px] font-semibold text-slate-400 uppercase">Purity</span>
        </div>
      </div>

      <div className="mt-4 text-center">
        <p className="text-xs font-semibold text-slate-400">STATUS VERDICT</p>
        <p className={`text-base font-bold mt-0.5 ${scoreColors(score).split(' ')[0]}`}>{verdict}</p>
      </div>
    </div>
  );
};
export default QualityGauge;
