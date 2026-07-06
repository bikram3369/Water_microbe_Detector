import React from 'react';
import { motion } from 'framer-motion';
import { Settings } from 'lucide-react';
import RecommendationCard from '../RecommendationCard';
import { PredictionResult } from '../../types/prediction';

interface RecommendationPanelProps {
  prediction: PredictionResult;
}

export const RecommendationPanel: React.FC<RecommendationPanelProps> = ({ prediction }) => {
  // Convert array of string recommendations to Category / Actions
  const actions = prediction.recommendations.map((rec, idx) => {
    const splitIndex = rec.indexOf(':');
    const task = splitIndex !== -1 ? rec.substring(0, splitIndex) : 'Treatment Action';
    const description = splitIndex !== -1 ? rec.substring(splitIndex + 1).trim() : rec;
    return {
      id: `rec_${idx}`,
      task,
      description
    };
  });

  const isCritical = prediction.water_quality_index < 50;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-3"
    >
      <div className="flex items-center gap-2 pb-2">
        <Settings className="h-4.5 w-4.5 text-brand-500" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Purification Protocols</h4>
      </div>
      
      <div className="max-h-[300px] overflow-y-auto pr-1">
        <RecommendationCard
          category="Filtration Action Log"
          actions={actions}
          urgency={isCritical ? 'high' : 'normal'}
        />
      </div>
    </motion.div>
  );
};
export default RecommendationPanel;
