import { ExternalLink, Eye, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from '../ui/StatusBadge.jsx';
import { formatDate } from '../../utils/formatters.js';

export default function JobTable({ jobs, onEdit, onDelete }) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-line text-sm dark:divide-slate-800">
          <thead className="bg-surface text-left text-xs font-semibold uppercase text-muted dark:bg-slate-900 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Applied</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-white dark:divide-slate-800 dark:bg-slate-950">
            {jobs.map((job) => (
              <tr key={job._id} className="hover:bg-surface/80 dark:hover:bg-slate-900">
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-ink dark:text-slate-100">{job.company}</td>
                <td className="min-w-48 px-4 py-3 text-muted dark:text-slate-300">{job.jobTitle}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <StatusBadge status={job.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-muted dark:text-slate-400">{formatDate(job.appliedDate)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted dark:text-slate-400">{job.location || 'Remote / TBD'}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <Link className="rounded-md p-2 text-muted hover:bg-line/50 dark:hover:bg-slate-800" to={`/jobs/${job._id}`} title="View details">
                      <Eye size={17} />
                    </Link>
                    {job.applicationUrl ? (
                      <a className="rounded-md p-2 text-muted hover:bg-line/50 dark:hover:bg-slate-800" href={job.applicationUrl} target="_blank" rel="noreferrer" title="Open application">
                        <ExternalLink size={17} />
                      </a>
                    ) : null}
                    <button type="button" className="rounded-md p-2 text-muted hover:bg-line/50 dark:hover:bg-slate-800" onClick={() => onEdit(job)} title="Edit">
                      <Pencil size={17} />
                    </button>
                    <button type="button" className="rounded-md p-2 text-danger hover:bg-red-50 dark:hover:bg-red-950" onClick={() => onDelete(job)} title="Delete">
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
