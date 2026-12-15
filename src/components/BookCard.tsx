import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Book } from '../types/book';
import { GENRE_COLOURS } from '../utils/genreColours';
import BookCover from './BookCover';
import StatusBadge from './StatusBadge';

interface BookCardProps {
  book: Book;
  /** Optional buttons or links, supplied by the page using the card. */
  actions?: ReactNode;
}

export default function BookCard({ book, actions }: BookCardProps) {
  const spineStyle = { '--spine': GENRE_COLOURS[book.genre] } as CSSProperties;

  return (
    <article className="book-card" style={spineStyle}>
      <div className="book-card__layout">
        <BookCover book={book} size="sm" />
        <div className="book-card__body">
          <h3 className="book-card__title">
            <Link to={`/books/${book.id}`}>{book.title}</Link>
          </h3>
          <p className="book-card__author">{book.author}</p>
          <p className="book-card__meta">
            {book.genre}, {book.publishedYear}
          </p>
          <StatusBadge status={book.status} />
          {book.dueDate && <p className="book-card__due">Due back {book.dueDate}</p>}
        </div>
      </div>
      {actions && <div className="book-card__actions">{actions}</div>}
    </article>
  );
}
