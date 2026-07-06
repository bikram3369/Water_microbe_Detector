import React from 'react';
import StatusBadge from './StatusBadge';

interface LogEntry {
  id: string;
  timestamp: string;
  ph: number;
  tds: number;
  temperature: number;
  turbidity: number;
  status: 'safe' | 'warning' | 'critical';
}

interface HistoryTableProps {
  logs: LogEntry[];
}

export const HistoryTable: React.FC<HistoryTableProps> = ({ logs }) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider dark:border-slate-800 dark:bg-slate-900">
              <th className="px-6 py-4">Timestamp</th>
              <th className="px-6 py-4">pH Level</th>
              <th className="px-6 py-4">TDS (ppm)</th>
              <th className="px-6 py-4">Temp (°C)</th>
              <th className="px-6 py-4">Turbidity (NTU)</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm font-medium dark:divide-slate-900">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-slate-400">{log.timestamp}</td>
                <td className="px-6 py-4 whitespace-nowrap text-slate-800 dark:text-slate-200">{log.ph.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-slate-800 dark:text-slate-200">{log.tds.toFixed(1)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-slate-800 dark:text-slate-200">{log.temperature.toFixed(1)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-slate-800 dark:text-slate-200">{log.turbidity.toFixed(2)}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={log.status} />
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                  No telemetry logs available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
export default HistoryTable;
