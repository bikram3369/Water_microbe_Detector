import React from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert } from 'lucide-react';
import HealthRiskCard from '../HealthRiskCard';
import { PredictionResult } from '../../types/prediction';

interface HealthRiskPanelProps {
  prediction: PredictionResult;
}

export const HealthRiskPanel: React.FC<HealthRiskPanelProps> = ({ prediction }) => {
  // Parse health risks lists
  const hazards = prediction.possible_health_risks.map((risk) => {
    const splitIndex = risk.indexOf(':');
    const name = splitIndex !== -1 ? risk.substring(0, splitIndex) : 'Exposure Warning';
    const implication = splitIndex !== -1 ? risk.substring(splitIndex + 1).trim() : risk;
    return {
      name,
      level: (prediction.water_quality_index < 40 ? 'high' : prediction.water_quality_index < 75 ? 'moderate' : 'negligible') as any,
      implication
    };
  });

  const overallRisk = prediction.water_quality_index >= 90 ? 'low' : prediction.water_quality_index >= 60 ? 'moderate' : 'severe';

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-3"
    >
      <div className="flex items-center gap-2 pb-2">
        <ShieldAlert className="h-4.5 w-4.5 text-rose-500" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Health Exposure Risks</h4>
      </div>

      <HealthRiskCard hazards={hazards} overallRiskLevel={overallRisk} />
    </motion.div>
  );
};
export default HealthRiskPanel;
