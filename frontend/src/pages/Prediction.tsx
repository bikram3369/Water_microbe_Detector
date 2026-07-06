import React from 'react';
import PageWrapper from '../layout/PageWrapper';
import PredictionCard from '../components/PredictionCard';

export const Prediction: React.FC = () => {
  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">AI Predictions</h1>
          <p className="text-sm font-semibold text-slate-400">Validate water samples using PathoWatch Machine Learning classifiers</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <PredictionCard />
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50/50 p-6 dark:border-slate-800 dark:bg-slate-900/50">
            <h4 className="font-bold text-sm">Model Specifications</h4>
            <div className="space-y-4 text-xs font-semibold">
              <div className="flex justify-between border-b border-slate-200/50 pb-2 dark:border-slate-850">
                <span className="text-slate-400">Classifier Algorithm</span>
                <span className="text-slate-800 dark:text-white">Random Forest (n=100)</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/50 pb-2 dark:border-slate-850">
                <span className="text-slate-400">Target Accuracy</span>
                <span className="text-slate-850 dark:text-slate-200">98.5%</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/50 pb-2 dark:border-slate-850">
                <span className="text-slate-400">Training Samples</span>
                <span className="text-slate-850 dark:text-slate-200">10,000+ simulated logs</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Our model evaluates complex chemical correlations (e.g. acidic temperature dependencies) to classify whether the water requires chlorine injection or heavy solids filtration.
            </p>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Prediction;
