import type { Book, BookStatus, Genre } from '../types/book';

export type SortOption = 'title' | 'newest' | 'oldest';

export interface BookFilters {
  query: string;
  genre: Genre | 'all';
  status: BookStatus | 'all';
  sort: SortOption;
}

export const DEFAULT_FILTERS: BookFilters = { query: '', genre: 'all', status: 'all', sort: 'title' };

const sorters: Record<SortOption, (a: Book, b: Book) => number> = {
  title: (a, b) => a.title.localeCompare(b.title),
  newest: (a, b) => b.publishedYear - a.publishedYear,
  oldest: (a, b) => a.publishedYear - b.publishedYear,
};

/** Returns a new, filtered and sorted array; the original list is never changed. */
export function applyFilters(books: Book[], filters: BookFilters): Book[] {
  const query = filters.query.trim().toLowerCase();

  return books
    .filter((book) => filters.genre === 'all' || book.genre === filters.genre)
    .filter((book) => filters.status === 'all' || book.status === filters.status)
    .filter(
      (book) =>
        !query ||
        [book.title, book.author, book.isbn].some((field) => field.toLowerCase().includes(query)),
    )
    .sort(sorters[filters.sort]);
}
