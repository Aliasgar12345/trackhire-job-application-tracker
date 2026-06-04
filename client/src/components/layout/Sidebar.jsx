import clsx from 'clsx';
import { BarChart3, BriefcaseBusiness, LayoutDashboard, LogOut, UserRound, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/jobs', label: 'Applications', icon: BriefcaseBusiness },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/profile', label: 'Profile', icon: UserRound }
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();

  const content = (
    <aside className="flex h-full flex-col bg-ink text-white dark:bg-slate-900">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <div>
          <p className="text-lg font-bold">TrackHire</p>
          <p className="text-xs text-slate-300">Job Application Tracker</p>
        </div>
        <button type="button" className="rounded-md p-2 hover:bg-white/10 lg:hidden" onClick={onClose} aria-label="Close navigation">
          <X size={20} />
        </button>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-5">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition',
                isActive ? 'bg-white text-ink' : 'text-slate-200 hover:bg-white/10 hover:text-white'
              )
            }
          >
            <item.icon size={19} />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 min-w-0">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate text-xs text-slate-300">{user?.email}</p>
        </div>
        <button type="button" className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10" onClick={logout}>
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="fixed inset-y-0 left-0 z-40 hidden w-72 lg:block">{content}</div>
      <div className={clsx('fixed inset-0 z-50 lg:hidden', open ? 'block' : 'hidden')}>
        <button type="button" className="absolute inset-0 bg-black/50" onClick={onClose} aria-label="Close navigation backdrop" />
        <div className="relative h-full w-72 max-w-[85vw]">{content}</div>
      </div>
    </>
  );
}
