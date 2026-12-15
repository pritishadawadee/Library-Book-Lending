import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as bookService from '../services/bookService';
import { useAuthStore } from '../store/authStore';
import { useBookStore } from '../store/bookStore';
import { sampleBooks } from '../test/fixtures';
import { renderWithRouter } from '../test/renderWithRouter';
import BooksPage from './BooksPage';

vi.mock('../services/bookService');
const mockedService = vi.mocked(bookService);

const logIn = () =>
  useAuthStore.setState({ session: { token: 't', email: 'reader@library.test', expiresAt: Date.now() + 60_000 } });

describe('BooksPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useBookStore.setState(useBookStore.getInitialState(), true);
    useAuthStore.setState({ session: null });
  });

  it('shows a loading indicator and then the books', async () => {
    mockedService.getBooks.mockResolvedValue(sampleBooks);
    renderWithRouter(<BooksPage />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading the catalogue');
    expect(await screen.findByRole('link', { name: 'Dune' })).toBeInTheDocument();
    expect(screen.getByText('Showing 3 of 3 books.')).toBeInTheDocument();
  });

  it('shows an error message with a working retry button', async () => {
    const user = userEvent.setup();
    mockedService.getBooks.mockRejectedValueOnce(new Error('network'));
    mockedService.getBooks.mockResolvedValueOnce(sampleBooks);
    renderWithRouter(<BooksPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: 'Dune' })).toBeInTheDocument();
  });

  it('shows an empty state when the search matches nothing', async () => {
    const user = userEvent.setup();
    mockedService.getBooks.mockResolvedValue(sampleBooks);
    renderWithRouter(<BooksPage />);

    await user.type(await screen.findByLabelText(/search by title/i), 'zzzz');
    expect(screen.getByText('No books match your search')).toBeInTheDocument();
  });

  it('hides edit and delete buttons from visitors who are not logged in', async () => {
    mockedService.getBooks.mockResolvedValue(sampleBooks);
    renderWithRouter(<BooksPage />);
    await screen.findByRole('link', { name: 'Dune' });
    expect(screen.queryByRole('button', { name: /^Delete/ })).not.toBeInTheDocument();
  });

  it('asks for confirmation before deleting and then removes the book', async () => {
    const user = userEvent.setup();
    logIn();
    mockedService.getBooks.mockResolvedValue(sampleBooks);
    mockedService.deleteBook.mockResolvedValue();
    renderWithRouter(<BooksPage />);

    await user.click(await screen.findByRole('button', { name: 'Delete Dune' }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete this book?' });
    expect(mockedService.deleteBook).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole('button', { name: 'Delete book' }));
    expect(mockedService.deleteBook).toHaveBeenCalledWith(1);
    expect(screen.queryByRole('link', { name: 'Dune' })).not.toBeInTheDocument();
    expect(screen.getByText('Showing 2 of 2 books.')).toBeInTheDocument();
  });
});
