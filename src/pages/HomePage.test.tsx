import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as bookService from '../services/bookService';
import { useAuthStore } from '../store/authStore';
import { useBookStore } from '../store/bookStore';
import { sampleBooks } from '../test/fixtures';
import { routerFuture } from '../test/renderWithRouter';
import BooksPage from './BooksPage';
import HomePage from './HomePage';

vi.mock('../services/bookService');
const mockedService = vi.mocked(bookService);

function renderHomeWithRoutes() {
  render(
    <MemoryRouter initialEntries={['/']} future={routerFuture}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books" element={<BooksPage />} />
      </Routes>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

describe('HomePage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useBookStore.setState(useBookStore.getInitialState(), true);
    useAuthStore.setState({ session: null });
    mockedService.getBooks.mockResolvedValue(sampleBooks);
  });

  it('shows the welcome banner, available shelf and subject links', async () => {
    renderHomeWithRoutes();
    expect(screen.getByRole('heading', { name: 'Welcome to Riverside Library' })).toBeInTheDocument();
    expect(await screen.findByText('2 of 3 books are on the shelf today.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Fantasy/i })).toHaveAttribute('href', '/books?genre=Fantasy');
  });

  it('navigates to the filtered catalogue when submitting the hero search', async () => {
    const user = renderHomeWithRoutes();
    await screen.findByText('2 of 3 books are on the shelf today.');

    await user.type(screen.getByLabelText(/search the library catalogue/i), 'Clean Code');
    await user.click(screen.getByRole('button', { name: 'Search catalogue' }));

    expect(await screen.findByRole('heading', { name: 'Library catalogue' })).toBeInTheDocument();
    expect(screen.getByText('Showing 1 of 3 books.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Clean Code' })).toBeInTheDocument();
  });
});
