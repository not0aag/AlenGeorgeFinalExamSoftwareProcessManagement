import type { Sprint, Task } from '@cadence/shared';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, type BoardSnapshot } from '../api';
import { useAuth } from '../auth';

export function useWorkspace() {
  const { token } = useAuth();
  const [snapshot, setSnapshot] = useState<BoardSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sprintId, setSprintId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!token) {
      return;
    }
    setLoading(true);
    try {
      const boards = await api.boards(token);
      const boardId = boards[0]?.id;
      if (!boardId) {
        throw new Error('No board is available');
      }
      const next = await api.snapshot(token, boardId);
      setSnapshot(next);
      setSprintId((current) => {
        if (current && next.sprints.some((sprint) => sprint.id === current)) {
          return current;
        }
        return (
          next.sprints.find((sprint) => sprint.status === 'active')?.id ??
          next.sprints[0]?.id ??
          null
        );
      });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load workspace');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    // Initial workspace fetch is an external subscription to the API.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data loading from the network
    void reload();
  }, [reload]);

  const activeSprint: Sprint | undefined = useMemo(
    () => snapshot?.sprints.find((sprint) => sprint.id === sprintId),
    [snapshot, sprintId],
  );

  const sprintTasks: Task[] = useMemo(
    () => snapshot?.tasks.filter((task) => task.sprintId === sprintId) ?? [],
    [snapshot, sprintId],
  );

  return {
    token,
    snapshot,
    error,
    loading,
    sprintId,
    setSprintId,
    activeSprint,
    sprintTasks,
    reload,
  };
}
