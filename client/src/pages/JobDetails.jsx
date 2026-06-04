import { ArrowLeft, ExternalLink, Pencil } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client.js';
import JobForm from '../components/jobs/JobForm.jsx';
import Modal from '../components/ui/Modal.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import { formatDate, formatDateTime } from '../utils/formatters.js';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const fetchJob = () => {
    api
      .get(`/jobs/${id}`)
      .then(({ data }) => setJob(data.job))
      .catch((error) => {
        toast.error(getErrorMessage(error));
        navigate('/jobs');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchJob();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const save = async (payload) => {
    setSaving(true);
    try {
      const { data } = await api.put(`/jobs/${id}`, payload);
      setJob(data.job);
      setEditing(false);
      toast.success('Application updated');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-96 animate-pulse rounded-lg bg-white dark:bg-slate-900" />;
  if (!job) return null;

  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link className="btn-secondary w-fit" to="/jobs">
          <ArrowLeft size={17} />
          Back
        </Link>
        <button className="btn-primary w-fit" onClick={() => setEditing(true)}>
          <Pencil size={17} />
          Edit
        </button>
      </div>

      <section className="card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold">{job.company}</h2>
            <p className="mt-1 text-lg text-muted dark:text-slate-400">{job.jobTitle}</p>
          </div>
          <StatusBadge status={job.status} />
        </div>
        <dl className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[
            ['Location', job.location || 'Not set'],
            ['Salary', job.salary || 'Not set'],
            ['Applied Date', formatDate(job.appliedDate)],
            ...(job.status === 'Interview' || job.interviewDate ? [['Interview Date', formatDateTime(job.interviewDate)]] : []),
            ['Created', formatDate(job.createdAt)]
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted dark:text-slate-400">{label}</dt>
              <dd className="mt-1 font-semibold">{value}</dd>
            </div>
          ))}
          <div>
            <dt className="text-sm text-muted dark:text-slate-400">Application URL</dt>
            <dd className="mt-1">
              {job.applicationUrl ? (
                <a className="inline-flex items-center gap-2 font-semibold text-brand" href={job.applicationUrl} target="_blank" rel="noreferrer">
                  Open link
                  <ExternalLink size={16} />
                </a>
              ) : (
                <span className="font-semibold">Not set</span>
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section className="card p-6">
        <h3 className="font-semibold">Notes</h3>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted dark:text-slate-300">{job.notes || 'No notes added.'}</p>
      </section>

      {editing ? (
        <Modal title="Edit Application" onClose={() => setEditing(false)}>
          <JobForm job={job} loading={saving} onCancel={() => setEditing(false)} onSubmit={save} />
        </Modal>
      ) : null}
    </div>
  );
}
