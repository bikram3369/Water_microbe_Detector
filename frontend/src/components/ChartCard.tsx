import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ChartCardProps {
  title: string;
  labels: string[];
  dataPoints: number[];
  labelName: string;
  borderColor?: string;
  backgroundColor?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  labels,
  dataPoints,
  labelName,
  borderColor = 'rgba(14, 145, 235, 1)',
  backgroundColor = 'rgba(14, 145, 235, 0.1)',
}) => {
  const data = {
    labels,
    datasets: [
      {
        fill: true,
        label: labelName,
        data: dataPoints,
        borderColor: borderColor,
        backgroundColor: backgroundColor,
        tension: 0.4,
        pointRadius: 2,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#94a3b8',
          font: { size: 10 },
        },
      },
      y: {
        grid: {
          color: 'rgba(148, 163, 184, 0.1)',
        },
        ticks: {
          color: '#94a3b8',
          font: { size: 10 },
        },
      },
    },
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between pb-4">
        <h4 className="text-sm font-bold text-slate-800 dark:text-white">{title}</h4>
      </div>
      <div className="h-64 w-full">
        <Line data={data} options={options} />
      </div>
    </div>
  );
};
export default ChartCard;
