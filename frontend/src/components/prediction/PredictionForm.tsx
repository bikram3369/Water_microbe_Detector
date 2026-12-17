import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, FlaskConical, Droplet, Zap, Thermometer, Eye } from 'lucide-react';
import Input from '../Input';

interface PredictionFormProps {
  ph: string;
  tds: string;
  temp: string;
  turb: string;
  onPhChange: (v: string) => void;
  onTdsChange: (v: string) => void;
  onTempChange: (v: string) => void;
  onTurbChange: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
  errors: Record<string, string>;
}

interface PresetConfig {
  label: string;
  ph: string;
  tds: string;
  temp: string;
  turb: string;
  color: string;
}

const PRESETS: PresetConfig[] = [
  { label: 'Excellent', ph: '7.2', tds: '120', temp: '22', turb: '0.5', color: 'bg-emerald-500 hover:bg-emerald-600' },
  { label: 'Good', ph: '7.8', tds: '280', temp: '24', turb: '1.2', color: 'bg-teal-500 hover:bg-teal-600' },
  { label: 'Moderate', ph: '6.8', tds: '380', temp: '28', turb: '3.5', color: 'bg-amber-500 hover:bg-amber-600' },
  { label: 'Poor', ph: '5.8', tds: '620', temp: '32', turb: '6.0', color: 'bg-orange-500 hover:bg-orange-600' },
  { label: 'Dangerous', ph: '4.5', tds: '900', temp: '38', turb: '12.0', color: 'bg-rose-500 hover:bg-rose-600' },
];

export const PredictionForm: React.FC<PredictionFormProps> = ({
  ph, tds, temp, turb,
  onPhChange, onTdsChange, onTempChange, onTurbChange,
  onSubmit, isLoading, errors
}) => {
  const applyPreset = (preset: PresetConfig) => {
    onPhChange(preset.ph);
    onTdsChange(preset.tds);
    onTempChange(preset.temp);
    onTurbChange(preset.turb);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-900">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-950/20">
          <FlaskConical className="h-5 w-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">Water Sample Analysis</h4>
          <span className="text-[10px] font-semibold text-slate-400">Enter parameters or select a preset below</span>
        </div>
      </div>

      {/* Preset Buttons */}
      <div className="mt-4">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quick Presets</span>
        <div className="flex flex-wrap gap-2 mt-2">
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`${preset.color} text-white text-[10px] font-bold px-3 py-1.5 rounded-lg uppercase tracking-wider transition-all shadow-sm hover:shadow-md`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <div className="absolute left-3 top-[30px] text-slate-400 z-10">
              <Droplet className="h-3.5 w-3.5" />
            </div>
            <Input
              label="pH Level"
              type="number"
              step="0.01"
              min="0"
              max="14"
              value={ph}
              onChange={(e) => onPhChange(e.target.value)}
              error={errors.ph}
              className="pl-8"
              required
            />
          </div>
          <div className="relative">
            <div className="absolute left-3 top-[30px] text-slate-400 z-10">
              <Zap className="h-3.5 w-3.5" />
            </div>
            <Input
              label="TDS (ppm)"
              type="number"
              step="1"
              min="0"
              value={tds}
              onChange={(e) => onTdsChange(e.target.value)}
              error={errors.tds}
              className="pl-8"
              required
            />
          </div>
          <div className="relative">
            <div className="absolute left-3 top-[30px] text-slate-400 z-10">
              <Thermometer className="h-3.5 w-3.5" />
            </div>
            <Input
              label="Temperature (°C)"
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={temp}
              onChange={(e) => onTempChange(e.target.value)}
              error={errors.temp}
              className="pl-8"
              required
            />
          </div>
          <div className="relative">
            <div className="absolute left-3 top-[30px] text-slate-400 z-10">
              <Eye className="h-3.5 w-3.5" />
            </div>
            <Input
              label="Turbidity (NTU)"
              type="number"
              step="0.01"
              min="0"
              value={turb}
              onChange={(e) => onTurbChange(e.target.value)}
              error={errors.turb}
              className="pl-8"
              required
            />
          </div>
        </div>

        <motion.button
          type="submit"
          disabled={isLoading}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/20 transition-all hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
              />
              Classifying...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" /> Run AI Prediction
            </>
          )}
        </motion.button>
      </form>
    </motion.div>
  );
};
export default PredictionForm;
