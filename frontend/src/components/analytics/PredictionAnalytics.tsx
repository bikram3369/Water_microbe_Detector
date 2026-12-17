import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS, ArcElement, CategoryScale, LinearScale,
  BarElement, Tooltip, Legend
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { PredictionDistribution } from '../../services/analyticsService';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

interface PredictionAnalyticsProps {
  distribution: PredictionDistribution;
}

const LABELS = ['Excellent', 'Good', 'Moderate', 'Poor', 'Dangerous'];
const COLORS = [
  'rgba(16,185,129,0.85)',
  'rgba(20,184,166,0.85)',
  'rgba(251,191,36,0.85)',
  'rgba(249,115,22,0.85)',
  'rgba(239,68,68,0.85)',
];
const BORDERS = [
  'rgba(16,185,129,1)',
  'rgba(20,184,166,1)',
  'rgba(251,191,36,1)',
  'rgba(249,115,22,1)',
  'rgba(239,68,68,1)',
];

export const PredictionAnalytics: React.FC<PredictionAnalyticsProps> = ({ distribution }) => {
  const [view, setView] = useState<'doughnut' | 'bar'>('doughnut');
  const values = LABELS.map(l => distribution[l as keyof PredictionDistribution]);
  const total = values.reduce((s, v) => s + v, 0) || 1;

  const doughnutData = {
    labels: LABELS,
    datasets: [{
      data: values,
      backgroundColor: COLORS,
      borderColor: BORDERS,
      borderWidth: 2,
    }],
  };

  const barData = {
    labels: LABELS,
    datasets: [{
      label: 'Count',
      data: values,
      backgroundColor: COLORS,
      borderColor: BORDERS,
      borderRadius: 8,
      borderWidth: 1,
    }],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '62%',
    plugins: {
      legend: {
        position: 'right' as const,
        labels: { color: '#94a3b8', font: { size: 11 }, boxWidth: 12, padding: 12 },
      },
    },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 10 } } },
      y: { grid: { color: 'rgba(148,163,184,0.08)' }, ticks: { color: '#94a3b8', font: { size: 10 } } },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-5">
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Prediction Distribution</h4>
        <div className="flex gap-1">
          {(['doughnut', 'bar'] as const).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1 text-[10px] font-bold rounded-lg capitalize uppercase tracking-wider transition-colors ${
                view === v
                  ? 'bg-brand-500 text-white'
                  : 'bg-slate-50 dark:bg-slate-900 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >{v}</button>
          ))}
        </div>
      </div>

      <div className="h-60 w-full">
        {view === 'doughnut'
          ? <Doughnut data={doughnutData} options={doughnutOptions} />
          : <Bar data={barData} options={barOptions} />
        }
      </div>

      {/* Mini summary strips */}
      <div className="grid grid-cols-5 gap-1 mt-5">
        {LABELS.map((label, i) => (
          <div key={label} className="text-center">
            <div className="text-base font-extrabold text-slate-800 dark:text-white">{values[i]}</div>
            <div className="text-[9px] font-bold text-slate-400 truncate">{label}</div>
            <div className="text-[9px] font-semibold text-slate-300 dark:text-slate-600">
              {Math.round((values[i] / total) * 100)}%
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};
export default PredictionAnalytics;
