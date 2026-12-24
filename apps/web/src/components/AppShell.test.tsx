import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../auth';
import { ThemeProvider } from '../theme';
import { AppShell } from './AppShell';

vi.stubGlobal(
  'fetch',
  vi.fn(async () => ({
    ok: true,
    json: async () => ({ id: 'u1', email: 'alen@cadence.dev', name: 'Alen George', role: 'admin' }),
  })),
);

describe('AppShell', () => {
  it('renders primary navigation', async () => {
    localStorage.setItem('cadence-token', 'token');
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter>
            <AppShell />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>,
    );

    expect(await screen.findByRole('navigation', { name: 'Primary' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Board' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Insights' })).toBeInTheDocument();
  });
});
