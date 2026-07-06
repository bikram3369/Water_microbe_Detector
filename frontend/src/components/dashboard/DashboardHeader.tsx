import React from 'react';
import { RefreshCw } from 'lucide-react';

interface DashboardHeaderProps {
  isFetching: boolean;
  lastUpdated: string;
  onRefresh: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  isFetching,
  lastUpdated,
  onRefresh,
}) => {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">
          Water Quality Dashboard
        </h1>
        <p className="text-sm font-semibold text-slate-400">
          Live telemetry tracking and AI purification diagnosis
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {isFetching && (
          <span className="flex items-center gap-1.5 text-xs text-slate-450 animate-pulse font-semibold">
            <RefreshCw className="h-3.5 w-3.5 animate-spin text-brand-500" /> Synchronizing...
          </span>
        )}
        {lastUpdated && (
          <span className="text-xs text-slate-400 font-semibold bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200/50 dark:border-slate-800/40">
            Last Updated: {lastUpdated}
          </span>
        )}
        <button
          onClick={onRefresh}
          disabled={isFetching}
          className="p-2 text-slate-500 hover:text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-900 transition-all shadow-sm"
          title="Force Sync Now"
        >
          <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
        </button>
      </div>
    </div>
  );
};
export default DashboardHeader;
