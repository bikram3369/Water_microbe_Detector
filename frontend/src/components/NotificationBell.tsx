import React, { useState } from 'react';
import { Bell, AlertTriangle } from 'lucide-react';

export const NotificationBell: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const notifications = [
    { id: '1', msg: 'Acidic readings detected in Tank A', time: '10m ago', unread: true },
    { id: '2', msg: 'System report ready for download', time: '1h ago', unread: false },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-900"
      >
        <Bell className="h-5 w-5" />
        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent-rose"></span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
            <span className="font-bold text-sm">Notifications</span>
            <button className="text-xs text-brand-500 hover:underline">Mark all read</button>
          </div>
          <div className="mt-2 space-y-2">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`flex gap-3 rounded-xl p-2.5 transition-colors ${
                  notif.unread ? 'bg-brand-50/50 dark:bg-brand-950/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                }`}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-amber-500 dark:bg-amber-950/40">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold">{notif.msg}</p>
                  <span className="text-[10px] text-slate-400">{notif.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default NotificationBell;
