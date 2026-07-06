import React from 'react';

export const Loader: React.FC = () => {
  return (
    <div className="flex min-h-[300px] w-full flex-col items-center justify-center gap-4">
      <div className="relative flex h-16 w-16 items-center justify-center">
        {/* Outer Pulsing Wave */}
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75 dark:bg-brand-600"></span>
        {/* Inner Spinning Ring */}
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600 dark:border-slate-800 dark:border-t-brand-400"></div>
      </div>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Loading telemetry data...</p>
    </div>
  );
};
export default Loader;
