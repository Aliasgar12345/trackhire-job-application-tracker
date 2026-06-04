import { BriefcaseBusiness } from 'lucide-react';

export default function AuthShell({ title, subtitle, children }) {
  return (
    <main className="grid min-h-screen bg-surface lg:grid-cols-[1.05fr_0.95fr] dark:bg-slate-950">
      <section className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand text-white">
              <BriefcaseBusiness size={24} />
            </div>
            <div>
              <p className="text-xl font-bold text-ink dark:text-slate-100">TrackHire</p>
              <p className="text-sm text-muted dark:text-slate-400">Job Application Tracker</p>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-ink dark:text-slate-100">{title}</h1>
          <p className="mt-2 text-sm text-muted dark:text-slate-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>
      <section className="hidden border-l border-line bg-ink p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-200">Portfolio SaaS</p>
          <h2 className="mt-5 max-w-xl text-4xl font-bold leading-tight">
            Manage every role, deadline, interview, and offer from one focused workspace.
          </h2>
        </div>
        <div className="grid gap-4">
          {['Application pipeline', 'Interview reminders', 'Outcome analytics'].map((item) => (
            <div key={item} className="rounded-lg border border-white/15 bg-white/10 p-4">
              <p className="font-semibold">{item}</p>
              <p className="mt-1 text-sm text-slate-300">Built for repeatable, high-signal job search tracking.</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
