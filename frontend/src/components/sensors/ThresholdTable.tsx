import React from 'react';
import { motion } from 'framer-motion';
import { ClipboardList, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { SensorReading } from '../../types/sensor';

interface ThresholdTableProps {
  reading: SensorReading;
}

interface ThresholdRow {
  parameter: string;
  idealRange: string;
  standard: string;
  key: 'ph' | 'tds' | 'temperature' | 'turbidity';
  decimals: number;
  unit: string;
  getStatus: (v: number) => 'Normal' | 'Warning' | 'Critical';
}

const ROWS: ThresholdRow[] = [
  { parameter: 'pH Balance', idealRange: '6.5 – 8.5', standard: 'BIS IS 10500', key: 'ph', decimals: 2, unit: 'pH', getStatus: (v) => v >= 6.5 && v <= 8.5 ? 'Normal' : v >= 6.0 && v <= 9.0 ? 'Warning' : 'Critical' },
  { parameter: 'Total Dissolved Solids', idealRange: '≤ 500 ppm', standard: 'WHO / BIS', key: 'tds', decimals: 1, unit: 'ppm', getStatus: (v) => v <= 300 ? 'Normal' : v <= 500 ? 'Warning' : 'Critical' },
  { parameter: 'Temperature', idealRange: '≤ 25°C', standard: 'WHO Drinking', key: 'temperature', decimals: 1, unit: '°C', getStatus: (v) => v <= 25 ? 'Normal' : v <= 32 ? 'Warning' : 'Critical' },
  { parameter: 'Turbidity', idealRange: '≤ 1.0 NTU', standard: 'BIS / WHO', key: 'turbidity', decimals: 2, unit: 'NTU', getStatus: (v) => v <= 1.0 ? 'Normal' : v <= 5.0 ? 'Warning' : 'Critical' },
];

export const ThresholdTable: React.FC<ThresholdTableProps> = ({ reading }) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Normal': return <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />;
      case 'Warning': return <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />;
      case 'Critical': return <XCircle className="h-3.5 w-3.5 text-rose-500" />;
      default: return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center gap-2 pb-4 border-b border-slate-100 dark:border-slate-900">
        <ClipboardList className="h-4 w-4 text-brand-500" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
          WHO / BIS Threshold Reference
        </h4>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-900">
              <th className="text-left py-2.5 font-bold text-slate-400 uppercase tracking-wider text-[10px]">Parameter</th>
              <th className="text-left py-2.5 font-bold text-slate-400 uppercase tracking-wider text-[10px]">Ideal Range</th>
              <th className="text-left py-2.5 font-bold text-slate-400 uppercase tracking-wider text-[10px]">Standard</th>
              <th className="text-right py-2.5 font-bold text-slate-400 uppercase tracking-wider text-[10px]">Current</th>
              <th className="text-right py-2.5 font-bold text-slate-400 uppercase tracking-wider text-[10px]">Status</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => {
              const value = reading[row.key];
              const status = row.getStatus(value);
              return (
                <tr key={row.key} className="border-b border-slate-50 dark:border-slate-900 last:border-0">
                  <td className="py-3 font-bold text-slate-800 dark:text-white">{row.parameter}</td>
                  <td className="py-3 text-slate-500 font-semibold">{row.idealRange}</td>
                  <td className="py-3 text-slate-400 font-semibold">{row.standard}</td>
                  <td className="py-3 text-right font-extrabold text-slate-800 dark:text-white">{value.toFixed(row.decimals)} {row.unit}</td>
                  <td className="py-3 text-right">
                    <span className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider ${
                      status === 'Normal' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400' :
                      status === 'Warning' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400' :
                      'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400'
                    }`}>
                      {getStatusIcon(status)} {status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};
export default ThresholdTable;
