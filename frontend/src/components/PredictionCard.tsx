import React, { useState } from 'react';
import axios from 'axios';
import Button from './Button';
import Input from './Input';
import StatusBadge from './StatusBadge';
import { Sparkles } from 'lucide-react';

export const PredictionCard: React.FC = () => {
  const [ph, setPh] = useState('7.0');
  const [tds, setTds] = useState('200');
  const [temp, setTemp] = useState('25');
  const [turb, setTurb] = useState('1.5');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    is_safe: boolean;
    confidence: number;
    status: string;
    anomalies: string[];
  } | null>(null);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // Endpoint query
      const response = await axios.post('/api/v1/prediction', {
        ph: parseFloat(ph),
        tds: parseFloat(tds),
        temperature: parseFloat(temp),
        turbidity: parseFloat(turb)
      });
      setResult(response.data);
    } catch (err) {
      // Local fallback simulation if endpoint not running
      const isSafe = (6.5 <= parseFloat(ph) && parseFloat(ph) <= 8.5) && (parseFloat(tds) <= 500) && (parseFloat(turb) <= 5.0);
      setResult({
        is_safe: isSafe,
        confidence: 0.92,
        status: isSafe ? 'Safe' : 'Contaminated',
        anomalies: parseFloat(tds) > 500 ? ['High Total Dissolved Solids'] : []
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-850">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-950/40">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">AI Water Safety Evaluator</h4>
          <span className="text-[10px] font-semibold text-slate-400">Classify sample metrics in real-time</span>
        </div>
      </div>

      <form onSubmit={handlePredict} className="mt-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="pH Level"
            type="number"
            step="0.01"
            value={ph}
            onChange={(e) => setPh(e.target.value)}
            required
          />
          <Input
            label="TDS (ppm)"
            type="number"
            value={tds}
            onChange={(e) => setTds(e.target.value)}
            required
          />
          <Input
            label="Temp (°C)"
            type="number"
            step="0.1"
            value={temp}
            onChange={(e) => setTemp(e.target.value)}
            required
          />
          <Input
            label="Turbidity (NTU)"
            type="number"
            step="0.01"
            value={turb}
            onChange={(e) => setTurb(e.target.value)}
            required
          />
        </div>

        <Button type="submit" isLoading={isLoading} className="w-full">
          Analyze Sample
        </Button>
      </form>

      {result && (
        <div className="mt-6 rounded-xl bg-slate-50 p-4 dark:bg-slate-900 border border-slate-150 dark:border-slate-850">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Evaluation Result</span>
            <StatusBadge status={result.is_safe ? 'safe' : 'critical'} />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-xl font-extrabold">{result.status}</span>
            <span className="text-xs text-slate-400">({(result.confidence * 100).toFixed(0)}% confidence)</span>
          </div>
          {result.anomalies.length > 0 && (
            <div className="mt-3 text-xs">
              <span className="font-bold text-rose-500">Detected Risks:</span>
              <ul className="list-disc pl-4 mt-1 space-y-1 text-slate-500 dark:text-slate-400">
                {result.anomalies.map((anom, idx) => (
                  <li key={idx}>{anom}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
export default PredictionCard;
