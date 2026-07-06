import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 dark:bg-amber-950/40">
        <HelpCircle className="h-10 w-10 animate-bounce" />
      </div>
      <h2 className="mt-6 text-2xl font-black text-slate-800 dark:text-white">Page Not Found</h2>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">The page you are looking for does not exist or has been relocated.</p>
      <Link to="/dashboard" className="mt-6 text-sm font-bold text-brand-500 hover:underline">
        Back to Dashboard
      </Link>
    </div>
  );
};
export default NotFound;
