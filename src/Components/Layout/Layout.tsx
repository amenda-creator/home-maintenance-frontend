import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bell, Home, LogOut, Search } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../app/store';
import { clearSession } from '../../features/auth/authSlice';
import { STRINGS } from '../../i18n/strings';

const navLinkClass = ({ isActive }: { isActive: boolean }): string =>
  [
    'inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition',
    isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100',
  ].join(' ');

export default function Layout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const email = useSelector((s: RootState) => s.auth.session.email);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2 font-bold text-gray-900">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">HK</span>
            <span className="text-lg">{STRINGS.appName}</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <NavLink to="/" className={navLinkClass} end>
              <Home className="h-4 w-4" />
              Dashboard
            </NavLink>
            <NavLink to="/assets" className={navLinkClass}>
              Assets
            </NavLink>
            <NavLink to="/tasks" className={navLinkClass}>
              Tasks
            </NavLink>
            <NavLink to="/households" className={navLinkClass}>
              Households
            </NavLink>
            <NavLink to="/notifications" className={navLinkClass}>
              <Bell className="h-4 w-4" />
              Notifications
            </NavLink>
            <NavLink to="/search" className={navLinkClass}>
              <Search className="h-4 w-4" />
              Search
            </NavLink>
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden text-sm text-gray-600 md:block" aria-label="Signed in user">
              {email ?? ''}
            </div>
            <button
              type="button"
              onClick={() => {
                dispatch(clearSession());
                navigate('/login');
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 md:hidden" aria-label="Mobile navigation">
          <NavLink to="/" className={navLinkClass} end>
            Dashboard
          </NavLink>
          <NavLink to="/assets" className={navLinkClass}>
            Assets
          </NavLink>
          <NavLink to="/tasks" className={navLinkClass}>
            Tasks
          </NavLink>
          <NavLink to="/households" className={navLinkClass}>
            Households
          </NavLink>
          <NavLink to="/notifications" className={navLinkClass}>
            Notifications
          </NavLink>
          <NavLink to="/search" className={navLinkClass}>
            Search
          </NavLink>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>

      <footer className="bg-gray-100 py-6 text-center text-sm text-gray-600">
        © {new Date().getFullYear()} {STRINGS.appName}. All rights reserved.
      </footer>
    </div>
  );
}
