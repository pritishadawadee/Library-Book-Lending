import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sampleBooks } from '../test/fixtures';
import type { BookInput } from '../types/book';

const newBook: BookInput = {
  title: 'Educated',
  author: 'Tara Westover',
  isbn: '9780399590504',
  genre: 'Biography',
  publishedYear: 2018,
  description: 'A memoir about education and family.',
};

type BookService = typeof import('./bookService');

describe('bookService', () => {
  let service: BookService;
  const fetchMock = vi.fn();

  beforeEach(async () => {
    // A fresh module each time, so the in-memory "server" starts empty.
    vi.resetModules();
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    service = await import('./bookService');
  });

  afterEach(() => vi.unstubAllGlobals());

  const respondWith = (body: unknown, ok = true, status = 200) =>
    fetchMock.mockResolvedValue({ ok, status, json: () => Promise.resolve(body) });

  it('fetches the books from the JSON file', async () => {
    respondWith(sampleBooks);
    const books = await service.getBooks();
    expect(books).toHaveLength(3);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('data/books.json'));
  });

  it('throws a friendly error when the server responds with an error status', async () => {
    respondWith({}, false, 500);
    await expect(service.getBooks()).rejects.toThrow('The catalogue could not be loaded (error 500).');
  });

  it('throws a friendly error when the network is unreachable', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(service.getBooks()).rejects.toThrow('Could not reach the catalogue');
  });

  it('creates a book with the next id and rejects a duplicate ISBN', async () => {
    respondWith(sampleBooks);
    const created = await service.createBook(newBook);
    expect(created).toMatchObject({ id: 4, status: 'available' });
    await expect(service.createBook(newBook)).rejects.toThrow('already in the catalogue');
  });

  it('updates and deletes a book, and errors for a missing one', async () => {
    respondWith(sampleBooks);
    const updated = await service.updateBook(1, { ...newBook, isbn: '9780441013593' });
    expect(updated.title).toBe('Educated');

    await service.deleteBook(1);
    expect(await service.getBooks()).toHaveLength(2);
    await expect(service.deleteBook(1)).rejects.toThrow('no longer in the catalogue');
  });

  it('sets a due date when borrowing and clears it on return', async () => {
    respondWith(sampleBooks);
    const borrowed = await service.setBookBorrowed(2, true);
    expect(borrowed.status).toBe('borrowed');
    expect(borrowed.dueDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const returned = await service.setBookBorrowed(2, false);
    expect(returned).toMatchObject({ status: 'available', dueDate: null });
  });
});
