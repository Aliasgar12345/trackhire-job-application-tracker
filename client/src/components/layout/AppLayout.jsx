import { BriefcaseBusiness, Menu, Moon, Plus, Search, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../api/client.js';
import { useAuth } from '../../hooks/useAuth.js';
import Sidebar from './Sidebar.jsx';

const titles = {
  '/dashboard': 'Dashboard',
  '/jobs': 'Applications',
  '/analytics': 'Analytics',
  '/profile': 'Profile'
};

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const searchWrapRef = useRef(null);
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pageTitle = titles[location.pathname] || (location.pathname.startsWith('/jobs/') ? 'Application Details' : 'TrackHire');

  useEffect(() => {
    if (location.pathname === '/jobs') {
      setGlobalSearch(new URLSearchParams(location.search).get('search') || '');
    }
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!searchWrapRef.current?.contains(event.target)) {
        setSuggestionsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  useEffect(() => {
    const searchTerm = globalSearch.trim();

    if (searchTerm.length < 2) {
      setSuggestions([]);
      setSuggestionsLoading(false);
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      setSuggestionsLoading(true);

      try {
        const { data } = await api.get(`/jobs?search=${encodeURIComponent(searchTerm)}&limit=5&sort=latest`);
        setSuggestions(data.jobs || []);
      } catch {
        setSuggestions([]);
      } finally {
        setSuggestionsLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [globalSearch]);

  const toggleDarkMode = async () => {
    const nextDarkMode = !user?.preferences?.darkMode;

    setUser({
      ...user,
      preferences: {
        ...user.preferences,
        darkMode: nextDarkMode
      }
    });

    try {
      const { data } = await api.put('/profile', {
        preferences: { darkMode: nextDarkMode }
      });
      setUser(data.user);
    } catch (error) {
      setUser(user);
      toast.error(getErrorMessage(error));
    }
  };

  const submitGlobalSearch = (event) => {
    event.preventDefault();
    setSuggestionsOpen(false);
    const params = new URLSearchParams({ sort: 'latest', page: '1' });

    if (globalSearch.trim()) {
      params.set('search', globalSearch.trim());
    }

    navigate(`/jobs?${params.toString()}`);
  };

  const openSuggestion = (jobId) => {
    setSuggestionsOpen(false);
    navigate(`/jobs/${jobId}`);
  };

  return (
    <div className="min-h-screen bg-surface text-ink dark:bg-slate-950 dark:text-slate-100">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              className="rounded-md p-2 text-muted hover:bg-surface lg:hidden dark:hover:bg-slate-900"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-semibold">{pageTitle}</h1>
            </div>
            <form ref={searchWrapRef} className="relative hidden max-w-md flex-1 items-center gap-2 md:flex" onSubmit={submitGlobalSearch}>
              <label className="relative min-w-0 flex-1">
                <span className="pointer-events-none absolute inset-y-0 left-0 z-10 flex w-12 items-center justify-center text-muted">
                  <Search size={17} />
                </span>
                <input
                  className="input input-with-left-icon h-10"
                  value={globalSearch}
                  onChange={(event) => {
                    setGlobalSearch(event.target.value);
                    setSuggestionsOpen(true);
                  }}
                  onFocus={() => setSuggestionsOpen(true)}
                  placeholder="Search applications"
                />
              </label>
              <button type="submit" className="btn-secondary h-10 px-3" aria-label="Search applications" title="Search applications">
                <Search size={17} />
              </button>
              {suggestionsOpen && globalSearch.trim().length >= 2 ? (
                <div className="absolute left-0 right-12 top-12 z-50 overflow-hidden rounded-lg border border-line bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <button
                    type="submit"
                    className="flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left text-sm hover:bg-surface dark:border-slate-800 dark:hover:bg-slate-800"
                  >
                    <Search size={16} className="shrink-0 text-brand" />
                    <span className="min-w-0 truncate">
                      Search for <span className="font-semibold">"{globalSearch.trim()}"</span>
                    </span>
                  </button>
                  {suggestionsLoading ? (
                    <div className="px-4 py-3 text-sm text-muted dark:text-slate-400">Searching...</div>
                  ) : suggestions.length ? (
                    <div className="max-h-72 overflow-y-auto py-1">
                      {suggestions.map((job) => (
                        <button
                          key={job._id}
                          type="button"
                          className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-surface dark:hover:bg-slate-800"
                          onClick={() => openSuggestion(job._id)}
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-surface text-brand dark:bg-slate-950">
                            <BriefcaseBusiness size={17} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-ink dark:text-slate-100">{job.company}</span>
                            <span className="block truncate text-xs text-muted dark:text-slate-400">{job.jobTitle}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-3 text-sm text-muted dark:text-slate-400">No matching applications</div>
                  )}
                </div>
              ) : null}
            </form>
            <button
              type="button"
              className="btn-secondary px-3"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              title="Toggle dark mode"
            >
              {user?.preferences?.darkMode ? <Sun size={20} /> : <Moon size={20} />}
              <span>{user?.preferences?.darkMode ? 'Light' : 'Dark'}</span>
            </button>
            <button type="button" className="btn-primary" onClick={() => navigate('/jobs?new=true')}>
              <Plus size={18} />
              <span className="hidden sm:inline">New Job</span>
            </button>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
