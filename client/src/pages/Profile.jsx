import { Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/client.js';
import { useAuth } from '../hooks/useAuth.js';
import { formatDate } from '../utils/formatters.js';

export default function Profile() {
  const { user, setUser, refreshUser } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || '',
    darkMode: Boolean(user?.preferences?.darkMode),
    reminderDaysBefore: user?.preferences?.reminderDaysBefore ?? 1
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setProfile({
      name: user?.name || '',
      darkMode: Boolean(user?.preferences?.darkMode),
      reminderDaysBefore: user?.preferences?.reminderDaysBefore ?? 1
    });
  }, [user]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/profile', {
        name: profile.name,
        preferences: {
          darkMode: profile.darkMode,
          reminderDaysBefore: Number(profile.reminderDaysBefore)
        }
      });
      setUser(data.user);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const uploadResume = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('resume', file);
    setUploading(true);

    try {
      await api.post('/profile/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await refreshUser();
      toast.success('Resume uploaded');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
      <section className="card p-6">
        <h2 className="text-lg font-semibold">Account Settings</h2>
        <form className="mt-6 grid gap-5" onSubmit={saveProfile}>
          <label className="grid gap-1.5">
            <span className="label">Name</span>
            <input className="input" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} required />
          </label>
          <label className="grid gap-1.5">
            <span className="label">Email</span>
            <input className="input" value={user?.email || ''} disabled />
          </label>
          <label className="flex items-center justify-between gap-4 rounded-lg border border-line bg-surface p-4 dark:border-slate-800 dark:bg-slate-900">
            <span>
              <span className="block font-semibold">{profile.darkMode ? 'Dark Mode On' : 'Light Mode On'}</span>
              <span className="text-sm text-muted dark:text-slate-400">Switch the complete dashboard theme.</span>
            </span>
            <input
              type="checkbox"
              className="h-5 w-5 accent-brand"
              checked={profile.darkMode}
              onChange={(event) => setProfile({ ...profile, darkMode: event.target.checked })}
            />
          </label>
          <label className="grid gap-1.5">
            <span className="label">Interview Reminder Window</span>
            <input
              className="input"
              type="number"
              min="0"
              max="14"
              value={profile.reminderDaysBefore}
              onChange={(event) => setProfile({ ...profile, reminderDaysBefore: event.target.value })}
            />
          </label>
          <button className="btn-primary w-fit" disabled={saving}>
            {saving ? 'Saving' : 'Save Changes'}
          </button>
        </form>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-semibold">Resume</h2>
        <div className="mt-5 rounded-lg border border-dashed border-line p-5 dark:border-slate-700">
          <p className="font-semibold">{user?.resume?.originalName || 'No resume uploaded'}</p>
          <p className="mt-1 text-sm text-muted dark:text-slate-400">
            {user?.resume?.uploadedAt ? `Uploaded ${formatDate(user.resume.uploadedAt)}` : 'Upload a PDF resume for quick access.'}
          </p>
          <label className="btn-secondary mt-5 w-fit">
            <Upload size={17} />
            {uploading ? 'Uploading' : 'Upload PDF'}
            <input className="hidden" type="file" accept="application/pdf" onChange={uploadResume} disabled={uploading} />
          </label>
        </div>
      </section>
    </div>
  );
}
