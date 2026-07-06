import React from 'react';
import PageWrapper from '../layout/PageWrapper';
import AlertCard from '../components/AlertCard';

export const Alerts: React.FC = () => {
  const alertsList = [
    { id: '1', msg: 'Acidic water detected! pH fell below safe limit of 6.5.', severity: 'critical' as const, time: '2 hours ago', param: 'pH', val: 5.4, limit: '6.5 - 8.5', resolved: false },
    { id: '2', msg: 'Elevated turbidity readings observed.', severity: 'warning' as const, time: '5 hours ago', param: 'Turbidity', val: 6.2, limit: '<= 5.0 NTU', resolved: true },
    { id: '3', msg: 'System calibration sync completed.', severity: 'info' as const, time: '1 day ago', resolved: true },
  ];

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">Alerts Hub</h1>
          <p className="text-sm font-semibold text-slate-400">Review critical anomaly notifications and parameter breaches</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {alertsList.map((alert) => (
            <AlertCard
              key={alert.id}
              message={alert.msg}
              severity={alert.severity}
              timestamp={alert.time}
              parameter={alert.param}
              value={alert.val}
              limit={alert.limit}
              isResolved={alert.resolved}
            />
          ))}
        </div>
      </div>
    </PageWrapper>
  );
};
export default Alerts;
