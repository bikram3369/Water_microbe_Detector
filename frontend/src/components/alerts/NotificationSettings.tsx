import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Mail, MessageSquare, Smartphone } from 'lucide-react';

interface NotificationSetting {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  enabled: boolean;
}

export const NotificationSettings: React.FC = () => {
  const [settings, setSettings] = useState<NotificationSetting[]>([
    { id: 'push', label: 'Push Notifications', description: 'In-app browser push alerts for critical events', icon: Bell, enabled: true },
    { id: 'email', label: 'Email Alerts', description: 'Send alert digest to registered email address', icon: Mail, enabled: false },
    { id: 'sms', label: 'SMS Alerts', description: 'Text message for critical threshold breaches', icon: MessageSquare, enabled: false },
    { id: 'mobile', label: 'Mobile App Alerts', description: 'PathoWatch mobile companion notifications', icon: Smartphone, enabled: true },
  ]);

  const toggle = (id: string) => {
    setSettings(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-900 pb-4 mb-5">
        <Bell className="h-4 w-4 text-brand-500" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Notification Settings</h4>
        <span className="ml-auto text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/20 uppercase tracking-wider">UI Preview Only</span>
      </div>

      <div className="space-y-4">
        {settings.map(s => {
          const Icon = s.icon;
          return (
            <div key={s.id} className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg ${s.enabled ? 'bg-brand-50 dark:bg-brand-950/20 text-brand-500' : 'bg-slate-50 dark:bg-slate-900 text-slate-400'} transition-colors`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-white leading-tight">{s.label}</p>
                  <p className="text-[10px] font-semibold text-slate-400 mt-0.5">{s.description}</p>
                </div>
              </div>

              {/* Toggle Switch */}
              <button
                onClick={() => toggle(s.id)}
                className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${s.enabled ? 'bg-brand-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                role="switch"
                aria-checked={s.enabled}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${s.enabled ? 'translate-x-4' : 'translate-x-0'}`}
                />
              </button>
            </div>
          );
        })}
      </div>

      <p className="mt-5 text-[10px] font-semibold text-slate-400 border-t border-slate-100 dark:border-slate-900 pt-4">
        ⓘ These settings are for UI demonstration. Backend webhook and push-notification integration is planned for the ESP32 live data sprint.
      </p>
    </motion.div>
  );
};
export default NotificationSettings;
