import type {
  AuthResponse,
  Board,
  Sprint,
  SprintMetrics,
  Task,
  User,
  VelocityPoint,
} from '@cadence/shared';

const API_URL = import.meta.env.VITE_API_URL ?? '';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    let message = 'Request failed';
    try {
      const body = (await response.json()) as { error?: { message?: string } };
      message = body.error?.message ?? message;
    } catch {
      message = response.statusText || message;
    }
    throw new ApiError(message, response.status);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export interface BoardSnapshot {
  board: Board;
  sprints: Sprint[];
  tasks: Task[];
  users: User[];
}

export const api = {
  login(email: string, password: string) {
    return request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },
  me(token: string) {
    return request<User>('/api/auth/me', {}, token);
  },
  boards(token: string) {
    return request<Board[]>('/api/boards', {}, token);
  },
  snapshot(token: string, boardId: string) {
    return request<BoardSnapshot>(`/api/boards/${boardId}/snapshot`, {}, token);
  },
  createTask(
    token: string,
    payload: {
      boardId: string;
      sprintId: string;
      title: string;
      description?: string;
      storyPoints?: number;
      priority?: Task['priority'];
      assigneeId?: string | null;
      status?: Task['status'];
    },
  ) {
    return request<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(payload) }, token);
  },
  updateTask(token: string, taskId: string, payload: Partial<Task>) {
    return request<Task>(
      `/api/tasks/${taskId}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    );
  },
  moveTask(token: string, taskId: string, status: Task['status'], order?: number) {
    return request<Task>(
      `/api/tasks/${taskId}/move`,
      { method: 'PATCH', body: JSON.stringify({ status, order }) },
      token,
    );
  },
  deleteTask(token: string, taskId: string) {
    return request<{ id: string }>(`/api/tasks/${taskId}`, { method: 'DELETE' }, token);
  },
  createSprint(
    token: string,
    payload: {
      boardId: string;
      name: string;
      goal: string;
      startDate: string;
      endDate: string;
      status?: Sprint['status'];
    },
  ) {
    return request<Sprint>(
      '/api/sprints',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    );
  },
  updateSprint(token: string, sprintId: string, payload: Partial<Sprint>) {
    return request<Sprint>(
      `/api/sprints/${sprintId}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    );
  },
  metrics(token: string, sprintId: string) {
    return request<SprintMetrics>(`/api/sprints/${sprintId}/metrics`, {}, token);
  },
  velocity(token: string, boardId: string) {
    return request<VelocityPoint[]>(`/api/boards/${boardId}/velocity`, {}, token);
  },
};
