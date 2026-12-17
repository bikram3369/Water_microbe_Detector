import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon, Eye, Zap, Bell, AlertTriangle, ShieldCheck, RefreshCw, Cpu
} from 'lucide-react';
import PageWrapper from '../layout/PageWrapper';
import { useTheme } from '../contexts/ThemeContext';
import { useSensorContext } from '../contexts/SensorContext';
import { SensorMode } from '../types/sensor';
import Button from '../components/Button';
import Input from '../components/Input';
import esp32StatusService from '../services/esp32StatusService';
import { ApiSensorProvider } from '../providers/ApiSensorProvider';

export const Settings: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { mode } = useSensorContext();

  // Mode Selection
  const [selectedMode, setSelectedMode] = useState<SensorMode>(mode);
  const [isBackendChecking, setIsBackendChecking] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);

  // Simulation Speed & Settings
  const [simSpeed, setSimSpeed] = useState(() => localStorage.getItem('pathowatch_sim_speed') || 'normal');
  const [eventFreq, setEventFreq] = useState(() => localStorage.getItem('pathowatch_event_freq') || 'normal');
  const [enableEvents, setEnableEvents] = useState(() => localStorage.getItem('pathowatch_enable_events') !== 'false');

  // Warning Thresholds
  const [phMin, setPhMin] = useState(() => localStorage.getItem('pathowatch_ph_min') || '6.5');
  const [phMax, setPhMax] = useState(() => localStorage.getItem('pathowatch_ph_max') || '8.5');
  const [tdsMax, setTdsMax] = useState(() => localStorage.getItem('pathowatch_tds_max') || '500');
  const [turbMax, setTurbMax] = useState(() => localStorage.getItem('pathowatch_turb_max') || '5.0');

  // Notifications
  const [notifAlerts, setNotifAlerts] = useState(true);
  const [notifEmail, setNotifEmail] = useState(false);
  const [notifSms, setNotifSms] = useState(false);
  const [notifPush, setNotifPush] = useState(true);

  // Appearance Theme helper
  const [appearanceTheme, setAppearanceTheme] = useState<'light' | 'dark' | 'system'>(() => {
    return (localStorage.getItem('theme_preference') as 'light' | 'dark' | 'system') || 'system';
  });

  // Handle Appearance Theme Change
  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setAppearanceTheme(newTheme);
    localStorage.setItem('theme_preference', newTheme);
    if (newTheme === 'system') {
      const isSystemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if ((isSystemDark && theme === 'light') || (!isSystemDark && theme === 'dark')) {
        toggleTheme();
      }
    } else if (newTheme !== theme) {
      toggleTheme();
    }
  };

  // Check backend availability before switching to live mode
  const handleModeChange = async (targetMode: SensorMode) => {
    if (targetMode === 'replay') return; // Disabled

    setSelectedMode(targetMode);
    if (targetMode === 'live' || targetMode === 'demo') {
      setIsBackendChecking(true);
      setBackendError(null);
      try {
        const diagnostics = await esp32StatusService.checkBackendDiagnostics(targetMode);
        if (
          diagnostics.backend !== 'online' ||
          diagnostics.database !== 'online' ||
          diagnostics.predictionEngine !== 'online'
        ) {
          throw new Error('Backend, database, and prediction model must all be ready.');
        }
        await new ApiSensorProvider(targetMode === 'demo').getLatestReading(
          targetMode === 'demo' ? 'synthetic-demo-001' : 'esp32_device_001'
        );
        localStorage.setItem('pathowatch_sensor_mode', targetMode);
        window.location.reload();
      } catch (modeError) {
        setBackendError(modeError instanceof Error ? modeError.message : 'Could not verify the selected data source.');
      } finally {
        setIsBackendChecking(false);
      }
    } else {
      localStorage.setItem('pathowatch_sensor_mode', 'simulation');
      window.location.reload();
    }
  };

  // Save Settings
  const handleSaveConfig = () => {
    localStorage.setItem('pathowatch_sim_speed', simSpeed);
    localStorage.setItem('pathowatch_event_freq', eventFreq);
    localStorage.setItem('pathowatch_enable_events', String(enableEvents));
    localStorage.setItem('pathowatch_ph_min', phMin);
    localStorage.setItem('pathowatch_ph_max', phMax);
    localStorage.setItem('pathowatch_tds_max', tdsMax);
    localStorage.setItem('pathowatch_turb_max', turbMax);
    alert('Configuration saved successfully!');
  };

  return (
    <PageWrapper>
      <div className="flex flex-col gap-8 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div className="p-2 bg-brand-500/10 rounded-xl">
            <SettingsIcon className="h-6 w-6 text-brand-500" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">Settings Center</h1>
            <p className="text-sm font-semibold text-slate-400 mt-0.5">Customize thresholds, simulation dynamics, and environment modes</p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Column 1: Appearance & Sensor Mode */}
          <div className="space-y-6">
            {/* Appearance Section */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="flex items-center gap-2 mb-4">
                <Eye className="h-4 w-4 text-brand-500" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Appearance Theme</h4>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['light', 'dark', 'system'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => handleThemeChange(t)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold capitalize transition-all ${
                      appearanceTheme === t
                        ? 'bg-brand-500 text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Sensor Mode Section */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="flex items-center gap-2 mb-2">
                <Cpu className="h-4 w-4 text-brand-500" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Sensor Input Mode</h4>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold mb-4">Select source telemetry engine for the PathoWatch suite</p>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <button
                    onClick={() => handleModeChange('simulation')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                      selectedMode === 'simulation'
                        ? 'bg-brand-500 text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Simulation
                  </button>
                  <button
                    onClick={() => handleModeChange('demo')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                      selectedMode === 'demo'
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    CSV Demo
                  </button>
                  <button
                    onClick={() => handleModeChange('live')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                      selectedMode === 'live'
                        ? 'bg-emerald-500 text-white shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Live ESP32
                  </button>
                  <button
                    disabled
                    className="py-2 px-3 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-900/40 text-slate-300 dark:text-slate-700 cursor-not-allowed"
                  >
                    Replay (Lock)
                  </button>
                </div>

                {isBackendChecking && (
                  <div className="flex items-center justify-center gap-2 py-2 text-xs font-semibold text-brand-500">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Verifying API Gateway...
                  </div>
                )}

                {backendError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" /> {backendError}
                  </div>
                )}

                {selectedMode === 'live' && !backendError && !isBackendChecking && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" /> Backend ready; waiting for current ESP32 readings
                  </div>
                )}

                {selectedMode === 'demo' && !backendError && !isBackendChecking && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" /> DEMO DATA — SYNTHETIC — NOT REAL SENSOR MEASUREMENTS
                  </div>
                )}
              </div>
            </motion.div>

            {/* Notification UI */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="flex items-center gap-2 mb-4">
                <Bell className="h-4 w-4 text-brand-500" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Alert notifications</h4>
              </div>
              <div className="space-y-3">
                {[
                  { state: notifAlerts, set: setNotifAlerts, label: 'Enable System Logs Alerts' },
                  { state: notifEmail, set: setNotifEmail, label: 'Email Alerts Dispatcher' },
                  { state: notifSms, set: setNotifSms, label: 'SMS Notification Warnings' },
                  { state: notifPush, set: setNotifPush, label: 'Push Notifications Channel' }
                ].map((item, idx) => (
                  <label key={idx} className="flex items-center justify-between cursor-pointer py-1">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={item.state}
                      onChange={e => item.set(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 dark:border-slate-800 text-brand-500 focus:ring-brand-500"
                    />
                  </label>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Column 2: Simulation Controls & Threshold Configuration */}
          <div className="space-y-6">
            {/* Warning Threshold Config */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Warning Thresholds</h4>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Min pH Trigger"
                    type="number"
                    step="0.1"
                    value={phMin}
                    onChange={e => setPhMin(e.target.value)}
                  />
                  <Input
                    label="Max pH Trigger"
                    type="number"
                    step="0.1"
                    value={phMax}
                    onChange={e => setPhMax(e.target.value)}
                  />
                </div>
                <Input
                  label="Max TDS Limit (ppm)"
                  type="number"
                  value={tdsMax}
                  onChange={e => setTdsMax(e.target.value)}
                />
                <Input
                  label="Max Turbidity Limit (NTU)"
                  type="number"
                  step="0.1"
                  value={turbMax}
                  onChange={e => setTurbMax(e.target.value)}
                />
              </div>
            </motion.div>

            {/* Simulation Settings */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
            >
              <div className="flex items-center gap-2 mb-4">
                <Zap className="h-4 w-4 text-brand-500" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Simulation Dynamics</h4>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Simulation Speed</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['slow', 'normal', 'fast'].map(s => (
                      <button
                        key={s}
                        onClick={() => setSimSpeed(s)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold capitalize transition-all ${
                          simSpeed === s
                            ? 'bg-brand-500 text-white shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-900 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Event Frequency</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['rare', 'normal', 'frequent'].map(f => (
                      <button
                        key={f}
                        onClick={() => setEventFreq(f)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold capitalize transition-all ${
                          eventFreq === f
                            ? 'bg-brand-500 text-white shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-900 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between cursor-pointer pt-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Enable Environmental Scenarios</span>
                  <input
                    type="checkbox"
                    checked={enableEvents}
                    onChange={e => setEnableEvents(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 dark:border-slate-800 text-brand-500 focus:ring-brand-500"
                  />
                </label>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-800 pt-5">
          <Button variant="outline">Reset to Defaults</Button>
          <Button variant="primary" onClick={handleSaveConfig}>Save All Settings</Button>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Settings;
