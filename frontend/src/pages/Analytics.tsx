import React from 'react';
import PageWrapper from '../layout/PageWrapper';
import ChartCard from '../components/ChartCard';

export const Analytics: React.FC = () => {
  const chartLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">Deep Analytics</h1>
          <p className="text-sm font-semibold text-slate-400">View comparative long-term trends and chemical indexes</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <ChartCard
            title="Purity Index over Time"
            labels={chartLabels}
            dataPoints={[90, 85, 78, 88]}
            labelName="Safety Score %"
            borderColor="rgba(16, 185, 129, 1)"
            backgroundColor="rgba(16, 185, 129, 0.1)"
          />
          <ChartCard
            title="Conductivity Analytics"
            labels={chartLabels}
            dataPoints={[340, 390, 480, 420]}
            labelName="Conductivity (uS/cm)"
          />
        </div>
      </div>
    </PageWrapper>
  );
};
export default Analytics;
