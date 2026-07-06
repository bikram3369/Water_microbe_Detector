import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Activity, 
  Binary, 
  FileSpreadsheet, 
  AlertTriangle, 
  History, 
  LineChart, 
  BookOpen, 
  Info, 
  ShieldCheck, 
  Settings,
  X
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/sensors', label: 'Sensors Telemetry', icon: Activity },
    { to: '/prediction', label: 'AI Predictions', icon: Binary },
    { to: '/reports', label: 'Reports & Audits', icon: FileSpreadsheet },
    { to: '/alerts', label: 'Alerts Hub', icon: AlertTriangle },
    { to: '/history', label: 'Logs History', icon: History },
    { to: '/analytics', label: 'Deep Analytics', icon: LineChart },
    { to: '/awareness', label: 'Water Awareness', icon: BookOpen },
    { to: '/admin', label: 'Admin Terminal', icon: ShieldCheck },
    { to: '/settings', label: 'Settings', icon: Settings },
    { to: '/about', label: 'About App', icon: Info },
  ];

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed bottom-0 top-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 dark:border-slate-800 dark:bg-slate-950 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg text-slate-800 dark:text-white">Navigation</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Links */}
        <nav className="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => onClose()}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-brand-500 text-white shadow-md shadow-brand-500/10'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900/50 dark:hover:text-slate-250'
                  }`
                }
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {link.label}
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
};
export default Sidebar;
