import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { SensorReading } from '../../types/sensor';
import { analyticsService, SensorParameter, TimeRange } from '../../services/analyticsService';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface TrendAnalysisProps {
  history: SensorReading[];
}

type ParamKey = SensorParameter;

const PARAMS: { key: ParamKey; label: string; color: string; bg: string; unit: string }[] = [
  { key: 'ph', label: 'pH Level', color: 'rgba(99,102,241,1)', bg: 'rgba(99,102,241,0.08)', unit: 'pH' },
  { key: 'tds', label: 'TDS', color: 'rgba(20,184,166,1)', bg: 'rgba(20,184,166,0.08)', unit: 'ppm' },
  { key: 'temperature', label: 'Temperature', color: 'rgba(249,115,22,1)', bg: 'rgba(249,115,22,0.08)', unit: '°C' },
  { key: 'turbidity', label: 'Turbidity', color: 'rgba(251,191,36,1)', bg: 'rgba(251,191,36,0.08)', unit: 'NTU' },
];

const TIME_RANGES: { value: TimeRange; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
];

export const TrendAnalysis: React.FC<TrendAnalysisProps> = ({ history }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('today');
  const [activeParam, setActiveParam] = useState<ParamKey>('ph');

  const param = PARAMS.find(p => p.key === activeParam) ?? PARAMS[0];
  const { labels, values } = analyticsService.buildTimeSeries(history, activeParam);

  const chartData = {
    labels,
    datasets: [{
      fill: true,
      label: `${param.label} (${param.unit})`,
      data: values,
      borderColor: param.color,
      backgroundColor: param.bg,
      tension: 0.4,
      pointRadius: values.length > 20 ? 0 : 3,
      borderWidth: 2,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15,23,42,0.9)',
        titleColor: '#94a3b8',
        bodyColor: '#f8fafc',
        padding: 10,
        cornerRadius: 10,
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 10 }, maxTicksLimit: 8 } },
      y: {
        grid: { color: 'rgba(148,163,184,0.08)' },
        ticks: { color: '#94a3b8', font: { size: 10 } },
      },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-900 pb-4 mb-5">
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Trend Analysis</h4>
        {/* Time range pills */}
        <div className="flex gap-1">
          {TIME_RANGES.map(r => (
            <button
              key={r.value}
              onClick={() => setTimeRange(r.value)}
              className={`px-3 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wider transition-colors ${
                timeRange === r.value
                  ? 'bg-brand-500 text-white'
                  : 'bg-slate-50 dark:bg-slate-900 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >{r.label}</button>
          ))}
        </div>
      </div>

      {/* Parameter tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {PARAMS.map(p => (
          <button
            key={p.key}
            onClick={() => setActiveParam(p.key)}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all ${
              activeParam === p.key
                ? 'border-transparent text-white'
                : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
            style={activeParam === p.key ? { background: p.color } : {}}
          >{p.label}</button>
        ))}
      </div>

      {/* Chart */}
      <div className="h-64 w-full">
        <Line data={chartData} options={options} />
      </div>
      <p className="text-[10px] font-semibold text-slate-400 mt-3 text-right">
        {values.length} data point{values.length !== 1 ? 's' : ''} · {timeRange === 'today' ? 'Live polling (3s)' : 'Historical'}
      </p>
    </motion.div>
  );
};
export default TrendAnalysis;
