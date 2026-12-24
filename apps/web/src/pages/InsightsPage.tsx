import type { SprintMetrics, VelocityPoint } from '@cadence/shared';
import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../api';
import { useWorkspace } from '../hooks/useWorkspace';
import { useTheme } from '../theme';

export function InsightsPage() {
  const { token, snapshot, loading, error, sprintId, activeSprint } = useWorkspace();
  const { theme } = useTheme();
  const [metrics, setMetrics] = useState<SprintMetrics | null>(null);
  const [velocity, setVelocity] = useState<VelocityPoint[]>([]);
  const axis = theme === 'dark' ? '#f4efe6' : '#1c1917';

  useEffect(() => {
    async function load() {
      if (!token || !snapshot || !sprintId) {
        return;
      }
      const [nextMetrics, nextVelocity] = await Promise.all([
        api.metrics(token, sprintId),
        api.velocity(token, snapshot.board.id),
      ]);
      setMetrics(nextMetrics);
      setVelocity(nextVelocity);
    }
    void load();
  }, [token, snapshot, sprintId]);

  if (loading) {
    return <p>Loading insights…</p>;
  }
  if (error || !snapshot) {
    return <p role="alert">{error ?? 'Insights unavailable'}</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl">Insights</h1>
        <p className="mt-2 text-black/65 dark:text-white/65">
          Burndown for {activeSprint?.name ?? 'the selected sprint'} and velocity across recent
          sprints.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Committed" value={`${metrics?.committedPoints ?? 0} pts`} />
        <Stat label="Completed" value={`${metrics?.completedPoints ?? 0} pts`} />
        <Stat label="Remaining" value={`${metrics?.remainingPoints ?? 0} pts`} />
      </div>
      <section className="rounded-3xl border border-black/10 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
        <h2 className="mb-4 font-display text-2xl">Sprint burndown</h2>
        <div className="h-80" data-testid="burndown-chart">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={metrics?.burndown ?? []}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="date" stroke={axis} />
              <YAxis stroke={axis} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="ideal"
                stroke="#8a5a44"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="remaining"
                stroke="#c45c26"
                strokeWidth={3}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="rounded-3xl border border-black/10 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
        <h2 className="mb-4 font-display text-2xl">Team velocity</h2>
        <div className="h-80" data-testid="velocity-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={velocity}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="sprintName" stroke={axis} />
              <YAxis stroke={axis} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="committed"
                fill="#8a5a44"
                radius={[8, 8, 0, 0]}
                isAnimationActive={false}
              />
              <Bar
                dataKey="completed"
                fill="#3f6b4d"
                radius={[8, 8, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
      <p className="text-xs uppercase tracking-[0.18em] text-black/50 dark:text-white/50">
        {label}
      </p>
      <p className="mt-2 font-display text-3xl">{value}</p>
    </div>
  );
}
