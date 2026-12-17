import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Droplet, Zap, Thermometer, Eye, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { SensorReading } from '../../types/sensor';

interface SensorOverviewGridProps {
  reading: SensorReading;
  history: SensorReading[];
}

interface CardConfig {
  title: string;
  key: 'ph' | 'tds' | 'temperature' | 'turbidity';
  unit: string;
  icon: React.FC<{ className?: string }>;
  idealRange: string;
  decimals: number;
  getStatus: (v: number) => 'safe' | 'warning' | 'critical';
}

const CARDS: CardConfig[] = [
  {
    title: 'pH Balance', key: 'ph', unit: 'pH', icon: Droplet, idealRange: '6.5 – 8.5', decimals: 2,
    getStatus: (v) => v >= 6.5 && v <= 8.5 ? 'safe' : v >= 6.0 && v <= 9.0 ? 'warning' : 'critical',
  },
  {
    title: 'Total Dissolved Solids', key: 'tds', unit: 'ppm', icon: Zap, idealRange: '≤ 500', decimals: 1,
    getStatus: (v) => v <= 300 ? 'safe' : v <= 500 ? 'warning' : 'critical',
  },
  {
    title: 'Temperature', key: 'temperature', unit: '°C', icon: Thermometer, idealRange: '≤ 25', decimals: 1,
    getStatus: (v) => v <= 25 ? 'safe' : v <= 32 ? 'warning' : 'critical',
  },
  {
    title: 'Turbidity', key: 'turbidity', unit: 'NTU', icon: Eye, idealRange: '≤ 1.0', decimals: 2,
    getStatus: (v) => v <= 1.0 ? 'safe' : v <= 5.0 ? 'warning' : 'critical',
  },
];

const statusStyles = {
  safe: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
  critical: 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400',
};

export const SensorOverviewGrid: React.FC<SensorOverviewGridProps> = ({ reading, history }) => {
  const [prevReading, setPrevReading] = useState<SensorReading | null>(null);

  useEffect(() => {
    if (reading) {
      setPrevReading(reading);
    }
  }, [reading.timestamp]);

  const computeStats = (key: 'ph' | 'tds' | 'temperature' | 'turbidity') => {
    const vals = history.map(r => r[key]);
    if (vals.length === 0) return { min: 0, max: 0, avg: 0 };
    return {
      min: Math.min(...vals),
      max: Math.max(...vals),
      avg: vals.reduce((a, b) => a + b, 0) / vals.length,
    };
  };

  const getTrend = (key: 'ph' | 'tds' | 'temperature' | 'turbidity') => {
    if (!prevReading) return 'stable';
    const diff = reading[key] - prevReading[key];
    if (Math.abs(diff) < 0.01) return 'stable';
    return diff > 0 ? 'up' : 'down';
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {CARDS.map((card, idx) => {
        const Icon = card.icon;
        const value = reading[card.key];
        const status = card.getStatus(value);
        const trend = getTrend(card.key);
        const stats = computeStats(card.key);

        return (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -3 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900/60 text-brand-500">
                <Icon className="h-5 w-5" />
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${statusStyles[status]}`}>
                {status}
              </span>
            </div>

            <div className="mt-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{card.title}</span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white">
                  {value.toFixed(card.decimals)}
                </span>
                <span className="text-xs font-semibold text-slate-400">{card.unit}</span>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-2 mt-3 text-center">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-1.5">
                <span className="text-[9px] font-bold text-slate-400 block">MIN</span>
                <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300">{stats.min.toFixed(card.decimals)}</span>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-1.5">
                <span className="text-[9px] font-bold text-slate-400 block">AVG</span>
                <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300">{stats.avg.toFixed(card.decimals)}</span>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-1.5">
                <span className="text-[9px] font-bold text-slate-400 block">MAX</span>
                <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300">{stats.max.toFixed(card.decimals)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-3 border-t border-slate-100 dark:border-slate-900 pt-2.5 text-[10px] text-slate-400">
              <span className="flex items-center font-bold">
                {trend === 'up' && <span className="flex items-center text-rose-500"><ArrowUpRight className="h-3.5 w-3.5 mr-0.5" />Rising</span>}
                {trend === 'down' && <span className="flex items-center text-emerald-500"><ArrowDownRight className="h-3.5 w-3.5 mr-0.5" />Falling</span>}
                {trend === 'stable' && <span className="flex items-center text-slate-400"><Minus className="h-3.5 w-3.5 mr-0.5" />Stable</span>}
              </span>
              <span>Range: {card.idealRange}</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
export default SensorOverviewGrid;
