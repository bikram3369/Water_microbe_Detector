import React from 'react';
import PageWrapper from '../layout/PageWrapper';

export const Awareness: React.FC = () => {
  const metrics = [
    { title: 'pH Scale', desc: 'Indicates the acidity or alkalinity of water. Safe ranges lie between 6.5 and 8.5. Extreme levels alter chemical toxicities.' },
    { title: 'Total Dissolved Solids (TDS)', desc: 'Measures minerals, salts, and metals dissolved in water. Elevated levels (>500 ppm) cause metallic taste and scaling.' },
    { title: 'Turbidity', desc: 'Measures the clarity of liquid based on suspended particles. High turbidity (>5 NTU) shields pathogens from disinfection.' },
  ];

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">Water Awareness</h1>
          <p className="text-sm font-semibold text-slate-400">Educational references for key chemical/biological properties</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {metrics.map((m, idx) => (
            <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <h4 className="font-bold text-base text-slate-800 dark:text-white">{m.title}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
};
export default Awareness;
