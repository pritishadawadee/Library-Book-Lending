import { useEffect, useState, type CSSProperties } from 'react';
import type { Book } from '../types/book';
import { GENRE_COLOURS } from '../utils/genreColours';

interface BookCoverProps {
  book: Pick<Book, 'title' | 'isbn' | 'genre' | 'publishedYear' | 'coverUrl'>;
  size?: 'sm' | 'lg';
}

/** Resolves either a custom cover URL or the official Open Library Covers API image by ISBN. */
export function getBookCoverUrl(
  book: Pick<Book, 'isbn' | 'coverUrl'>,
  size: 'sm' | 'lg' = 'sm',
): string | null {
  if (book.coverUrl?.trim()) return book.coverUrl.trim();
  const cleanIsbn = book.isbn.replace(/[-\s]/g, '').toUpperCase();
  if (!cleanIsbn) return null;
  const olSize = size === 'lg' ? 'L' : 'M';
  return `https://covers.openlibrary.org/b/isbn/${cleanIsbn}-${olSize}.jpg?default=false`;
}

/** Displays the book's Open Library cover image and falls back to a styled lavender/floral cover if unavailable. */
export default function BookCover({ book, size = 'sm' }: BookCoverProps) {
  const coverStyle = { '--cover-color': GENRE_COLOURS[book.genre] } as CSSProperties;
  const coverSrc = getBookCoverUrl(book, size);
  const [hasImageError, setHasImageError] = useState(false);

  useEffect(() => {
    setHasImageError(false);
  }, [coverSrc]);

  if (coverSrc && !hasImageError) {
    return (
      <div className={`book-cover book-cover--${size} book-cover--image`} style={coverStyle}>
        <img
          src={coverSrc}
          alt={`Cover of ${book.title}`}
          className="book-cover__img"
          loading="lazy"
          decoding="async"
          onError={() => setHasImageError(true)}
        />
        <span className="book-cover__spine" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className={`book-cover book-cover--${size}`} style={coverStyle} aria-hidden="true">
      <span className="book-cover__spine" />
      <svg className="book-cover__motif" viewBox="0 0 32 32" fill="none">
        <path
          d="M16 28V9M16 14c-3.5 0-6-2-6-5 3 0 6 1.8 6 5Zm0 6c3.5 0 6-2 6-5-3 0-6 1.8-6 5Zm0-13c-1.8-2.2-1.8-4.5 0-6 1.8 1.5 1.8 3.8 0 6Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="book-cover__lines">
        <span />
        <span />
      </div>
      <span className="book-cover__badge">{book.publishedYear}</span>
    </div>
  );
}
