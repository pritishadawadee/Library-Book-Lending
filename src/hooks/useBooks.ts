import { useEffect } from 'react';
import { useBookStore } from '../store/bookStore';

/** Loads the catalogue once (on first use) and exposes it to any page. */
export function useBooks() {
  const books = useBookStore((state) => state.books);
  const status = useBookStore((state) => state.status);
  const error = useBookStore((state) => state.error);
  const loadBooks = useBookStore((state) => state.loadBooks);

  useEffect(() => {
    if (status === 'idle') void loadBooks();
  }, [status, loadBooks]);

  return {
    books,
    // "idle" is the instant before the first request starts, so treat it as loading.
    status: status === 'idle' ? ('loading' as const) : status,
    error,
    reload: loadBooks,
  };
}
