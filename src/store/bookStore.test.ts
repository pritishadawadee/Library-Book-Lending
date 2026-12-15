import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as bookService from '../services/bookService';
import { ServiceError } from '../services/errors';
import { sampleBooks } from '../test/fixtures';
import { useBookStore } from './bookStore';

vi.mock('../services/bookService');
const mockedService = vi.mocked(bookService);

describe('bookStore', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useBookStore.setState(useBookStore.getInitialState(), true);
  });

  it('loads books and moves from loading to success', async () => {
    mockedService.getBooks.mockResolvedValue(sampleBooks);
    const request = useBookStore.getState().loadBooks();
    expect(useBookStore.getState().status).toBe('loading');
    await request;
    expect(useBookStore.getState()).toMatchObject({ status: 'success', books: sampleBooks, error: null });
  });

  it('stores a friendly message when loading fails', async () => {
    mockedService.getBooks.mockRejectedValue(new ServiceError('Could not reach the catalogue.'));
    await useBookStore.getState().loadBooks();
    expect(useBookStore.getState()).toMatchObject({ status: 'error', error: 'Could not reach the catalogue.' });
  });

  it('adds a book to the list straight away', async () => {
    useBookStore.setState({ books: sampleBooks, status: 'success' });
    mockedService.createBook.mockResolvedValue({ ...sampleBooks[0], id: 4, title: 'New book' });
    const result = await useBookStore.getState().addBook({ ...sampleBooks[0] });
    expect(result).toEqual({ ok: true });
    expect(useBookStore.getState().books).toHaveLength(4);
  });

  it('removes a book, and leaves the list alone if deleting fails', async () => {
    useBookStore.setState({ books: sampleBooks, status: 'success' });
    mockedService.deleteBook.mockResolvedValueOnce();
    await useBookStore.getState().removeBook(1);
    expect(useBookStore.getState().books.map((b) => b.id)).toEqual([2, 3]);

    mockedService.deleteBook.mockRejectedValueOnce(new ServiceError('This book is no longer in the catalogue.'));
    const result = await useBookStore.getState().removeBook(2);
    expect(result).toEqual({ ok: false, message: 'This book is no longer in the catalogue.' });
    expect(useBookStore.getState().books).toHaveLength(2);
  });
});
