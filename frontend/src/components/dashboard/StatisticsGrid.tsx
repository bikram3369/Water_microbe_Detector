import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Droplet, Zap, Thermometer, ArrowUpRight, ArrowDownRight, Eye } from 'lucide-react';
import { SensorReading } from '../../types/sensor';

interface StatisticsGridProps {
  reading: SensorReading;
  previousReading?: SensorReading;
}

// Reusable animated count component
const AnimatedCounter: React.FC<{ value: number; decimals?: number }> = ({ value, decimals = 2 }) => {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    let start = displayValue;
    const end = value;
    if (start === end) return;

    const duration = 800; // ms
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out quad
      const easeProgress = progress * (2 - progress);
      const current = start + (end - start) * easeProgress;
      
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayValue(end);
      }
    };

    requestAnimationFrame(animate);
  }, [value]);

  return <span>{displayValue.toFixed(decimals)}</span>;
};

export const StatisticsGrid: React.FC<StatisticsGridProps> = ({ reading, previousReading }) => {
  // Threshold boundaries & status mapping
  const getPHStatus = (val: number): { status: 'safe' | 'warning' | 'critical'; color: string } => {
    if (val >= 6.5 && val <= 8.5) return { status: 'safe', color: 'border-emerald-500/20 text-emerald-500 bg-emerald-50/10' };
    if (val >= 6.0 && val <= 9.0) return { status: 'warning', color: 'border-amber-500/20 text-amber-500 bg-amber-50/10' };
    return { status: 'critical', color: 'border-rose-500/20 text-rose-500 bg-rose-50/10' };
  };

  const getTDSStatus = (val: number): { status: 'safe' | 'warning' | 'critical'; color: string } => {
    if (val <= 300) return { status: 'safe', color: 'border-emerald-500/20 text-emerald-500 bg-emerald-50/10' };
    if (val <= 500) return { status: 'warning', color: 'border-amber-500/20 text-amber-500 bg-amber-50/10' };
    return { status: 'critical', color: 'border-rose-500/20 text-rose-500 bg-rose-50/10' };
  };

  const getTempStatus = (val: number): { status: 'safe' | 'warning' | 'critical'; color: string } => {
    if (val <= 25) return { status: 'safe', color: 'border-emerald-500/20 text-emerald-500 bg-emerald-50/10' };
    if (val <= 32) return { status: 'warning', color: 'border-amber-500/20 text-amber-500 bg-amber-50/10' };
    return { status: 'critical', color: 'border-rose-500/20 text-rose-500 bg-rose-50/10' };
  };

  const getTurbStatus = (val: number): { status: 'safe' | 'warning' | 'critical'; color: string } => {
    if (val <= 1.0) return { status: 'safe', color: 'border-emerald-500/20 text-emerald-500 bg-emerald-50/10' };
    if (val <= 5.0) return { status: 'warning', color: 'border-amber-500/20 text-amber-500 bg-amber-50/10' };
    return { status: 'critical', color: 'border-rose-500/20 text-rose-500 bg-rose-50/10' };
  };

  const getTrend = (current: number, previous?: number): 'up' | 'down' | 'stable' => {
    if (!previous || current === previous) return 'stable';
    return current > previous ? 'up' : 'down';
  };

  const cards = [
    {
      title: 'pH Balance',
      value: reading.ph,
      unit: 'pH',
      icon: Droplet,
      status: getPHStatus(reading.ph),
      trend: getTrend(reading.ph, previousReading?.ph),
      decimals: 2
    },
    {
      title: 'Solids (TDS)',
      value: reading.tds,
      unit: 'ppm',
      icon: Zap,
      status: getTDSStatus(reading.tds),
      trend: getTrend(reading.tds, previousReading?.tds),
      decimals: 1
    },
    {
      title: 'Temperature',
      value: reading.temperature,
      unit: '°C',
      icon: Thermometer,
      status: getTempStatus(reading.temperature),
      trend: getTrend(reading.temperature, previousReading?.temperature),
      decimals: 1
    },
    {
      title: 'Turbidity',
      value: reading.turbidity,
      unit: 'NTU',
      icon: Eye,
      status: getTurbStatus(reading.turbidity),
      trend: getTrend(reading.turbidity, previousReading?.turbidity),
      decimals: 2
    }
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ y: -3 }}
            className={`relative overflow-hidden rounded-2xl border bg-white p-5 shadow-sm dark:bg-slate-950 dark:border-slate-800 transition-all ${card.status.color}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900/60 text-brand-500 dark:text-brand-400">
                <Icon className="h-5 w-5" />
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                card.status.status === 'safe' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400' :
                card.status.status === 'warning' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400' :
                'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400'
              }`}>
                {card.status.status}
              </span>
            </div>

            <div className="mt-4">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{card.title}</span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white">
                  <AnimatedCounter value={card.value} decimals={card.decimals} />
                </span>
                <span className="text-xs font-semibold text-slate-400">{card.unit}</span>
              </div>
            </div>

            <div className="flex items-center justify-between mt-4 border-t border-slate-100 dark:border-slate-900/80 pt-3 text-[10px] text-slate-400">
              <span className="flex items-center font-bold">
                {card.trend === 'up' && (
                  <span className="flex items-center text-rose-500">
                    <ArrowUpRight className="h-3.5 w-3.5 mr-0.5" /> Rising
                  </span>
                )}
                {card.trend === 'down' && (
                  <span className="flex items-center text-emerald-500">
                    <ArrowDownRight className="h-3.5 w-3.5 mr-0.5" /> Falling
                  </span>
                )}
                {card.trend === 'stable' && <span className="text-slate-400">Stable</span>}
              </span>
              <span>1s ago</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
export default StatisticsGrid;
