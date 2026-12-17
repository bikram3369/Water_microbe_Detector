import React from 'react';
import { SensorMode } from '../../types/sensor';
import { Server, Cpu, Database, Brain, Wifi, Layers, CheckCircle, XCircle } from 'lucide-react';
import { SystemStatus } from '../../types/system';

interface SystemStatusPanelProps {
  status: SystemStatus;
  mode: SensorMode;
}

export const SystemStatusPanel: React.FC<SystemStatusPanelProps> = ({ status, mode }) => {
  const getHealthBadge = (health: 'green' | 'yellow' | 'red') => {
    switch (health) {
      case 'green':
        return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20';
      case 'yellow':
        return 'text-amber-500 bg-amber-50 dark:bg-amber-950/20';
      case 'red':
      default:
        return 'text-rose-500 bg-rose-50 dark:bg-rose-950/20';
    }
  };

  const getStatusItemColor = (val: 'online' | 'offline') => {
    return val === 'online' ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-650';
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-700 dark:bg-slate-900 dark:text-slate-350">
            <Server className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SYSTEM MONITOR</span>
            <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">
              Diagnostics
            </h4>
          </div>
        </div>

        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${getHealthBadge(status.overallHealth)}`}>
          System: {status.overallHealth === 'green' ? 'Healthy' : status.overallHealth === 'yellow' ? 'Warning' : 'Degraded'}
        </span>
      </div>

      <div className="space-y-3.5 text-xs text-slate-650 dark:text-slate-400">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-550 dark:text-slate-450 flex items-center gap-2">
            <Layers className="h-4 w-4 text-slate-400" /> Active Profile Mode
          </span>
          <span className="font-bold uppercase text-brand-500 bg-brand-50 dark:bg-brand-950/20 px-2 py-0.5 rounded text-[10px] tracking-wider">
            {mode}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-550 dark:text-slate-450 flex items-center gap-2">
            <Cpu className="h-4 w-4 text-slate-400" /> API Gateway server
          </span>
          <span className={`inline-flex items-center gap-1 font-bold ${getStatusItemColor(status.backend)}`}>
            {status.backend === 'online' ? <CheckCircle className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
            {status.backend === 'online' ? 'Online' : 'Offline'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-550 dark:text-slate-450 flex items-center gap-2">
            <Brain className="h-4 w-4 text-slate-400" /> ML Classifier Model
          </span>
          <span className={`inline-flex items-center gap-1 font-bold ${getStatusItemColor(status.mlModel)}`}>
            {status.mlModel === 'online' ? <CheckCircle className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
            {status.mlModel === 'online' ? 'Loaded (v1.0)' : 'Unloaded'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-550 dark:text-slate-450 flex items-center gap-2">
            <Database className="h-4 w-4 text-slate-400" /> Telemetry Database
          </span>
          <span className={`inline-flex items-center gap-1 font-bold ${getStatusItemColor(status.database)}`}>
            {status.database === 'online' ? <CheckCircle className="h-3.5 w-3.5" /> : <CheckCircle className="h-3.5 w-3.5 text-amber-500" />}
            {status.database === 'online' ? 'Connected' : 'Simulation Store'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-550 dark:text-slate-450 flex items-center gap-2">
            <Wifi className="h-4 w-4 text-slate-400" /> ESP32 Edge Device
          </span>
          <span className={`inline-flex items-center gap-1 font-bold ${mode === 'live' && status.backend === 'online' ? 'text-emerald-500' : 'text-slate-400'}`}>
            {mode === 'live' && status.backend === 'online' ? <CheckCircle className="h-3.5 w-3.5" /> : <CheckCircle className="h-3.5 w-3.5 text-amber-500" />}
            {mode === 'live' && status.backend === 'online' ? 'Connected' : 'Simulated Client'}
          </span>
        </div>
      </div>
    </div>
  );
};
export default SystemStatusPanel;
