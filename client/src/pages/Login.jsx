import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from '../components/auth/AuthShell.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await login(form);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to manage your job search pipeline.">
      <form className="grid gap-4" onSubmit={submit}>
        <label className="grid gap-1.5">
          <span className="label">Email</span>
          <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </label>
        <label className="grid gap-1.5">
          <span className="label">Password</span>
          <div className="relative">
            <input
              className="input pr-11"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 rounded-md p-2 text-muted -translate-y-1/2 hover:bg-surface dark:hover:bg-slate-800"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>
        <button type="submit" className="btn-primary mt-2 w-full" disabled={loading}>
          {loading ? 'Signing in' : 'Login'}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted dark:text-slate-400">
        New to TrackHire?{' '}
        <Link className="font-semibold text-brand" to="/register">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
