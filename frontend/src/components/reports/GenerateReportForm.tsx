import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PlusCircle, Calendar } from 'lucide-react';
import Button from '../Button';
import Select from '../Select';
import Input from '../Input';
import { ReportMetadata } from '../../types/report';

interface GenerateReportFormProps {
  onGenerate: (range: ReportMetadata['timeRange'], dates?: { start: string; end: string }) => void;
  isLoading: boolean;
}

export const GenerateReportForm: React.FC<GenerateReportFormProps> = ({ onGenerate, isLoading }) => {
  const [range, setRange] = useState<ReportMetadata['timeRange']>('latest');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const rangeOptions = [
    { value: 'latest', label: 'Latest Reading Only' },
    { value: 'hour', label: 'Last Hour' },
    { value: 'today', label: 'Today (24 Hours)' },
    { value: 'week', label: 'Last 7 Days' },
    { value: 'month', label: 'Last 30 Days' },
    { value: 'custom', label: 'Custom Date Range' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (range === 'custom') {
      onGenerate(range, { start: startDate, end: endDate });
    } else {
      onGenerate(range);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-900 mb-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-55 text-brand-500 dark:bg-brand-950/20">
          <PlusCircle className="h-5 w-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">Generate Water Quality Report</h4>
          <span className="text-[10px] font-semibold text-slate-400">Select a time period to analyze parameters</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Select
          label="Time Range"
          options={rangeOptions}
          value={range}
          onChange={(e) => setRange(e.target.value as ReportMetadata['timeRange'])}
        />

        {range === 'custom' && (
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
            <Input
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>
        )}

        <Button type="submit" isLoading={isLoading} className="w-full">
          <Calendar className="h-4 w-4 mr-2" /> Generate Report
        </Button>
      </form>
    </motion.div>
  );
};
export default GenerateReportForm;
