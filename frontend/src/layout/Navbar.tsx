import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { Sun, Moon, Bell, Menu, User, LogOut } from 'lucide-react';
import { authService } from '../services/authService';
import { getApiErrorMessage } from '../services/apiClient';

interface NavbarProps {
  onMenuClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const { theme, toggleTheme } = useTheme();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await authService.logout();
    } catch (error) {
      setLogoutError(getApiErrorMessage(error));
    } finally {
      navigate('/login', { replace: true });
    }
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80 sm:px-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200 lg:hidden"
          aria-label="Toggle menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="bg-gradient-to-r from-brand-500 to-accent-teal bg-clip-text text-xl font-bold tracking-tight text-transparent">
            PathoWatch AI
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {/* Notifications */}
        <button
          className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200"
          aria-label="View notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent-rose"></span>
        </button>

        {/* User Info */}
        <Link
          to="/profile"
          className="flex items-center gap-2 rounded-full p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200 sm:px-2 sm:py-1.5"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-brand-600 dark:bg-brand-950 dark:text-brand-300">
            <User className="h-4 w-4" />
          </div>
          <span className="hidden text-sm font-medium sm:block">Operator</span>
        </Link>
        <button
          onClick={() => void handleLogout()}
          className="rounded-full p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/30"
          aria-label="Sign out"
          title={logoutError || 'Sign out'}
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
};
export default Navbar;
