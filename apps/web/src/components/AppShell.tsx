import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth';
import { useTheme } from '../theme';

const links = [
  { to: '/', label: 'Board' },
  { to: '/sprints', label: 'Sprints' },
  { to: '/insights', label: 'Insights' },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen">
      <header className="border-b border-black/10 bg-white/70 backdrop-blur dark:border-white/10 dark:bg-black/30">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="font-display text-2xl tracking-tight">Cadence</p>
            <p className="text-xs uppercase tracking-[0.22em] text-black/50 dark:text-white/50">
              Software process board
            </p>
          </div>
          <nav
            aria-label="Primary"
            className="flex items-center gap-1 rounded-full bg-black/5 p-1 dark:bg-white/10"
          >
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-sm font-medium ${
                    isActive
                      ? 'bg-ink text-paper dark:bg-copper-soft dark:text-ink'
                      : 'text-black/70 hover:text-ink dark:text-white/70 dark:hover:text-white'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-full border border-black/10 px-3 py-1.5 text-sm dark:border-white/15"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user?.name}</p>
              <p className="text-xs text-black/50 dark:text-white/50">{user?.role}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-full bg-copper px-3 py-1.5 text-sm font-semibold text-white"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
