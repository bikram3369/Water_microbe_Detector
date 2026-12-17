import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BellRing, ShieldCheck, Wrench, ShieldAlert, Cpu, Activity, Clock } from 'lucide-react';
import { AlertHistoryItem } from '../../services/alertsService';

interface AlertDetailsPanelProps {
  alert: AlertHistoryItem | null;
  onClose: () => void;
}

export const AlertDetailsPanel: React.FC<AlertDetailsPanelProps> = ({ alert, onClose }) => {
  if (!alert) return null;

  const isResolved = alert.status_state === 'resolved';

  // Compute a WQI score approximation for this alert value
  let wqi = 85;
  let recommendations: string[] = ['Regular check recommended.'];
  let healthRisks: string[] = ['No immediate health risks detected.'];

  if (alert.parameter === 'pH Balance') {
    if (alert.value < 6.5) {
      wqi = 48;
      recommendations = ['Neutralize acidity using soda ash buffer', 'Adjust lime dosage'];
      healthRisks = ['Acidic water may corrode copper pipes causing gastrointestinal issues'];
    } else {
      wqi = 58;
      recommendations = ['Aerate to reduce carbon dioxide levels', 'Acid injection treatment'];
      healthRisks = ['High pH can reduce disinfection efficiency and irritate eyes/skin'];
    }
  } else if (alert.parameter === 'Total Dissolved Solids') {
    wqi = 45;
    recommendations = ['Initiate reverse osmosis filtration', 'Check source for agricultural runoff'];
    healthRisks = ['High mineral content can lead to kidney stones or water hardness complications'];
  } else if (alert.parameter === 'Turbidity') {
    wqi = 52;
    recommendations = ['Add alum coagulant to foster flocculation', 'Backwash sand filters'];
    healthRisks = ['Particulate matter can shelter pathogens from chlorine treatment'];
  } else if (alert.parameter === 'Temperature') {
    wqi = 72;
    recommendations = ['Cool sample if storage temperature is critical', 'Shade water collection basin'];
    healthRisks = ['Warm temperatures promote rapid microbial growth'];
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950 backdrop-blur-xs"
        />

        {/* Panel */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full max-w-md bg-white dark:bg-slate-950 h-full p-6 shadow-2xl flex flex-col gap-6 overflow-y-auto border-l border-slate-200 dark:border-slate-800"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-900 pb-4">
            <div className="flex items-center gap-2">
              <BellRing className={`h-5 w-5 ${alert.severity === 'critical' ? 'text-rose-500' : 'text-amber-500'}`} />
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Alert Details</h3>
            </div>
            <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Alert Message Summary */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-900/50 p-4 border border-slate-100 dark:border-slate-900">
            <span className={`inline-block font-extrabold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider mb-2 ${
              isResolved ? 'bg-emerald-50 text-emerald-600' :
              alert.severity === 'critical' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
            }`}>
              {alert.status_state}
            </span>
            <h4 className="text-sm font-extrabold text-slate-800 dark:text-white leading-snug">{alert.message}</h4>
            <p className="text-[10px] text-slate-400 mt-1 font-semibold flex items-center gap-1">
              <Clock className="h-3 w-3" /> {new Date(alert.timestamp).toLocaleString()}
            </p>
          </div>

          {/* Parameter details */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-2.5">
              <span className="text-[9px] font-bold text-slate-400 block uppercase">Parameter</span>
              <span className="font-extrabold text-slate-800 dark:text-white block mt-0.5">{alert.parameter}</span>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-2.5">
              <span className="text-[9px] font-bold text-slate-400 block uppercase">Current Value</span>
              <span className="font-extrabold text-slate-800 dark:text-white block mt-0.5">{alert.value}</span>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-2.5">
              <span className="text-[9px] font-bold text-slate-400 block uppercase">Safe Boundary</span>
              <span className="font-extrabold text-slate-800 dark:text-white block mt-0.5">{alert.threshold_limit}</span>
            </div>
          </div>

          {/* AI Predictor & WQI Assessment */}
          <div className="border-t border-slate-100 dark:border-slate-900 pt-4 space-y-4">
            <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Quality Assessment</h5>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-100 dark:border-slate-900 p-4">
                <span className="text-[9px] font-bold text-slate-400 uppercase">WQI Level</span>
                <span className="text-xl font-extrabold text-slate-850 dark:text-white block mt-1">{wqi}/100</span>
              </div>
              <div className="rounded-2xl border border-slate-100 dark:border-slate-900 p-4">
                <span className="text-[9px] font-bold text-slate-400 uppercase">Status Recommendation</span>
                <span className={`text-sm font-bold block mt-1 ${wqi >= 75 ? 'text-emerald-500' : wqi >= 50 ? 'text-amber-500' : 'text-rose-500'}`}>
                  {wqi >= 75 ? 'Safe / Clean' : wqi >= 50 ? 'Warning / Substandard' : 'Contaminated'}
                </span>
              </div>
            </div>
          </div>

          {/* Guidelines / Action steps */}
          <div className="space-y-4 border-t border-slate-100 dark:border-slate-900 pt-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 flex-shrink-0">
                <Wrench className="h-4 w-4" />
              </div>
              <div className="text-xs">
                <h5 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-[9px] mb-1">Purification Recommendations</h5>
                <ul className="list-disc pl-4 space-y-1 text-slate-500 dark:text-slate-400 font-semibold">
                  {recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                </ul>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 dark:bg-rose-950/20 text-rose-500 flex-shrink-0">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <div className="text-xs">
                <h5 className="font-bold text-rose-800 uppercase tracking-wider text-[9px] mb-1">Exposure Health Risks</h5>
                <p className="text-slate-500 dark:text-slate-400 font-semibold">{healthRisks[0]}</p>
              </div>
            </div>
          </div>

          {/* Node Diagnostics */}
          <div className="border-t border-slate-100 dark:border-slate-900 pt-4 space-y-2">
            <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Device Status Diagnostics</h5>
            <div className="flex justify-between items-center text-xs border-b border-slate-50 dark:border-slate-900 pb-2">
              <span className="text-slate-400 font-semibold flex items-center gap-1.5"><Cpu className="h-3.5 w-3.5" /> Processor Node</span>
              <span className="font-bold text-slate-850 dark:text-slate-350">ESP32 DevKit V1</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400 font-semibold flex items-center gap-1.5"><Activity className="h-3.5 w-3.5" /> Sensor Link</span>
              <span className="font-bold text-emerald-500 flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Operational</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
export default AlertDetailsPanel;
