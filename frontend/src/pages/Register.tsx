import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../components/Input';
import Button from '../components/Button';
import { Droplet } from 'lucide-react';
import { authService } from '../services/authService';
import { getApiErrorMessage } from '../services/apiClient';

export const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      await authService.register({ name, email, password });
      navigate('/login', {
        replace: true,
        state: { notice: 'Account created. Sign in with your new credentials.' }
      });
    } catch (registrationError) {
      setError(getApiErrorMessage(registrationError));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col items-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-lg shadow-brand-500/30">
            <Droplet className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-black tracking-tight text-slate-800 dark:text-white">Create Profile</h2>
          <p className="text-xs font-semibold text-slate-400">Join the PathoWatch Monitoring Network</p>
        </div>

        <form onSubmit={handleRegister} className="mt-8 space-y-4">
          <Input
            label="Full Name"
            type="text"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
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
            minLength={8}
            maxLength={100}
            autoComplete="new-password"
            required
          />

          {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

          <Button type="submit" isLoading={isLoading} className="w-full mt-2">
            Create Profile
          </Button>
        </form>

        <p className="mt-6 text-center text-xs font-semibold text-slate-500">
          Already registered?{' '}
          <Link to="/login" className="text-brand-500 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};
export default Register;
