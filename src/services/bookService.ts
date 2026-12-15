import type { Book, BookInput } from '../types/book';
import { simulateLatency } from './delay';
import { ServiceError } from './errors';

/** The only place the JSON path is defined. BASE_URL keeps it correct on GitHub Pages. */
const BOOKS_URL = `${import.meta.env.BASE_URL}data/books.json`;
const LOAN_PERIOD_DAYS = 14;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * In-memory copy of the "server" data. It is filled from the JSON file once and
 * then changed by create/update/delete, so changes last until the page is refreshed.
 */
let serverBooks: Book[] | null = null;

async function loadServerBooks(): Promise<Book[]> {
  if (serverBooks) return serverBooks;

  let response: Response;
  try {
    response = await fetch(BOOKS_URL);
  } catch {
    throw new ServiceError('Could not reach the catalogue. Check your connection and try again.');
  }
  if (!response.ok) {
    throw new ServiceError(`The catalogue could not be loaded (error ${response.status}).`);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ServiceError('The catalogue file is not valid JSON.');
  }
  if (!Array.isArray(data)) {
    throw new ServiceError('The catalogue file has an unexpected format.');
  }

  serverBooks = data as Book[];
  return serverBooks;
}

const normaliseIsbn = (isbn: string): string => isbn.replace(/[-\s]/g, '').toUpperCase();

function assertIsbnIsUnique(books: Book[], isbn: string, ignoreId?: number): void {
  const duplicate = books.some(
    (book) => book.id !== ignoreId && normaliseIsbn(book.isbn) === normaliseIsbn(isbn),
  );
  if (duplicate) throw new ServiceError('A book with this ISBN is already in the catalogue.');
}

function findBookIndex(books: Book[], id: number): number {
  const index = books.findIndex((book) => book.id === id);
  if (index === -1) throw new ServiceError('This book is no longer in the catalogue.');
  return index;
}

export async function getBooks(): Promise<Book[]> {
  const books = await loadServerBooks();
  return books.map((book) => ({ ...book }));
}

export async function createBook(input: BookInput): Promise<Book> {
  const books = await loadServerBooks();
  await simulateLatency();
  assertIsbnIsUnique(books, input.isbn);

  const newBook: Book = {
    ...input,
    id: Math.max(0, ...books.map((book) => book.id)) + 1,
    status: 'available',
    dueDate: null,
  };
  serverBooks = [...books, newBook];
  return { ...newBook };
}

export async function updateBook(id: number, input: BookInput): Promise<Book> {
  const books = await loadServerBooks();
  await simulateLatency();
  const index = findBookIndex(books, id);
  assertIsbnIsUnique(books, input.isbn, id);

  const updated: Book = { ...books[index], ...input };
  serverBooks = books.map((book) => (book.id === id ? updated : book));
  return { ...updated };
}

export async function deleteBook(id: number): Promise<void> {
  const books = await loadServerBooks();
  await simulateLatency();
  findBookIndex(books, id);
  serverBooks = books.filter((book) => book.id !== id);
}

/** Borrows or returns a book. Borrowing sets a due date; returning clears it. */
export async function setBookBorrowed(id: number, borrowed: boolean): Promise<Book> {
  const books = await loadServerBooks();
  await simulateLatency();
  const current = books[findBookIndex(books, id)];

  if (borrowed && current.status === 'borrowed') {
    throw new ServiceError('This book has already been borrowed.');
  }
  if (!borrowed && current.status === 'available') {
    throw new ServiceError('This book is already on the shelf.');
  }

  const dueDate = new Date(Date.now() + LOAN_PERIOD_DAYS * MS_PER_DAY).toISOString().slice(0, 10);
  const updated: Book = borrowed
    ? { ...current, status: 'borrowed', dueDate }
    : { ...current, status: 'available', dueDate: null };
  serverBooks = books.map((book) => (book.id === id ? updated : book));
  return { ...updated };
}
