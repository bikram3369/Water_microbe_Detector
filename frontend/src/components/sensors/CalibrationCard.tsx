import React from 'react';
import { motion } from 'framer-motion';
import { Wrench, CheckCircle, AlertTriangle, Clock } from 'lucide-react';

export const CalibrationCard: React.FC = () => {
  const calibrationData = [
    { sensor: 'pH Probe', offset: '+0.02', lastCalibrated: '2026-06-15', interval: '30 days', status: 'Calibrated' },
    { sensor: 'TDS Probe', offset: '-1.5 ppm', lastCalibrated: '2026-06-20', interval: '60 days', status: 'Calibrated' },
    { sensor: 'DS18B20 Temp', offset: '+0.1°C', lastCalibrated: '2026-06-01', interval: '90 days', status: 'Calibrated' },
    { sensor: 'Turbidity Probe', offset: '+0.03 NTU', lastCalibrated: '2026-06-10', interval: '30 days', status: 'Due Soon' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center gap-2 pb-4 border-b border-slate-100 dark:border-slate-900">
        <Wrench className="h-4 w-4 text-brand-500" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
          Calibration Status
        </h4>
      </div>

      <div className="mt-4 space-y-3">
        {calibrationData.map((item) => (
          <div key={item.sensor} className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-800 dark:text-white">{item.sensor}</span>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 ${
                item.status === 'Calibrated'
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'
              }`}>
                {item.status === 'Calibrated' ? <CheckCircle className="h-2.5 w-2.5" /> : <AlertTriangle className="h-2.5 w-2.5" />}
                {item.status}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-400 font-semibold">
              <div>
                <span className="block text-[9px] uppercase tracking-wider">Offset</span>
                <span className="text-slate-700 dark:text-slate-300">{item.offset}</span>
              </div>
              <div>
                <span className="block text-[9px] uppercase tracking-wider">Last Cal.</span>
                <span className="text-slate-700 dark:text-slate-300">{item.lastCalibrated}</span>
              </div>
              <div>
                <span className="block text-[9px] uppercase tracking-wider">Interval</span>
                <span className="text-slate-700 dark:text-slate-300">{item.interval}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-[10px] text-slate-400 font-semibold leading-relaxed flex items-start gap-1.5">
        <Clock className="h-3 w-3 mt-0.5 flex-shrink-0" />
        Calibration data shown is based on factory defaults. Actual calibration requires physical buffer solution testing with the ESP32 hardware.
      </p>
    </motion.div>
  );
};
export default CalibrationCard;
