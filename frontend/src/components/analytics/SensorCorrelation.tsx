import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS, LinearScale, PointElement, Tooltip, Legend
} from 'chart.js';
import { Scatter } from 'react-chartjs-2';
import { SensorReading } from '../../types/sensor';
import { analyticsService, SensorParameter } from '../../services/analyticsService';

ChartJS.register(LinearScale, PointElement, Tooltip, Legend);

type ParamKey = SensorParameter;

interface SensorCorrelationProps {
  history: SensorReading[];
}

const PARAMS: { key: ParamKey; label: string; unit: string }[] = [
  { key: 'ph', label: 'pH', unit: 'pH' },
  { key: 'tds', label: 'TDS', unit: 'ppm' },
  { key: 'temperature', label: 'Temp', unit: '°C' },
  { key: 'turbidity', label: 'Turbidity', unit: 'NTU' },
];



export const SensorCorrelation: React.FC<SensorCorrelationProps> = ({ history }) => {
  const [xParam, setXParam] = useState<ParamKey>('ph');
  const [yParam, setYParam] = useState<ParamKey>('tds');

  const points = analyticsService.buildCorrelationData(history, xParam, yParam);
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  const r = analyticsService.pearsonCorrelation(xs, ys);

  const xLabel = PARAMS.find(p => p.key === xParam)?.label ?? xParam;
  const yLabel = PARAMS.find(p => p.key === yParam)?.label ?? yParam;

  const chartData = {
    datasets: [{
      label: `${xLabel} vs ${yLabel}`,
      data: points,
      backgroundColor: 'rgba(99,102,241,0.5)',
      borderColor: 'rgba(99,102,241,0.9)',
      pointRadius: 4,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15,23,42,0.9)',
        titleColor: '#94a3b8',
        bodyColor: '#f8fafc',
        padding: 10,
        cornerRadius: 10,
        callbacks: {
          label: (ctx: any) => `${xLabel}: ${ctx.parsed.x} | ${yLabel}: ${ctx.parsed.y}`,
        },
      },
    },
    scales: {
      x: {
        title: { display: true, text: xLabel, color: '#94a3b8', font: { size: 10 } },
        grid: { color: 'rgba(148,163,184,0.08)' },
        ticks: { color: '#94a3b8', font: { size: 10 } },
      },
      y: {
        title: { display: true, text: yLabel, color: '#94a3b8', font: { size: 10 } },
        grid: { color: 'rgba(148,163,184,0.08)' },
        ticks: { color: '#94a3b8', font: { size: 10 } },
      },
    },
  };

  const correlationStrength = Math.abs(r);
  const direction = r > 0 ? 'positive' : r < 0 ? 'negative' : 'none';
  const strength = correlationStrength >= 0.7 ? 'Strong' : correlationStrength >= 0.4 ? 'Moderate' : 'Weak';
  const strengthColor = correlationStrength >= 0.7 ? 'text-rose-500' : correlationStrength >= 0.4 ? 'text-amber-500' : 'text-emerald-500';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-5">
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Sensor Correlation</h4>
      </div>

      {/* Param pickers */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="flex flex-col gap-1 text-xs font-semibold text-slate-400">
          <span className="text-[9px] uppercase tracking-wider">X Axis</span>
          <div className="flex gap-1">
            {PARAMS.map(p => (
              <button
                key={p.key}
                onClick={() => { if (p.key !== yParam) setXParam(p.key); }}
                disabled={p.key === yParam}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
                  xParam === p.key
                    ? 'bg-indigo-500 text-white'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >{p.label}</button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1 text-xs font-semibold text-slate-400">
          <span className="text-[9px] uppercase tracking-wider">Y Axis</span>
          <div className="flex gap-1">
            {PARAMS.map(p => (
              <button
                key={p.key}
                onClick={() => { if (p.key !== xParam) setYParam(p.key); }}
                disabled={p.key === xParam}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
                  yParam === p.key
                    ? 'bg-teal-500 text-white'
                    : 'bg-slate-50 dark:bg-slate-900 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >{p.label}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Scatter chart */}
      <div className="h-56 w-full">
        {history.length > 1
          ? <Scatter data={chartData} options={options} />
          : <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-400">Collecting data points…</div>
        }
      </div>

      {/* Correlation summary */}
      <div className="mt-4 flex items-center justify-between bg-slate-50 dark:bg-slate-900 rounded-xl p-3">
        <div className="text-xs">
          <span className="text-slate-400 font-semibold">Pearson r = </span>
          <span className={`font-extrabold ${strengthColor}`}>{r}</span>
        </div>
        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
          direction === 'positive' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20' :
          direction === 'negative' ? 'bg-teal-50 text-teal-600 dark:bg-teal-950/20' :
          'bg-slate-100 text-slate-500 dark:bg-slate-900'
        }`}>{strength} {direction} correlation</span>
      </div>
    </motion.div>
  );
};
export default SensorCorrelation;
