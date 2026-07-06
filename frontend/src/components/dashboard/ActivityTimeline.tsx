import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Plus, Activity, AlertTriangle, ShieldCheck } from 'lucide-react';
import { SensorReading } from '../../types/sensor';
import { PredictionResult } from '../../types/prediction';

interface ActivityTimelineProps {
  reading: SensorReading;
  prediction: PredictionResult;
}

interface TimelineItem {
  id: string;
  type: 'reading' | 'prediction' | 'alert' | 'wqi';
  message: string;
  timestamp: string;
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ reading, prediction }) => {
  const [events, setEvents] = useState<TimelineItem[]>([]);

  useEffect(() => {
    if (reading) {
      const nowString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const newItems: TimelineItem[] = [
        {
          id: `reading_${Date.now()}`,
          type: 'reading',
          message: `Ingested telemetric batch: pH ${reading.ph}, TDS ${reading.tds} ppm, Temp ${reading.temperature}°C, Turb ${reading.turbidity} NTU`,
          timestamp: nowString
        }
      ];

      // If prediction exists, add prediction event
      if (prediction) {
        newItems.push({
          id: `pred_${Date.now() + 1}`,
          type: 'prediction',
          message: `ML Inference updated: Status ${prediction.status} (Quality: ${prediction.water_quality})`,
          timestamp: nowString
        });
        newItems.push({
          id: `wqi_${Date.now() + 2}`,
          type: 'wqi',
          message: `Water Quality Index recalibrated to ${prediction.water_quality_index}/100`,
          timestamp: nowString
        });

        if (prediction.status === 'Contaminated') {
          newItems.push({
            id: `alert_${Date.now() + 3}`,
            type: 'alert',
            message: `Chemical breach warning generated: ${prediction.reasons.join(', ')}`,
            timestamp: nowString
          });
        }
      }

      setEvents(prev => {
        const aggregated = [...newItems.reverse(), ...prev];
        return aggregated.slice(0, 8); // Keep last 8 events
      });
    }
  }, [reading.timestamp]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'alert':
        return <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />;
      case 'prediction':
        return <Activity className="h-3.5 w-3.5 text-brand-500" />;
      case 'wqi':
        return <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />;
      case 'reading':
      default:
        return <Plus className="h-3.5 w-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-900 pb-4 mb-4">
        <Clock className="h-4.5 w-4.5 text-slate-400" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">System Event Log</h4>
      </div>

      <div className="relative border-l border-slate-100 dark:border-slate-900 pl-4 space-y-4 max-h-[300px] overflow-y-auto pr-1">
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
              {/* Bullet node */}
              <div className="absolute -left-[25px] mt-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-slate-50 border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
                {getIcon(event.type)}
              </div>
              <div className="flex justify-between items-start gap-4">
                <p className="text-slate-650 dark:text-slate-400 font-semibold">{event.message}</p>
                <span className="text-[10px] text-slate-400 whitespace-nowrap font-bold">{event.timestamp}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
export default ActivityTimeline;
