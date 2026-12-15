import type { CSSProperties } from 'react';
import type { Book } from '../types/book';
import { GENRE_COLOURS } from '../utils/genreColours';

interface BookCoverProps {
  book: Pick<Book, 'genre' | 'publishedYear'>;
  size?: 'sm' | 'lg';
}

/** Decorative book-cover miniature with a spine fold and pressed-lavender emblem. */
export default function BookCover({ book, size = 'sm' }: BookCoverProps) {
  const coverStyle = { '--cover-color': GENRE_COLOURS[book.genre] } as CSSProperties;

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
