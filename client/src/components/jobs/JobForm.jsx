import { Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STATUSES } from '../../constants/jobs.js';
import { toInputDate, toInputDateTime } from '../../utils/formatters.js';

const initialForm = {
  company: '',
  jobTitle: '',
  location: '',
  salary: 'N/A',
  salaryMode: 'na',
  applicationUrl: '',
  status: 'Applied',
  notes: '',
  appliedDate: toInputDate(new Date()),
  interviewDate: ''
};

const getSalaryMode = (salary) => {
  if (!salary || salary === 'N/A') return 'na';
  return 'custom';
};

export default function JobForm({ job, loading, onCancel, onSubmit }) {
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    if (!job) {
      setForm(initialForm);
      return;
    }

    setForm({
      company: job.company || '',
      jobTitle: job.jobTitle || '',
      location: job.location || '',
      salary: job.salary || 'N/A',
      salaryMode: getSalaryMode(job.salary),
      applicationUrl: job.applicationUrl || '',
      status: job.status || 'Applied',
      notes: job.notes || '',
      appliedDate: toInputDate(job.appliedDate),
      interviewDate: toInputDateTime(job.interviewDate)
    });
  }, [job]);

  const update = (event) => {
    const { name, value } = event.target;

    setForm((current) => {
      if (name === 'status' && value !== 'Interview') {
        return { ...current, status: value, interviewDate: '' };
      }

      if (name === 'salaryMode') {
        return { ...current, salaryMode: value, salary: value === 'na' ? 'N/A' : '' };
      }

      return { ...current, [name]: value };
    });
  };

  const submit = (event) => {
    event.preventDefault();
    const { salaryMode, ...payload } = form;
    const nextPayload = {
      ...payload,
      salary: salaryMode === 'na' ? 'N/A' : payload.salary || 'N/A'
    };

    if (payload.status === 'Interview' && payload.interviewDate) {
      nextPayload.interviewDate = payload.interviewDate;
    } else {
      delete nextPayload.interviewDate;
    }

    onSubmit(nextPayload);
  };

  return (
    <form className="grid gap-5" onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5">
          <span className="label">Company</span>
          <input className="input" name="company" value={form.company} onChange={update} required />
        </label>
        <label className="grid gap-1.5">
          <span className="label">Role</span>
          <input className="input" name="jobTitle" value={form.jobTitle} onChange={update} required />
        </label>
        <label className="grid gap-1.5">
          <span className="label">Location</span>
          <input className="input" name="location" value={form.location} onChange={update} />
        </label>
        <div className="grid gap-1.5">
          <span className="label">Salary</span>
          <div className="grid gap-2 sm:grid-cols-[150px_1fr]">
            <select className="input" name="salaryMode" value={form.salaryMode} onChange={update}>
              <option value="na">N/A</option>
              <option value="custom">Custom</option>
            </select>
            <input
              className="input"
              name="salary"
              value={form.salaryMode === 'na' ? 'N/A' : form.salary}
              onChange={update}
              disabled={form.salaryMode === 'na'}
              placeholder="Example: 8 LPA, $110k, Not disclosed"
            />
          </div>
        </div>
        <label className="grid gap-1.5 sm:col-span-2">
          <span className="label">Application URL</span>
          <input className="input" type="url" name="applicationUrl" value={form.applicationUrl} onChange={update} />
        </label>
        <label className="grid gap-1.5">
          <span className="label">Status</span>
          <select className="input" name="status" value={form.status} onChange={update}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5">
          <span className="label">Applied Date</span>
          <input className="input" type="date" name="appliedDate" value={form.appliedDate} onChange={update} />
        </label>
        {form.status === 'Interview' ? (
          <label className="grid gap-1.5 sm:col-span-2">
            <span className="label">Interview Date</span>
            <input className="input" type="datetime-local" name="interviewDate" value={form.interviewDate} onChange={update} />
          </label>
        ) : null}
        <label className="grid gap-1.5 sm:col-span-2">
          <span className="label">Notes</span>
          <textarea className="input min-h-28 resize-y" name="notes" value={form.notes} onChange={update} />
        </label>
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          <X size={17} />
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          <Save size={17} />
          {loading ? 'Saving' : 'Save Application'}
        </button>
      </div>
    </form>
  );
}
