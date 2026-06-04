import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 dark:bg-slate-950">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase text-brand">404</p>
        <h1 className="mt-2 text-3xl font-bold text-ink dark:text-slate-100">Page not found</h1>
        <p className="mt-2 text-muted dark:text-slate-400">The page you are looking for does not exist.</p>
        <Link className="btn-primary mt-6" to="/dashboard">
          Go to Dashboard
        </Link>
      </div>
    </main>
  );
}
