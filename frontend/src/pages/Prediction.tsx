import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import PageWrapper from '../layout/PageWrapper';
import { useSensorContext } from '../contexts/SensorContext';
import { SensorReading } from '../types/sensor';
import { PredictionResult } from '../types/prediction';

// Sub-components
import PredictionForm from '../components/prediction/PredictionForm';
import PredictionResultCard from '../components/prediction/PredictionResultCard';
import PipelineVisualization from '../components/prediction/PipelineVisualization';
import ModelInfoCard from '../components/prediction/ModelInfoCard';
import PredictionHistory from '../components/prediction/PredictionHistory';
import RecommendationCard from '../components/RecommendationCard';
import HealthRiskCard from '../components/HealthRiskCard';

interface HistoryEntry {
  id: string;
  ph: number;
  tds: number;
  temperature: number;
  turbidity: number;
  prediction: PredictionResult;
}

export const Prediction: React.FC = () => {
  const { predictionProvider } = useSensorContext();

  // Form state
  const [ph, setPh] = useState('7.0');
  const [tds, setTds] = useState('200');
  const [temp, setTemp] = useState('25');
  const [turb, setTurb] = useState('1.5');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Result state
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const phVal = parseFloat(ph);
    const tdsVal = parseFloat(tds);
    const tempVal = parseFloat(temp);
    const turbVal = parseFloat(turb);

    if (isNaN(phVal) || phVal < 0 || phVal > 14) newErrors.ph = 'pH must be 0–14';
    if (isNaN(tdsVal) || tdsVal < 0) newErrors.tds = 'TDS must be ≥ 0';
    if (isNaN(tempVal) || tempVal < 0 || tempVal > 100) newErrors.temp = 'Temperature must be 0–100°C';
    if (isNaN(turbVal) || turbVal < 0) newErrors.turb = 'Turbidity must be ≥ 0';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const reading: SensorReading = {
        ph: parseFloat(ph),
        tds: parseFloat(tds),
        temperature: parseFloat(temp),
        turbidity: parseFloat(turb),
        sensor_id: 'manual_input',
        timestamp: new Date().toISOString()
      };

      const prediction = await predictionProvider.getPrediction(reading);
      setResult(prediction);

      // Append to session history
      setHistory(prev => [{
        id: `pred_${Date.now()}`,
        ph: reading.ph,
        tds: reading.tds,
        temperature: reading.temperature,
        turbidity: reading.turbidity,
        prediction
      }, ...prev].slice(0, 20)); // Keep last 20
    } catch (err) {
      console.error('Prediction failed:', err);
    } finally {
      setIsLoading(false);
    }
  }, [ph, tds, temp, turb, predictionProvider]);

  // Transform prediction data for recommendation and health risk cards
  const recommendationActions = result?.recommendations.map((rec, idx) => {
    const splitIndex = rec.indexOf(':');
    return {
      id: `rec_${idx}`,
      task: splitIndex !== -1 ? rec.substring(0, splitIndex) : 'Treatment Action',
      description: splitIndex !== -1 ? rec.substring(splitIndex + 1).trim() : rec
    };
  }) || [];

  const healthHazards = result?.possible_health_risks.map((risk) => {
    const splitIndex = risk.indexOf(':');
    return {
      name: splitIndex !== -1 ? risk.substring(0, splitIndex) : 'Exposure Warning',
      level: (result.water_quality_index < 40 ? 'high' : result.water_quality_index < 75 ? 'moderate' : 'negligible') as 'high' | 'moderate' | 'negligible',
      implication: splitIndex !== -1 ? risk.substring(splitIndex + 1).trim() : risk
    };
  }) || [];

  const overallRisk = result
    ? (result.water_quality_index >= 90 ? 'low' : result.water_quality_index >= 60 ? 'moderate' : 'severe') as 'low' | 'moderate' | 'severe'
    : 'low' as const;

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">
            AI Predictions
          </h1>
          <p className="text-sm font-semibold text-slate-400">
            Classify water samples using the PathoWatch Random Forest classifier
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column — Form + Results */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <PredictionForm
              ph={ph} tds={tds} temp={temp} turb={turb}
              onPhChange={setPh} onTdsChange={setTds} onTempChange={setTemp} onTurbChange={setTurb}
              onSubmit={handleSubmit}
              isLoading={isLoading}
              errors={errors}
            />

            {/* Result section */}
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-6"
              >
                <PredictionResultCard prediction={result} />

                <div className="grid gap-6 sm:grid-cols-2">
                  <RecommendationCard
                    category="Filtration Action Log"
                    actions={recommendationActions}
                    urgency={result.water_quality_index < 50 ? 'high' : 'normal'}
                  />
                  {healthHazards.length > 0 && (
                    <HealthRiskCard
                      hazards={healthHazards}
                      overallRiskLevel={overallRisk}
                    />
                  )}
                </div>
              </motion.div>
            )}

            {/* Session History */}
            <PredictionHistory
              entries={history}
              onClear={() => setHistory([])}
            />
          </div>

          {/* Right Column — Pipeline + Model Info */}
          <div className="flex flex-col gap-6">
            <PipelineVisualization />
            <ModelInfoCard />
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Prediction;
