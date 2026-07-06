import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../components/Input';
import Button from '../components/Button';
import { Droplet } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      localStorage.setItem('token', 'mock_jwt_token');
      setIsLoading(false);
      navigate('/dashboard');
    }, 1000);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col items-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-lg shadow-brand-500/30">
            <Droplet className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-black tracking-tight text-slate-800 dark:text-white">PathoWatch AI</h2>
          <p className="text-xs font-semibold text-slate-400">Smart Water Quality Monitoring</p>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-4">
          <Input
            label="Email address"
            type="email"
            placeholder="operator@pathowatch.ai"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" className="rounded border-slate-300 text-brand-500 focus:ring-brand-500" />
              Remember me
            </label>
            <a href="#" className="text-brand-500 hover:underline">Forgot password?</a>
          </div>

          <Button type="submit" isLoading={isLoading} className="w-full mt-2">
            Sign In
          </Button>
        </form>

        <p className="mt-6 text-center text-xs font-semibold text-slate-500">
          Don't have an operator profile?{' '}
          <Link to="/register" className="text-brand-500 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};
export default Login;
