import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Area,
  AreaChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import api, { getErrorMessage } from '../api/client.js';
import { CHART_COLORS, STATUS_META } from '../constants/jobs.js';

const ChartEmpty = ({ label }) => (
  <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-line text-sm text-muted dark:border-slate-800 dark:text-slate-400">
    {label}
  </div>
);

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics')
      .then(({ data }) => setAnalytics(data.analytics))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-[520px] animate-pulse rounded-lg bg-white dark:bg-slate-900" />;
  }

  const statusData = analytics?.statusDistribution?.filter((item) => item.count > 0) || [];
  const allStatusData = analytics?.statusDistribution || [];
  const stats = analytics?.dashboardStats || {};
  const activePipeline = (stats.Applied || 0) + (stats.OA || 0) + (stats.Interview || 0);
  const hasApplications = Boolean(stats.totalApplications);
  const conversionData = [
    { name: 'Interview Rate', value: analytics?.interviewRate || 0, fill: '#146c94' },
    { name: 'Offer Rate', value: analytics?.offerRate || 0, fill: '#2f9e7e' },
    { name: 'Rejected', value: analytics?.rejectionRate || 0, fill: '#dc2626' }
  ];
  const topCompanies = analytics?.topCompanies || [];
  const funnelData = analytics?.pipelineFunnel || [];
  const velocity = analytics?.applicationVelocity || {};

  return (
    <div className="grid gap-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="card p-5">
          <p className="text-sm text-muted dark:text-slate-400">Total Applications</p>
          <p className="mt-2 text-4xl font-bold">{stats.totalApplications || 0}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-muted dark:text-slate-400">Active Pipeline</p>
          <p className="mt-2 text-4xl font-bold">{activePipeline}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-muted dark:text-slate-400">Interview Rate</p>
          <p className="mt-2 text-4xl font-bold">{analytics?.interviewRate || 0}%</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-muted dark:text-slate-400">Offer Rate</p>
          <p className="mt-2 text-4xl font-bold">{analytics?.offerRate || 0}%</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-muted dark:text-slate-400">Last 30 Days</p>
          <p className="mt-2 text-4xl font-bold">{velocity.last30Days || 0}</p>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="card p-5">
          <div className="mb-4">
            <h2 className="font-semibold">Applications by Month</h2>
            <p className="text-sm text-muted dark:text-slate-400">Last 12 months</p>
          </div>
          <div className="h-80">
            {hasApplications ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.applicationsByMonth || []} margin={{ left: -18, right: 12, top: 12, bottom: 8 }}>
                  <defs>
                    <linearGradient id="applicationsGradient" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="5%" stopColor="#146c94" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#146c94" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d9e1e7" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="count" stroke="#146c94" strokeWidth={3} fill="url(#applicationsGradient)" />
                  <Line type="monotone" dataKey="count" stroke="#146c94" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmpty label="Add applications to see monthly trends." />
            )}
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4">
            <h2 className="font-semibold">Status Distribution</h2>
            <p className="text-sm text-muted dark:text-slate-400">Current pipeline mix</p>
          </div>
          <div className="h-72">
            {statusData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="count" nameKey="status" innerRadius={55} outerRadius={95} paddingAngle={3}>
                    {statusData.map((entry, index) => (
                      <Cell key={entry.status} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmpty label="No status data yet." />
            )}
          </div>
          <div className="mt-4 grid gap-2">
            {(analytics?.statusDistribution || []).map((item, index) => (
              <div key={item.status} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
                  {item.status}
                </span>
                <span className="font-semibold">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <div className="card p-5">
          <div className="mb-4">
            <h2 className="font-semibold">Applications by Status</h2>
            <p className="text-sm text-muted dark:text-slate-400">Count across each stage</p>
          </div>
          <div className="h-80">
            {hasApplications ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={allStatusData} margin={{ left: -18, right: 12, top: 12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d9e1e7" />
                  <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {allStatusData.map((entry, index) => (
                      <Cell key={entry.status} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmpty label="Status chart appears after you add jobs." />
            )}
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4">
            <h2 className="font-semibold">Conversion Snapshot</h2>
            <p className="text-sm text-muted dark:text-slate-400">Progress from applications to outcomes</p>
          </div>
          <div className="h-64">
            {hasApplications ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={conversionData} layout="vertical" margin={{ left: 8, right: 28, top: 12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d9e1e7" />
                  <XAxis type="number" domain={[0, 100]} tickFormatter={(value) => `${value}%`} tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {conversionData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmpty label="Conversion rates need application data." />
            )}
          </div>
          <div className="mt-4 grid gap-2">
            {allStatusData.map((item) => (
              <div key={item.status} className="flex items-center justify-between rounded-md bg-surface px-3 py-2 text-sm dark:bg-slate-900">
                <span className="font-medium">{STATUS_META[item.status]?.label || item.status}</span>
                <span className="font-semibold">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <div className="card p-5">
          <div className="mb-4">
            <h2 className="font-semibold">Pipeline Funnel</h2>
            <p className="text-sm text-muted dark:text-slate-400">Applications moving toward offer</p>
          </div>
          <div className="h-72">
            {hasApplications ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData} layout="vertical" margin={{ left: 18, right: 24, top: 12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d9e1e7" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                  <YAxis type="category" dataKey="label" width={130} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                    {funnelData.map((entry, index) => (
                      <Cell key={entry.status} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmpty label="Pipeline funnel appears after applications are added." />
            )}
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4">
            <h2 className="font-semibold">Top Companies</h2>
            <p className="text-sm text-muted dark:text-slate-400">Where you have applied most</p>
          </div>
          <div className="h-72">
            {topCompanies.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topCompanies} margin={{ left: -18, right: 12, top: 12, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d9e1e7" />
                  <XAxis dataKey="company" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#146c94" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmpty label="Top companies chart appears after you add applications." />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
