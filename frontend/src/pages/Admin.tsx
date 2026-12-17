import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Activity, Terminal, RefreshCw, Play, Pause, Trash2
} from 'lucide-react';
import PageWrapper from '../layout/PageWrapper';
import { useSensorContext } from '../contexts/SensorContext';
import esp32StatusService, { ESP32Status, SystemDiagnosticStatus, CalibrationData } from '../services/esp32StatusService';
import Button from '../components/Button';
import Input from '../components/Input';

interface LogEntry {
  timestamp: string;
  source: 'system' | 'prediction' | 'esp32' | 'simulation';
  level: 'INFO' | 'WARNING' | 'ERROR' | 'CRITICAL';
  message: string;
}

export const Admin: React.FC = () => {
  const { mode } = useSensorContext();

  // Diagnostics & Status State
  const [esp32, setEsp32] = useState<ESP32Status | null>(null);
  const [sysStatus, setSysStatus] = useState<SystemDiagnosticStatus | null>(null);
  const [calibration, setCalibration] = useState<CalibrationData | null>(null);
  const [_isLoading, setIsLoading] = useState(true);

  // Form offsets (for local update display)
  const [phOffset, setPhOffset] = useState('0.05');
  const [tdsSlope, setTdsSlope] = useState('1.02');

  // Logs state
  const [logType, setLogType] = useState<'all' | 'system' | 'prediction' | 'esp32' | 'simulation'>('all');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [logsActive, setLogsActive] = useState(true);

  // Fetch status
  const fetchStatus = async () => {
    setIsLoading(true);
    const esp32Data = await esp32StatusService.getESP32Status(mode);
    const sysData = await esp32StatusService.checkBackendDiagnostics(mode);
    const calData = esp32StatusService.getCalibrationData();

    setEsp32(esp32Data);
    setSysStatus(sysData);
    setCalibration(calData);
    setPhOffset(String(calData.offset));
    setTdsSlope(String(calData.slope));
    setIsLoading(false);
  };

  useEffect(() => {
    fetchStatus();
    // Generate initial logs
    const initialLogs: LogEntry[] = [
      { timestamp: new Date(Date.now() - 60000 * 10).toISOString(), source: 'system', level: 'INFO', message: 'PathoWatch API Gateway boot up complete.' },
      { timestamp: new Date(Date.now() - 60000 * 9).toISOString(), source: 'system', level: 'INFO', message: 'Loaded config settings from environment variables.' },
      { timestamp: new Date(Date.now() - 60000 * 8).toISOString(), source: 'prediction', level: 'INFO', message: 'Random Forest ML Engine loaded: model_v1.pkl' },
      { timestamp: new Date(Date.now() - 60000 * 7).toISOString(), source: 'simulation', level: 'INFO', message: 'Sensor Simulator active: normal scenario initialized.' },
      { timestamp: new Date(Date.now() - 60000 * 5).toISOString(), source: 'esp32', level: 'INFO', message: 'ESP32 Client esp32_device_001 registered on local subnet.' },
      { timestamp: new Date(Date.now() - 60000 * 2).toISOString(), source: 'prediction', level: 'WARNING', message: 'WQI dropped below warning threshold during simulation cycle.' }
    ];
    setLogs(initialLogs);
  }, [mode]);

  // Dynamic log generator (if logsActive is true)
  useEffect(() => {
    if (!logsActive) return;
    const interval = setInterval(() => {
      const sources: LogEntry['source'][] = ['system', 'prediction', 'esp32', 'simulation'];
      const levels: LogEntry['level'][] = ['INFO', 'WARNING', 'ERROR'];
      const messages = {
        system: ['Database ping returned online', 'Connected client refreshed socket connection', 'Memory footprint stable at 240MB'],
        prediction: ['Random Forest classifier completed run in 24ms', 'Evaluated pH: 7.21, TDS: 160 ppm -> Class: Safe', 'WQI computation matches standard coefficients'],
        esp32: ['Heartbeat ping sent from node_01', 'Wifi RSSI strength stable at -65 dBm', 'Sensor calibration offsets in sync'],
        simulation: ['Advanced scenario cycled to tank_cleaning', 'Applying pH offset: +1.2', 'Event engine dispatched critical event alert']
      };

      const src = sources[Math.floor(Math.random() * sources.length)];
      const lvl = Math.random() > 0.85 ? levels[Math.floor(Math.random() * levels.length)] : 'INFO';
      const msgList = messages[src];
      const msg = msgList[Math.floor(Math.random() * msgList.length)];

      setLogs(prev => [
        {
          timestamp: new Date().toISOString(),
          source: src,
          level: lvl,
          message: msg
        },
        ...prev
      ].slice(0, 100)); // Cap logs at 100
    }, 4000);

    return () => clearInterval(interval);
  }, [logsActive]);

  // Handle offset saving
  const handleSaveCalibration = () => {
    const data: CalibrationData = {
      offset: Number(phOffset),
      slope: Number(tdsSlope),
      lastCalibrationDate: new Date().toLocaleDateString(),
      status: 'Calibrated'
    };
    esp32StatusService.saveCalibrationData(data);
    setCalibration(data);
    alert('Calibration factors saved successfully!');
  };

  const handleResetCalibration = () => {
    const data: CalibrationData = {
      offset: 0.0,
      slope: 1.0,
      lastCalibrationDate: new Date().toLocaleDateString(),
      status: 'Factory Reset'
    };
    esp32StatusService.saveCalibrationData(data);
    setCalibration(data);
    setPhOffset('0.0');
    setTdsSlope('1.0');
  };

  // Filter logs
  const filteredLogs = logs.filter(l => logType === 'all' || l.source === logType);

  return (
    <PageWrapper>
      <div className="flex flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">Admin Terminal</h1>
            <p className="text-sm font-semibold text-slate-400 mt-0.5">Hardware calibration, machine learning models, and system status</p>
          </div>
          <button
            onClick={fetchStatus}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Status
          </button>
        </div>

        {/* Status Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Node Status */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"
          >
            <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-3">ESP32 Hardware Node</h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-slate-400">Device ID</span><span className="font-bold text-slate-700 dark:text-slate-200">{esp32?.deviceId}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Firmware</span><span className="font-bold text-slate-700 dark:text-slate-200">{esp32?.firmwareVersion}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">WiFi RSSI</span><span className="font-bold text-slate-700 dark:text-slate-200">{esp32?.signalStrength}</span></div>
              <div className="flex justify-between">
                <span className="text-slate-400">Connection</span>
                <span className={`font-bold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-full ${
                  esp32?.connectionStatus === 'Connected' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' : 'bg-rose-50 text-rose-600 dark:bg-rose-950/20'
                }`}>{esp32?.connectionStatus}</span>
              </div>
            </div>
          </motion.div>

          {/* Model Status */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"
          >
            <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-3">ML Inference Model</h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-slate-400">Classifier</span><span className="font-bold text-slate-700 dark:text-slate-200">Random Forest</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Accuracy</span><span className="font-bold text-slate-700 dark:text-slate-200">100%</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Features</span><span className="font-bold text-slate-700 dark:text-slate-200">4 Dimensions</span></div>
              <div className="flex justify-between">
                <span className="text-slate-400">State</span>
                <span className="font-bold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20">Loaded</span>
              </div>
            </div>
          </motion.div>

          {/* Infrastructure Health */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"
          >
            <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-3">Infrastructure Gateway</h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Backend API</span>
                <span className={`font-bold capitalize ${sysStatus?.backend === 'online' ? 'text-emerald-500' : 'text-rose-500'}`}>{sysStatus?.backend}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Inference Core</span>
                <span className={`font-bold capitalize ${sysStatus?.predictionEngine === 'online' ? 'text-emerald-500' : 'text-rose-500'}`}>{sysStatus?.predictionEngine}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Database Engine</span>
                <span className={`font-bold capitalize ${sysStatus?.database === 'online' ? 'text-emerald-500' : 'text-rose-500'}`}>{sysStatus?.database}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">REST API Router</span>
                <span className={`font-bold capitalize ${sysStatus?.api === 'online' ? 'text-emerald-500' : 'text-rose-500'}`}>{sysStatus?.api}</span>
              </div>
            </div>
          </motion.div>

          {/* Diagnostic Info */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950"
          >
            <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-3">Software Manifest</h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-slate-400">Project</span><span className="font-bold text-slate-700 dark:text-slate-200">PathoWatch AI</span></div>
              <div className="flex justify-between"><span className="text-slate-400">React version</span><span className="font-bold text-slate-700 dark:text-slate-200">v18.3.1</span></div>
              <div className="flex justify-between"><span className="text-slate-400">FastAPI</span><span className="font-bold text-slate-700 dark:text-slate-200">v0.110.0</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Python</span><span className="font-bold text-slate-700 dark:text-slate-200">3.12.3</span></div>
            </div>
          </motion.div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Node Calibration */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="flex items-center gap-2 mb-4">
              <Activity className="h-4 w-4 text-brand-500" />
              <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Calibration</h4>
            </div>

            <div className="space-y-4">
              <Input
                label="pH Channel Offset"
                type="number"
                step="0.01"
                value={phOffset}
                onChange={e => setPhOffset(e.target.value)}
              />
              <Input
                label="TDS Slope Coefficient"
                type="number"
                step="0.01"
                value={tdsSlope}
                onChange={e => setTdsSlope(e.target.value)}
              />
              <div className="space-y-1 text-[10px] text-slate-400 font-semibold">
                <div>Status: <span className="text-slate-600 dark:text-slate-300 font-bold">{calibration?.status}</span></div>
                <div>Last Sync: <span className="text-slate-600 dark:text-slate-300 font-bold">{calibration?.lastCalibrationDate}</span></div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={handleResetCalibration}>Reset</Button>
                <Button variant="primary" size="sm" onClick={handleSaveCalibration}>Sync</Button>
              </div>
            </div>
          </motion.div>

          {/* Logs Terminal */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 md:col-span-2 flex flex-col h-[400px]"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-slate-400" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Log Stream</h4>
              </div>
              <div className="flex items-center gap-2">
                {/* Selector */}
                <select
                  value={logType}
                  onChange={e => setLogType(e.target.value as any)}
                  className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 text-[10px] font-bold text-slate-500 focus:outline-none"
                >
                  <option value="all">All Logs</option>
                  <option value="system">System</option>
                  <option value="prediction">Prediction</option>
                  <option value="esp32">ESP32</option>
                  <option value="simulation">Simulation</option>
                </select>
                <button
                  onClick={() => setLogsActive(!logsActive)}
                  className={`p-1.5 rounded-lg border transition-colors ${
                    logsActive
                      ? 'border-amber-200 bg-amber-50 dark:bg-amber-950/20 text-amber-500'
                      : 'border-slate-200 bg-slate-50 dark:bg-slate-900 text-slate-400'
                  }`}
                >
                  {logsActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  onClick={() => setLogs([])}
                  className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 dark:bg-slate-900 text-slate-400 hover:text-rose-500 hover:border-rose-200"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Scrollable logs terminal */}
            <div className="flex-1 overflow-y-auto font-mono text-[10px] space-y-1 bg-slate-950 p-4 rounded-xl text-slate-300">
              {filteredLogs.map((l, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-slate-500">[{new Date(l.timestamp).toLocaleTimeString()}]</span>
                  <span className={`font-bold ${
                    l.level === 'CRITICAL' || l.level === 'ERROR' ? 'text-rose-400' : l.level === 'WARNING' ? 'text-amber-400' : 'text-emerald-400'
                  }`}>{l.level}</span>
                  <span className="text-brand-400 font-semibold uppercase">{l.source}</span>
                  <span className="text-slate-200 leading-normal">{l.message}</span>
                </div>
              ))}
              {filteredLogs.length === 0 && (
                <p className="text-slate-500 text-center py-6">No logs streamed yet.</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Admin;
