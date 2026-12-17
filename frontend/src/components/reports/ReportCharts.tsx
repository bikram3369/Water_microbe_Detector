import React from 'react';
import { motion } from 'framer-motion';
import { PieChart } from 'lucide-react';
import { WaterQualityReport } from '../../types/report';
import ChartCard from '../ChartCard';

interface ReportChartsProps {
  reports: WaterQualityReport[];
}

export const ReportCharts: React.FC<ReportChartsProps> = ({ reports }) => {
  if (reports.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm font-semibold text-slate-400 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        Generate a report to see report trends and class distribution.
      </div>
    );
  }

  // Compute distribution of Water Quality Categories
  const categories = {
    Excellent: 0,
    Good: 0,
    Moderate: 0,
    Poor: 0,
    Dangerous: 0
  };

  reports.forEach(r => {
    const q = r.prediction.water_quality as keyof typeof categories;
    if (categories[q] !== undefined) {
      categories[q]++;
    }
  });

  const total = reports.length || 1;
  
  // Prepare data for line chart
  const lineLabels = [...reports].reverse().map(r => 
    new Date(r.metadata.generatedTime).toLocaleDateString([], { month: 'short', day: 'numeric' })
  );
  
  const wqiDataPoints = [...reports].reverse().map(r => r.summary.avgWqi);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* WQI Trend Line Chart */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <ChartCard
          title="Average Water Quality Index Trend"
          labels={lineLabels.length > 0 ? lineLabels : ['No Data']}
          dataPoints={wqiDataPoints.length > 0 ? wqiDataPoints : [0]}
          labelName="WQI Score"
          borderColor="rgba(99, 102, 241, 1)"
          backgroundColor="rgba(99, 102, 241, 0.08)"
        />
      </motion.div>

      {/* Water Quality Categories distribution */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
      >
        <div className="flex items-center gap-2 pb-4 border-b border-slate-100 dark:border-slate-900 mb-4">
          <PieChart className="h-4.5 w-4.5 text-brand-500" />
          <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Water Quality Categories
          </h4>
        </div>

        <div className="space-y-3">
          {(Object.keys(categories) as Array<keyof typeof categories>).map((key) => {
            const count = categories[key];
            const pct = Math.round((count / total) * 100);
            
            const colors = {
              Excellent: 'bg-emerald-500',
              Good: 'bg-teal-500',
              Moderate: 'bg-amber-500',
              Poor: 'bg-orange-500',
              Dangerous: 'bg-rose-500'
            };

            return (
              <div key={key} className="text-xs">
                <div className="flex justify-between font-semibold mb-1">
                  <span className="text-slate-700 dark:text-slate-350">{key}</span>
                  <span className="text-slate-400">{count} ({pct}%)</span>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`h-full ${colors[key]}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};
export default ReportCharts;
