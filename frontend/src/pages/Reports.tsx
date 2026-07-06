import React from 'react';
import PageWrapper from '../layout/PageWrapper';
import { FileDown, Calendar, Database } from 'lucide-react';
import Button from '../components/Button';

export const Reports: React.FC = () => {
  const reports = [
    { id: '1', title: 'Weekly Quality Audit - June 2026', date: '2026-06-28', samples: 672, issues: 3, verdict: 'Good' },
    { id: '2', title: 'Monthly Calibration Audit - May 2026', date: '2026-06-01', samples: 2880, issues: 14, verdict: 'Moderate' },
  ];

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">Reports & Audits</h1>
            <p className="text-sm font-semibold text-slate-400">Export and view generated quality history reports</p>
          </div>
          <Button variant="primary">Generate New Report</Button>
        </div>

        <div className="grid gap-4">
          {reports.map((rep) => (
            <div key={rep.id} className="flex flex-col gap-4 justify-between items-start rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:flex-row sm:items-center">
              <div className="flex gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 text-brand-500 dark:bg-slate-900 dark:text-brand-400">
                  <Database className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-bold text-base leading-tight text-slate-850 dark:text-white">{rep.title}</h4>
                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 mt-1.5">
                    <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {rep.date}</span>
                    <span>•</span>
                    <span>{rep.samples} total samples</span>
                    <span>•</span>
                    <span className={rep.issues > 5 ? 'text-accent-rose' : 'text-slate-400'}>{rep.issues} alerts raised</span>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full sm:w-auto">
                <FileDown className="h-4 w-4 mr-1.5" /> Download PDF
              </Button>
            </div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
};
export default Reports;
