import React from 'react';
import PageWrapper from '../layout/PageWrapper';
import Button from '../components/Button';
import Input from '../components/Input';

export const Settings: React.FC = () => {
  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">Settings</h1>
          <p className="text-sm font-semibold text-slate-400">Configure alert limits and dashboard preferences</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 max-w-xl">
          <h4 className="font-bold text-sm mb-4">Alert Threshold Triggers</h4>
          <div className="space-y-4">
            <Input label="Minimum pH Trigger" type="number" defaultValue="6.5" />
            <Input label="Maximum pH Trigger" type="number" defaultValue="8.5" />
            <Input label="Maximum TDS Limit (ppm)" type="number" defaultValue="500" />
            <Input label="Maximum Turbidity Limit (NTU)" type="number" defaultValue="5.0" />
            <Button variant="primary" className="w-full">Save Configuration</Button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Settings;
