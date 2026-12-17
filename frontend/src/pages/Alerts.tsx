import React, { useState, useEffect, useCallback } from 'react';
import PageWrapper from '../layout/PageWrapper';
import { useAlerts } from '../hooks/useSensor';
import { useSensorContext } from '../contexts/SensorContext';

// Service & Types
import { alertsService, AlertHistoryItem } from '../services/alertsService';

// Components
import AlertsSummary from '../components/alerts/AlertsSummary';
import LiveAlertsFeed from '../components/alerts/LiveAlertsFeed';
import AlertDetailsPanel from '../components/alerts/AlertDetailsPanel';
import AlertsHistoryTable from '../components/alerts/AlertsHistoryTable';
import AlertsStatCharts from '../components/alerts/AlertsStatCharts';
import NotificationSettings from '../components/alerts/NotificationSettings';

export const Alerts: React.FC = () => {
  const { mode } = useSensorContext();
  const { alertsQuery } = useAlerts();
  const liveAlerts = alertsQuery.data ?? [];

  // Merged persisted history
  const [history, setHistory] = useState<AlertHistoryItem[]>([]);

  // Panel
  const [selectedAlert, setSelectedAlert] = useState<AlertHistoryItem | null>(null);

  // Sync live alerts from provider into local history on each poll
  useEffect(() => {
    if (liveAlerts.length > 0) {
      const merged = alertsService.syncLiveAlerts(liveAlerts);
      setHistory(merged);
    } else {
      setHistory(alertsService.getAlertHistory());
    }
  }, [alertsQuery.dataUpdatedAt]);

  // State handlers — all mutate local history and persist to localStorage
  const handleAcknowledge = useCallback((id: string) => {
    setHistory(alertsService.acknowledgeAlert(id));
  }, []);

  const handleResolve = useCallback((id: string) => {
    setHistory(alertsService.resolveAlert(id));
    // Close panel if this alert was selected
    setSelectedAlert(prev => prev?.id === id ? { ...prev, status_state: 'resolved', is_resolved: true } : prev);
  }, []);

  const handleReopen = useCallback((id: string) => {
    setHistory(alertsService.reopenAlert(id));
    setSelectedAlert(prev => prev?.id === id ? { ...prev, status_state: 'active', is_resolved: false } : prev);
  }, []);

  const handleDelete = useCallback((id: string) => {
    if (window.confirm('Delete this alert from history?')) {
      setHistory(alertsService.deleteAlert(id));
      if (selectedAlert?.id === id) setSelectedAlert(null);
    }
  }, [selectedAlert]);

  return (
    <PageWrapper>
      <div className="flex flex-col gap-8">

        {/* ─── Page Header ─── */}
        <div className="flex flex-col gap-1 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">
                Alerts Center
              </h1>
              <p className="text-sm font-semibold text-slate-400 mt-0.5">
                Monitor, acknowledge, and resolve water quality threshold breaches in real-time
              </p>
            </div>
            {/* Live status badge */}
            <div className="flex-shrink-0 flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-1.5 shadow-sm">
              <span className={`h-2 w-2 rounded-full ${alertsQuery.isError ? 'bg-rose-400' : alertsQuery.isFetching ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 animate-pulse'}`} />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                {alertsQuery.isError ? 'Unavailable' : alertsQuery.isFetching ? 'Syncing…' : mode === 'demo' ? 'Synthetic demo' : mode === 'simulation' || mode === 'replay' ? 'Simulated' : 'Connected'}
              </span>
            </div>
          </div>
        </div>

        {alertsQuery.isError && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
            Current alerts could not be retrieved. Any alert history shown below is previously saved in this browser.
          </p>
        )}

        {/* ─── Section 1: Summary Cards ─── */}
        <section>
          <AlertsSummary alerts={history} />
        </section>

        {/* ─── Section 2 & 3: Live Feed + Detail Panel ─── */}
        <section>
          <LiveAlertsFeed
            alerts={history}
            onSelect={setSelectedAlert}
            onAcknowledge={handleAcknowledge}
            onResolve={handleResolve}
            onReopen={handleReopen}
          />
        </section>

        {/* ─── Section 7: Stat Charts ─── */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Alert Statistics</h2>
            <div className="flex-1 h-px bg-slate-100 dark:bg-slate-900" />
          </div>
          <AlertsStatCharts alerts={history} />
        </section>

        {/* ─── Section 5: History Table ─── */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Alert History & Audit Log</h2>
            <div className="flex-1 h-px bg-slate-100 dark:bg-slate-900" />
          </div>
          <AlertsHistoryTable
            alerts={history}
            onSelect={setSelectedAlert}
            onAcknowledge={handleAcknowledge}
            onResolve={handleResolve}
            onReopen={handleReopen}
            onDelete={handleDelete}
          />
        </section>

        {/* ─── Section 8: Notification Settings ─── */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Notification Preferences</h2>
            <div className="flex-1 h-px bg-slate-100 dark:bg-slate-900" />
          </div>
          <div className="max-w-lg">
            <NotificationSettings />
          </div>
        </section>

      </div>

      {/* ─── Section 3: Alert Details Side Panel ─── */}
      <AlertDetailsPanel
        alert={selectedAlert}
        onClose={() => setSelectedAlert(null)}
      />
    </PageWrapper>
  );
};

export default Alerts;
