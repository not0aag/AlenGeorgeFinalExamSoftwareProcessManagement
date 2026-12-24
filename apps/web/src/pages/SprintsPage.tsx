import { useState, type FormEvent } from 'react';
import { api } from '../api';
import { useWorkspace } from '../hooks/useWorkspace';

function toInputDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function SprintsPage() {
  const { token, snapshot, loading, error, reload } = useWorkspace();
  const [name, setName] = useState('Sprint 17');
  const [goal, setGoal] = useState('Prepare the tagged release.');
  const [startDate, setStartDate] = useState(toInputDate(new Date()));
  const [endDate, setEndDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 13);
    return toInputDate(date);
  });

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    if (!token || !snapshot) {
      return;
    }
    await api.createSprint(token, {
      boardId: snapshot.board.id,
      name,
      goal,
      startDate: new Date(`${startDate}T00:00:00.000Z`).toISOString(),
      endDate: new Date(`${endDate}T00:00:00.000Z`).toISOString(),
      status: 'planned',
    });
    await reload();
  }

  if (loading) {
    return <p>Loading sprints…</p>;
  }
  if (error || !snapshot) {
    return <p role="alert">{error ?? 'Sprints unavailable'}</p>;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section>
        <h1 className="font-display text-4xl">Sprints</h1>
        <p className="mt-2 text-black/65 dark:text-white/65">
          Cadence uses a Scrum cadence with a Kanban board inside each sprint.
        </p>
        <ul className="mt-6 space-y-3">
          {snapshot.sprints.map((sprint) => {
            const tasks = snapshot.tasks.filter((task) => task.sprintId === sprint.id);
            const done = tasks.filter((task) => task.status === 'done').length;
            return (
              <li
                key={sprint.id}
                className="rounded-2xl border border-black/10 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">{sprint.name}</h2>
                    <p className="text-sm text-black/60 dark:text-white/60">{sprint.goal}</p>
                  </div>
                  <span className="rounded-full bg-black/5 px-2 py-1 text-xs uppercase tracking-wide dark:bg-white/10">
                    {sprint.status}
                  </span>
                </div>
                <p className="mt-3 text-sm">
                  {done}/{tasks.length} tasks done · {sprint.startDate.slice(0, 10)} →{' '}
                  {sprint.endDate.slice(0, 10)}
                </p>
                {sprint.status !== 'active' ? (
                  <button
                    type="button"
                    className="mt-3 text-sm font-semibold text-copper"
                    onClick={() => {
                      if (!token) {
                        return;
                      }
                      void api.updateSprint(token, sprint.id, { status: 'active' }).then(reload);
                    }}
                  >
                    Activate sprint
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
      <form
        onSubmit={onCreate}
        className="h-fit rounded-3xl border border-black/10 bg-white/80 p-5 dark:border-white/10 dark:bg-black/30"
      >
        <h2 className="font-display text-2xl">Plan a sprint</h2>
        <label className="mt-4 block text-sm font-medium" htmlFor="sprint-name">
          Name
        </label>
        <input
          id="sprint-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
        />
        <label className="mt-3 block text-sm font-medium" htmlFor="sprint-goal">
          Goal
        </label>
        <textarea
          id="sprint-goal"
          value={goal}
          onChange={(event) => setGoal(event.target.value)}
          className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="text-sm font-medium" htmlFor="sprint-start">
            Start
            <input
              id="sprint-start"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
            />
          </label>
          <label className="text-sm font-medium" htmlFor="sprint-end">
            End
            <input
              id="sprint-end"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 dark:border-white/15 dark:bg-black/30"
            />
          </label>
        </div>
        <button
          type="submit"
          className="mt-4 w-full rounded-xl bg-copper py-2 font-semibold text-white"
        >
          Create sprint
        </button>
      </form>
    </div>
  );
}
