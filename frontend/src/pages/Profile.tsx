import React from 'react';
import PageWrapper from '../layout/PageWrapper';
import { User, Mail, Shield, Calendar } from 'lucide-react';

export const Profile: React.FC = () => {
  const user = {
    name: 'Primary System Operator',
    email: 'operator@pathowatch.ai',
    role: 'Administrator',
    joined: 'July 2026',
  };

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white sm:text-3xl">Operator Profile</h1>
          <p className="text-sm font-semibold text-slate-400">View and update your monitoring credentials</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 max-w-xl">
          <div className="flex items-center gap-4 border-b border-slate-100 pb-6 dark:border-slate-900">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-brand-650 dark:bg-brand-950/40">
              <User className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 dark:text-white leading-tight">{user.name}</h3>
              <p className="text-xs font-semibold text-slate-400 mt-1">{user.role}</p>
            </div>
          </div>

          <div className="mt-6 space-y-4 text-sm font-semibold">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-slate-400" />
              <div>
                <p className="text-[10px] text-slate-450 uppercase">Email Address</p>
                <p className="text-slate-800 dark:text-white">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-slate-400" />
              <div>
                <p className="text-[10px] text-slate-450 uppercase">Security Role</p>
                <p className="text-slate-800 dark:text-white">{user.role}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-slate-400" />
              <div>
                <p className="text-[10px] text-slate-450 uppercase">Account Created</p>
                <p className="text-slate-800 dark:text-white">{user.joined}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Profile;
