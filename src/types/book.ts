export const GENRES = [
  'Fiction',
  'Science Fiction',
  'Fantasy',
  'Mystery',
  'Biography',
  'History',
  'Technology',
] as const;

export type Genre = (typeof GENRES)[number];
export type BookStatus = 'available' | 'borrowed';

/** A book record, matching the structure of public/data/books.json. */
export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  genre: Genre;
  publishedYear: number;
  description: string;
  /** Optional custom cover image URL; falls back to Open Library ISBN covers when omitted. */
  coverUrl?: string;
  status: BookStatus;
  /** ISO date (YYYY-MM-DD) when a borrowed book is due back, otherwise null. */
  dueDate: string | null;
}

/** The fields a librarian enters when adding or editing a book. */
export type BookInput = Omit<Book, 'id' | 'status' | 'dueDate'>;

export function isGenre(value: string): value is Genre {
  return GENRES.some((genre) => genre === value);
}
