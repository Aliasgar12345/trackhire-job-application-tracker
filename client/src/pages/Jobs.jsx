import { Download, Plus, RotateCcw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../api/client.js';
import JobForm from '../components/jobs/JobForm.jsx';
import JobTable from '../components/jobs/JobTable.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Modal from '../components/ui/Modal.jsx';
import { STATUSES } from '../constants/jobs.js';

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [showForm, setShowForm] = useState(searchParams.get('new') === 'true');
  const [draftSearch, setDraftSearch] = useState(searchParams.get('search') || '');
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    status: searchParams.get('status') || '',
    sort: searchParams.get('sort') || 'latest',
    page: Number(searchParams.get('page')) || 1
  });

  useEffect(() => {
    const nextFilters = {
      search: searchParams.get('search') || '',
      status: searchParams.get('status') || '',
      sort: searchParams.get('sort') || 'latest',
      page: Number(searchParams.get('page')) || 1
    };

    setFilters((current) => {
      const sameFilters =
        current.search === nextFilters.search &&
        current.status === nextFilters.status &&
        current.sort === nextFilters.sort &&
        current.page === nextFilters.page;

      return sameFilters ? current : nextFilters;
    });
    setDraftSearch(nextFilters.search);

    if (searchParams.get('new') === 'true') {
      setEditingJob(null);
      setShowForm(true);
    }
  }, [searchParams]);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return params;
  }, [filters]);

  const fetchJobs = () => {
    setLoading(true);
    setSearchParams(query, { replace: true });
    api
      .get(`/jobs?${query.toString()}`)
      .then(({ data }) => {
        setJobs(data.jobs);
        setPagination(data.pagination);
      })
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.toString()]);

  const saveJob = async (payload) => {
    setSaving(true);
    try {
      if (editingJob) {
        await api.put(`/jobs/${editingJob._id}`, payload);
        toast.success('Application updated');
      } else {
        await api.post('/jobs', payload);
        toast.success('Application created');
      }
      setShowForm(false);
      setEditingJob(null);
      fetchJobs();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const deleteJob = async (job) => {
    if (!window.confirm(`Delete ${job.company} - ${job.jobTitle}?`)) return;
    try {
      await api.delete(`/jobs/${job._id}`);
      toast.success('Application deleted');
      fetchJobs();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const exportCsv = async () => {
    try {
      const response = await api.get(`/jobs/export/csv?${query.toString()}`, { responseType: 'blob' });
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

  const openCreate = () => {
    setEditingJob(null);
    setShowForm(true);
  };

  const submitSearch = (event) => {
    event.preventDefault();
    setFilters((current) => ({ ...current, search: draftSearch.trim(), page: 1 }));
  };

  const clearSearch = () => {
    setDraftSearch('');
    setFilters((current) => ({ ...current, search: '', status: '', sort: 'latest', page: 1 }));
  };

  return (
    <div className="grid gap-5">
      <section className="card p-4">
        <form className="grid gap-3 xl:grid-cols-[1fr_180px_180px_auto_auto_auto]" onSubmit={submitSearch}>
          <label className="relative block">
            <span className="pointer-events-none absolute inset-y-0 left-0 z-10 flex w-12 items-center justify-center text-muted">
              <Search size={17} />
            </span>
            <input className="input input-with-left-icon" placeholder="Search by company or role" value={draftSearch} onChange={(event) => setDraftSearch(event.target.value)} />
          </label>
          <select className="input" value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value, page: 1 }))}>
            <option value="">All Statuses</option>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <select className="input" value={filters.sort} onChange={(event) => setFilters((current) => ({ ...current, sort: event.target.value, page: 1 }))}>
            <option value="latest">Latest</option>
            <option value="oldest">Oldest</option>
            <option value="appliedLatest">Applied Latest</option>
            <option value="appliedOldest">Applied Oldest</option>
          </select>
          <button type="submit" className="btn-primary">
            <Search size={17} />
            Search
          </button>
          <button type="button" className="btn-secondary" onClick={clearSearch}>
            <RotateCcw size={17} />
            Reset
          </button>
          <button type="button" className="btn-secondary" onClick={exportCsv}>
            <Download size={17} />
            CSV
          </button>
          <button type="button" className="btn-primary" onClick={openCreate}>
            <Plus size={17} />
            New
          </button>
        </form>
      </section>

      {loading ? (
        <div className="h-96 animate-pulse rounded-lg bg-white dark:bg-slate-900" />
      ) : jobs.length ? (
        <>
          <JobTable
            jobs={jobs}
            onEdit={(job) => {
              setEditingJob(job);
              setShowForm(true);
            }}
            onDelete={deleteJob}
          />
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-muted dark:text-slate-400">
              Page {pagination.page} of {pagination.pages} • {pagination.total} applications
            </p>
            <div className="flex gap-2">
              <button className="btn-secondary" disabled={pagination.page <= 1} onClick={() => setFilters((current) => ({ ...current, page: current.page - 1 }))}>
                Previous
              </button>
              <button className="btn-secondary" disabled={pagination.page >= pagination.pages} onClick={() => setFilters((current) => ({ ...current, page: current.page + 1 }))}>
                Next
              </button>
            </div>
          </div>
        </>
      ) : (
        <EmptyState title="No matching applications" description="Adjust your filters or create a new job application." action={<button className="btn-primary" onClick={openCreate}>Add Application</button>} />
      )}

      {showForm ? (
        <Modal
          title={editingJob ? 'Edit Application' : 'Create Application'}
          onClose={() => {
            setShowForm(false);
            setEditingJob(null);
          }}
        >
          <JobForm
            job={editingJob}
            loading={saving}
            onCancel={() => {
              setShowForm(false);
              setEditingJob(null);
            }}
            onSubmit={saveJob}
          />
        </Modal>
      ) : null}
    </div>
  );
}
