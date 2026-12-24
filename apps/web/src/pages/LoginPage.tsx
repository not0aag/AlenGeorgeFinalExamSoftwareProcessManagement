import { DEMO_CREDENTIALS } from '@cadence/shared';
import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { ApiError } from '../api';
import { useAuth } from '../auth';
import { useTheme } from '../theme';

export function LoginPage() {
  const { user, login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState<string>(DEMO_CREDENTIALS.email);
  const [password, setPassword] = useState<string>(DEMO_CREDENTIALS.password);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign in');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
      <section className="hidden flex-col justify-between p-10 lg:flex">
        <p className="font-display text-3xl">Cadence</p>
        <div className="max-w-lg">
          <p className="text-sm uppercase tracking-[0.24em] text-copper">SPM showcase</p>
          <h1 className="mt-4 font-display text-5xl leading-tight">
            Plan the sprint. Inspect the burn. Keep the process visible.
          </h1>
          <p className="mt-5 text-lg text-black/70 dark:text-white/70">
            A working delivery board wrapped in requirements, architecture decisions, CI gates, and
            release discipline.
          </p>
        </div>
        <p className="text-sm text-black/50 dark:text-white/50">
          Original exam workflow preserved in GitHub Actions.
        </p>
      </section>
      <section className="flex items-center justify-center p-6">
        <form
          onSubmit={onSubmit}
          className="w-full max-w-md rounded-3xl border border-black/10 bg-white/80 p-8 shadow-xl dark:border-white/10 dark:bg-black/40"
        >
          <div className="mb-6 flex items-start justify-between">
            <div>
              <h2 className="font-display text-3xl">Sign in</h2>
              <p className="mt-1 text-sm text-black/60 dark:text-white/60">
                Use the seeded demo account to explore the board.
              </p>
            </div>
            <button type="button" onClick={toggleTheme} className="text-sm underline">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>
          <label className="block text-sm font-medium" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 mb-4 w-full rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
            required
          />
          <label className="block text-sm font-medium" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 mb-4 w-full rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
            required
          />
          {error ? (
            <p role="alert" className="mb-4 text-sm text-red-700 dark:text-red-300">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-ink py-2.5 font-semibold text-paper disabled:opacity-60 dark:bg-copper-soft dark:text-ink"
          >
            {pending ? 'Signing in…' : 'Enter workspace'}
          </button>
          <p className="mt-4 text-xs text-black/50 dark:text-white/50">
            Demo: {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}
          </p>
        </form>
      </section>
    </div>
  );
}
