import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_ACCOUNT } from '../services/authService';
import { useAuthStore } from '../store/authStore';
import { routerFuture } from '../test/renderWithRouter';
import LoginPage from './LoginPage';

function renderLogin() {
  render(
    <MemoryRouter initialEntries={['/login']} future={routerFuture}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/books" element={<p>Catalogue page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

describe('LoginPage', () => {
  beforeEach(() => useAuthStore.setState({ session: null }));

  it('keeps the button disabled and shows inline errors for invalid input', async () => {
    const user = renderLogin();
    expect(screen.getByRole('button', { name: 'Log in' })).toBeDisabled();

    await user.type(screen.getByLabelText(/email address/i), 'nope');
    await user.tab();
    expect(await screen.findByText('Enter an email address like name@example.com.')).toBeInTheDocument();
  });

  it('shows an error for wrong credentials and does not create a session', async () => {
    const user = renderLogin();
    await user.type(screen.getByLabelText(/email address/i), DEMO_ACCOUNT.email);
    await user.type(screen.getByLabelText(/password/i), 'WrongPassword1');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.');
    expect(useAuthStore.getState().session).toBeNull();
  });

  it('logs in with the demo account and redirects to the catalogue', async () => {
    const user = renderLogin();
    await user.type(screen.getByLabelText(/email address/i), DEMO_ACCOUNT.email);
    await user.type(screen.getByLabelText(/password/i), DEMO_ACCOUNT.password);
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Catalogue page')).toBeInTheDocument();
    expect(useAuthStore.getState().session?.token).toMatch(/^demo-token-/);
  });
});
