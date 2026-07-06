import React from 'react';
import PageWrapper from '../layout/PageWrapper';
import HistoryTable from '../components/HistoryTable';
import Button from '../components/Button';

export const History: React.FC = () => {
  const mockLogs = [
    { id: '1', timestamp: '2026-07-06 17:30', ph: 7.24, tds: 180.5, temperature: 24.2, turbidity: 1.15, status: 'safe' as const },
    { id: '2', timestamp: '2026-07-06 17:15', ph: 7.30, tds: 185.0, temperature: 24.1, turbidity: 1.30, status: 'safe' as const },
    { id: '3', timestamp: '2026-07-06 17:00', ph: 6.42, tds: 420.0, temperature: 24.8, turbidity: 5.40, status: 'warning' as const },
    { id: '4', timestamp: '2026-07-06 16:45', ph: 5.40, tds: 520.0, temperature: 25.1, turbidity: 6.20, status: 'critical' as const },
  ];

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">Logs History</h1>
            <p className="text-sm font-semibold text-slate-400">Search and filter historical sensor records</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">Filter List</Button>
            <Button variant="outline" size="sm">Export CSV</Button>
          </div>
        </div>

        <HistoryTable logs={mockLogs} />
      </div>
    </PageWrapper>
  );
};
export default History;
