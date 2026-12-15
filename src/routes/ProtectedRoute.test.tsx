import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from '../store/authStore';
import { routerFuture } from '../test/renderWithRouter';
import ProtectedRoute from './ProtectedRoute';

function renderRoutes() {
  render(
    <MemoryRouter initialEntries={['/secret']} future={routerFuture}>
      <Routes>
        <Route path="/login" element={<p>Login page</p>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/secret" element={<p>Secret page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => useAuthStore.setState({ session: null }));

  it('redirects visitors who are not logged in to the login page', () => {
    renderRoutes();
    expect(screen.getByText('Login page')).toBeInTheDocument();
  });

  it('shows the page to a logged-in user', () => {
    useAuthStore.setState({ session: { token: 't', email: 'reader@library.test', expiresAt: Date.now() + 60_000 } });
    renderRoutes();
    expect(screen.getByText('Secret page')).toBeInTheDocument();
  });

  it('treats an expired token as logged out and clears the session', () => {
    useAuthStore.setState({ session: { token: 't', email: 'reader@library.test', expiresAt: Date.now() - 1 } });
    renderRoutes();
    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(useAuthStore.getState().session).toBeNull();
  });
});
