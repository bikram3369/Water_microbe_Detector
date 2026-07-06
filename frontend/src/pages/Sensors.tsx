import React from 'react';
import PageWrapper from '../layout/PageWrapper';
import ChartCard from '../components/ChartCard';
import StatusBadge from '../components/StatusBadge';

export const Sensors: React.FC = () => {
  const chartLabels = ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
  
  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">Sensors Telemetry</h1>
          <p className="text-sm font-semibold text-slate-400">Detailed historical tracking for individual hardware probes</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-2">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-350">pH Sensor Probe (ADC Pin 34)</span>
              <StatusBadge status="safe" />
            </div>
            <ChartCard
              title="pH Levels Trend"
              labels={chartLabels}
              dataPoints={[7.2, 7.3, 7.1, 7.4, 7.2, 7.3]}
              labelName="pH"
              borderColor="rgba(20, 184, 166, 1)"
              backgroundColor="rgba(20, 184, 166, 0.1)"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-2">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-350">TDS Dissolved Solids (ADC Pin 35)</span>
              <StatusBadge status="safe" />
            </div>
            <ChartCard
              title="TDS Dissolved Solids (ppm)"
              labels={chartLabels}
              dataPoints={[180, 185, 178, 182, 180, 183]}
              labelName="TDS (ppm)"
              borderColor="rgba(14, 145, 235, 1)"
              backgroundColor="rgba(14, 145, 235, 0.1)"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-2">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-350">Water Temperature (Digital GPIO 4)</span>
              <StatusBadge status="safe" />
            </div>
            <ChartCard
              title="Temperature Profile (°C)"
              labels={chartLabels}
              dataPoints={[23.8, 24.1, 24.0, 24.2, 24.3, 24.1]}
              labelName="Temp (°C)"
              borderColor="rgba(245, 158, 11, 1)"
              backgroundColor="rgba(245, 158, 11, 0.1)"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between px-2">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-350">Turbidity Probe (ADC Pin 32)</span>
              <StatusBadge status="warning" />
            </div>
            <ChartCard
              title="Turbidity Index (NTU)"
              labels={chartLabels}
              dataPoints={[1.1, 1.3, 3.8, 5.4, 1.8, 1.2]}
              labelName="Turbidity (NTU)"
              borderColor="rgba(244, 63, 94, 1)"
              backgroundColor="rgba(244, 63, 94, 0.1)"
            />
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Sensors;
