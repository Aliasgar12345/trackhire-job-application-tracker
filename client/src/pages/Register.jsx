import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from '../components/auth/AuthShell.jsx';
import { useAuth } from '../hooks/useAuth.js';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create your workspace" subtitle="Track every application, interview, and outcome with clarity.">
      <form className="grid gap-4" onSubmit={submit}>
        <label className="grid gap-1.5">
          <span className="label">Name</span>
          <input className="input" name="name" value={form.name} onChange={update} required />
        </label>
        <label className="grid gap-1.5">
          <span className="label">Email</span>
          <input className="input" type="email" name="email" value={form.email} onChange={update} required />
        </label>
        <label className="grid gap-1.5">
          <span className="label">Password</span>
          <div className="relative">
            <input
              className="input pr-11"
              type={showPassword ? 'text' : 'password'}
              name="password"
              minLength={8}
              value={form.password}
              onChange={update}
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
          {loading ? 'Creating account' : 'Register'}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted dark:text-slate-400">
        Already have an account?{' '}
        <Link className="font-semibold text-brand" to="/login">
          Login
        </Link>
      </p>
    </AuthShell>
  );
}
