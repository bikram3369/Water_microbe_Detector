import React from 'react';
import PageWrapper from '../layout/PageWrapper';

export const About: React.FC = () => {
  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">About App</h1>
          <p className="text-sm font-semibold text-slate-400">PathoWatch AI Smart Water Quality System information</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 max-w-xl">
          <h4 className="font-bold text-lg text-slate-800 dark:text-white">PathoWatch AI Core</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
            Version: 1.0.0-release<br />
            License: MIT License<br />
            Description: Real-time telemetry monitoring with offline AI prediction support designed for high-risk water supplies.
          </p>
        </div>
      </div>
    </PageWrapper>
  );
};
export default About;
