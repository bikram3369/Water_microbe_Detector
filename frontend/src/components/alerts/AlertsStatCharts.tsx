import React from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { AlertHistoryItem } from '../../services/alertsService';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, ArcElement,
  PointElement, LineElement, Title, Tooltip, Legend, Filler
);

interface AlertsStatChartsProps {
  alerts: AlertHistoryItem[];
}

export const AlertsStatCharts: React.FC<AlertsStatChartsProps> = ({ alerts }) => {
  // --- Severity breakdown (Doughnut) ---
  const critical = alerts.filter(a => a.severity === 'critical').length;
  const warning = alerts.filter(a => a.severity === 'warning').length;
  const info = alerts.filter(a => a.severity === 'info').length;

  const doughnutData = {
    labels: ['Critical', 'Warning', 'Info'],
    datasets: [{
      data: [critical, warning, info],
      backgroundColor: ['rgba(239,68,68,0.8)', 'rgba(251,191,36,0.8)', 'rgba(99,102,241,0.8)'],
      borderColor: ['rgba(239,68,68,1)', 'rgba(251,191,36,1)', 'rgba(99,102,241,1)'],
      borderWidth: 2,
    }]
  };

  // --- Alerts by Parameter (Bar) ---
  const paramCounts: Record<string, number> = {};
  alerts.forEach(a => {
    paramCounts[a.parameter] = (paramCounts[a.parameter] || 0) + 1;
  });
  const paramLabels = Object.keys(paramCounts);
  const paramValues = paramLabels.map(k => paramCounts[k]);

  const barData = {
    labels: paramLabels.length > 0 ? paramLabels : ['No Data'],
    datasets: [{
      label: 'Alerts',
      data: paramValues.length > 0 ? paramValues : [0],
      backgroundColor: 'rgba(99,102,241,0.7)',
      borderColor: 'rgba(99,102,241,1)',
      borderRadius: 8,
      borderWidth: 1,
    }]
  };

  // --- Alerts over time (Line) — bucket by day ---
  const dayBuckets: Record<string, number> = {};
  alerts.forEach(a => {
    const day = new Date(a.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
    dayBuckets[day] = (dayBuckets[day] || 0) + 1;
  });
  const timeLabels = Object.keys(dayBuckets).slice(-7);
  const timeValues = timeLabels.map(k => dayBuckets[k]);

  const lineData = {
    labels: timeLabels.length > 0 ? timeLabels : ['No Data'],
    datasets: [{
      fill: true,
      label: 'Alerts',
      data: timeValues.length > 0 ? timeValues : [0],
      borderColor: 'rgba(249,115,22,1)',
      backgroundColor: 'rgba(249,115,22,0.08)',
      tension: 0.4,
      pointRadius: 3,
      borderWidth: 2,
    }]
  };

  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 10 } } },
      y: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#94a3b8', font: { size: 10 } } }
    }
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: { position: 'bottom' as const, labels: { color: '#94a3b8', font: { size: 10 }, boxWidth: 12, padding: 10 } }
    }
  };

  const ChartBox = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4">{title}</h4>
      <div className="h-52 w-full">{children}</div>
    </motion.div>
  );

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <ChartBox title="Alerts by Severity">
        <Doughnut data={doughnutData} options={doughnutOptions} />
      </ChartBox>
      <ChartBox title="Alerts by Parameter">
        <Bar data={barData} options={baseOptions} />
      </ChartBox>
      <ChartBox title="Alerts Over Time">
        <Line data={lineData} options={baseOptions} />
      </ChartBox>
    </div>
  );
};
export default AlertsStatCharts;
