import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-slate-200 bg-white py-4 px-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <span>&copy; {new Date().getFullYear()} PathoWatch AI. All rights reserved.</span>
        <div className="flex gap-4">
          <a href="#" className="hover:text-slate-800 dark:hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-slate-800 dark:hover:text-white transition-colors">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
