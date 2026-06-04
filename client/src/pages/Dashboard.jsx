import { ArrowRight, BriefcaseBusiness, CalendarClock, CircleCheckBig, ClipboardList, FileDown, Plus, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client.js';
import EmptyState from '../components/ui/EmptyState.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import { formatDate, formatDateTime } from '../utils/formatters.js';

const statConfig = [
  ['totalApplications', 'Total Applications', BriefcaseBusiness],
  ['Applied', 'Applied', ClipboardList],
  ['OA', 'Online Assessment', CalendarClock],
  ['Interview', 'Interviews', CalendarClock],
  ['Rejected', 'Rejected', XCircle],
  ['Offer', 'Offers', CircleCheckBig]
];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/analytics')
      .then(({ data: response }) => setData(response.analytics))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = async () => {
    try {
      const response = await api.get('/jobs/export/csv', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'trackhire-applications.csv';
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (loading) {
    return <div className="h-80 animate-pulse rounded-lg bg-white dark:bg-slate-900" />;
  }

  const stats = data?.dashboardStats || {};

  return (
    <div className="grid gap-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statConfig.map(([key, label, Icon]) => (
          <div key={key} className="card p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm text-muted dark:text-slate-400">{label}</p>
                <p className="mt-2 text-3xl font-bold">{stats[key] || 0}</p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-surface text-brand dark:bg-slate-900">
                <Icon size={22} />
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <button className="btn-primary justify-between p-4" onClick={() => navigate('/jobs?new=true')}>
          <span className="flex items-center gap-2">
            <Plus size={18} />
            Add Application
          </span>
          <ArrowRight size={18} />
        </button>
        <button className="btn-secondary justify-between p-4" onClick={exportCsv}>
          <span className="flex items-center gap-2">
            <FileDown size={18} />
            Export CSV
          </span>
          <ArrowRight size={18} />
        </button>
        <Link className="btn-secondary justify-between p-4" to="/analytics">
          <span className="flex items-center gap-2">
            <BriefcaseBusiness size={18} />
            View Analytics
          </span>
          <ArrowRight size={18} />
        </Link>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="card">
          <div className="border-b border-line px-5 py-4 dark:border-slate-800">
            <h2 className="font-semibold">Recent Applications</h2>
          </div>
          <div className="divide-y divide-line dark:divide-slate-800">
            {data?.recentApplications?.length ? (
              data.recentApplications.map((job) => (
                <Link key={job._id} to={`/jobs/${job._id}`} className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-surface dark:hover:bg-slate-900">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{job.company}</p>
                    <p className="truncate text-sm text-muted dark:text-slate-400">{job.jobTitle}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <StatusBadge status={job.status} />
                    <span className="hidden text-sm text-muted sm:inline dark:text-slate-400">{formatDate(job.appliedDate)}</span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="p-5">
                <EmptyState title="No applications yet" description="Create your first application to populate the dashboard." />
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="border-b border-line px-5 py-4 dark:border-slate-800">
            <h2 className="font-semibold">Upcoming Interviews</h2>
          </div>
          <div className="divide-y divide-line dark:divide-slate-800">
            {data?.upcomingInterviews?.length ? (
              data.upcomingInterviews.map((job) => (
                <div key={job._id} className="px-5 py-4">
                  <p className="font-semibold">{job.company}</p>
                  <p className="text-sm text-muted dark:text-slate-400">{job.jobTitle}</p>
                  <p className="mt-2 text-sm font-medium text-brand">{formatDateTime(job.interviewDate)}</p>
                </div>
              ))
            ) : (
              <p className="px-5 py-6 text-sm text-muted dark:text-slate-400">No interviews scheduled.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
