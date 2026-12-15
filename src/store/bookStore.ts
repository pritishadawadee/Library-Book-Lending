import { create } from 'zustand';
import * as bookService from '../services/bookService';
import { getErrorMessage } from '../services/errors';
import type { Book, BookInput } from '../types/book';
import type { LoadStatus, OperationResult } from '../types/common';

interface BookState {
  books: Book[];
  status: LoadStatus;
  error: string | null;
  loadBooks: () => Promise<void>;
  addBook: (input: BookInput) => Promise<OperationResult>;
  editBook: (id: number, input: BookInput) => Promise<OperationResult>;
  removeBook: (id: number) => Promise<OperationResult>;
  setBorrowed: (id: number, borrowed: boolean) => Promise<OperationResult>;
}

/** Runs a service call and turns any failure into a friendly OperationResult. */
async function attempt(action: () => Promise<void>): Promise<OperationResult> {
  try {
    await action();
    return { ok: true };
  } catch (error) {
    return { ok: false, message: getErrorMessage(error) };
  }
}

/**
 * Holds the "server state" (the books) fetched through the service layer.
 * Keeping it in one store means every page shares one cached copy, so the list
 * updates instantly after any create, update or delete without refetching.
 */
export const useBookStore = create<BookState>()((set, get) => ({
  books: [],
  status: 'idle',
  error: null,

  loadBooks: async () => {
    if (get().status === 'loading') return;
    set({ status: 'loading', error: null });
    try {
      const books = await bookService.getBooks();
      set({ books, status: 'success' });
    } catch (error) {
      set({ status: 'error', error: getErrorMessage(error) });
    }
  },

  addBook: (input) =>
    attempt(async () => {
      const book = await bookService.createBook(input);
      set((state) => ({ books: [...state.books, book] }));
    }),

  editBook: (id, input) =>
    attempt(async () => {
      const updated = await bookService.updateBook(id, input);
      set((state) => ({ books: state.books.map((book) => (book.id === id ? updated : book)) }));
    }),

  removeBook: (id) =>
    attempt(async () => {
      await bookService.deleteBook(id);
      set((state) => ({ books: state.books.filter((book) => book.id !== id) }));
    }),

  setBorrowed: (id, borrowed) =>
    attempt(async () => {
      const updated = await bookService.setBookBorrowed(id, borrowed);
      set((state) => ({ books: state.books.map((book) => (book.id === id ? updated : book)) }));
    }),
}));
