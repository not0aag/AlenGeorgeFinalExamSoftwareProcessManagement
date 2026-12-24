import { DEMO_CREDENTIALS } from '@cadence/shared';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../auth';
import { ThemeProvider } from '../theme';
import { LoginPage } from './LoginPage';

vi.stubGlobal(
  'fetch',
  vi.fn(async () => ({
    ok: false,
    status: 401,
    json: async () => ({ error: { message: 'Invalid email or password' } }),
  })),
);

describe('LoginPage', () => {
  it('renders the demo credentials and sign-in form', () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter>
            <LoginPage />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>,
    );

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveValue(DEMO_CREDENTIALS.email);
    expect(screen.getByText(new RegExp(DEMO_CREDENTIALS.email))).toBeInTheDocument();
  });
});
