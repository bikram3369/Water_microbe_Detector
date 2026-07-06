import React from 'react';
import PageWrapper from '../layout/PageWrapper';
import Button from '../components/Button';
import Input from '../components/Input';

export const Admin: React.FC = () => {
  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">Admin Terminal</h1>
          <p className="text-sm font-semibold text-slate-400">Configure IoT device nodes, calibrations, and access levels</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Node Provisioning */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <h4 className="font-bold text-sm mb-4">Provision IoT Node</h4>
            <div className="space-y-4">
              <Input label="Node Identifier" placeholder="esp32_device_002" />
              <Input label="Placement Site/Location" placeholder="Main Reservoir Tank B" />
              <Button variant="primary" className="w-full">Register Node</Button>
            </div>
          </div>

          {/* Sensor Calibration */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <h4 className="font-bold text-sm mb-4">Calibration Offsets</h4>
            <div className="space-y-4">
              <Input label="pH Slope Offset" type="number" defaultValue="1.0" />
              <Input label="TDS Calibration Constant" type="number" defaultValue="0.5" />
              <Button variant="secondary" className="w-full">Sync Offsets</Button>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Admin;
