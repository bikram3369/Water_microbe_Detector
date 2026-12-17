import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Plus, AlertTriangle, CheckCircle, ArrowUpRight } from 'lucide-react';
import { SensorReading } from '../../types/sensor';

interface SensorTimelineProps {
  reading: SensorReading;
}

interface TimelineEvent {
  id: string;
  type: 'reading' | 'threshold' | 'recovered' | 'warning';
  message: string;
  timestamp: string;
}

export const SensorTimeline: React.FC<SensorTimelineProps> = ({ reading }) => {
  const [events, setEvents] = useState<TimelineEvent[]>([]);

  useEffect(() => {
    if (!reading) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const newEvents: TimelineEvent[] = [];

    // Always log a reading event
    newEvents.push({
      id: `read_${Date.now()}`,
      type: 'reading',
      message: `Telemetry received: pH ${reading.ph}, TDS ${reading.tds}, ${reading.temperature}°C, ${reading.turbidity} NTU`,
      timestamp: now,
    });

    // Detect threshold crossings
    if (reading.ph < 6.5 || reading.ph > 8.5) {
      newEvents.push({
        id: `thresh_ph_${Date.now()}`,
        type: 'threshold',
        message: `pH ${reading.ph} crossed safe boundary (6.5 – 8.5)`,
        timestamp: now,
      });
    }
    if (reading.tds > 500) {
      newEvents.push({
        id: `thresh_tds_${Date.now()}`,
        type: 'warning',
        message: `TDS ${reading.tds} ppm exceeded the 500 ppm safety threshold`,
        timestamp: now,
      });
    }
    if (reading.turbidity > 5.0) {
      newEvents.push({
        id: `thresh_turb_${Date.now()}`,
        type: 'warning',
        message: `Turbidity ${reading.turbidity} NTU exceeded safe limit (5.0 NTU)`,
        timestamp: now,
      });
    }

    // Check for recovery
    const allSafe = reading.ph >= 6.5 && reading.ph <= 8.5 && reading.tds <= 500 && reading.turbidity <= 5.0 && reading.temperature <= 30;
    if (allSafe) {
      newEvents.push({
        id: `rec_${Date.now()}`,
        type: 'recovered',
        message: 'All parameters within safe operating bounds',
        timestamp: now,
      });
    }

    setEvents(prev => [...newEvents.reverse(), ...prev].slice(0, 12));
  }, [reading.timestamp]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'threshold': return <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />;
      case 'warning': return <ArrowUpRight className="h-3.5 w-3.5 text-rose-500" />;
      case 'recovered': return <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />;
      default: return <Plus className="h-3.5 w-3.5 text-slate-400" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center gap-2 pb-4 border-b border-slate-100 dark:border-slate-900">
        <Clock className="h-4 w-4 text-slate-400" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Sensor Event Timeline</h4>
      </div>

      <div className="relative mt-4 border-l border-slate-100 dark:border-slate-900 pl-4 space-y-4 max-h-[320px] overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {events.map((event) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -10, y: -5 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ type: 'spring', stiffness: 100 }}
              className="relative text-xs"
            >
              <div className="absolute -left-[25px] mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-50 border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
                {getIcon(event.type)}
              </div>
              <div className="flex justify-between items-start gap-4">
                <p className="text-slate-600 dark:text-slate-400 font-semibold">{event.message}</p>
                <span className="text-[10px] text-slate-400 whitespace-nowrap font-bold">{event.timestamp}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {events.length === 0 && (
          <p className="text-xs text-slate-400 font-semibold text-center py-4">Awaiting sensor telemetry...</p>
        )}
      </div>
    </motion.div>
  );
};
export default SensorTimeline;
