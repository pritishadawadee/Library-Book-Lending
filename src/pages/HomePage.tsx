import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import { useBooks } from '../hooks/useBooks';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { selectIsAuthenticated, useAuthStore } from '../store/authStore';
import { GENRES } from '../types/book';
import { GENRE_COLOURS } from '../utils/genreColours';

const SPINE_HEIGHTS_REM = [7, 9, 6, 10, 8, 6.5, 9.5];
const FEATURED_COUNT = 3;

export default function HomePage() {
  useDocumentTitle('Home');
  const { books, status, error, reload } = useBooks();
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  const availableBooks = books.filter((book) => book.status === 'available');

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div>
          <h1 id="hero-title">Find your next read at Riverside Library</h1>
          <p className="hero__lead">
            Browse the catalogue, see what is on the shelf today and, once you log in, borrow books and keep the
            collection up to date.
          </p>
          <div className="hero__actions">
            <Link className="btn btn--primary" to="/books">
              Browse the catalogue
            </Link>
            {!isAuthenticated && (
              <Link className="btn btn--secondary" to="/login">
                Log in
              </Link>
            )}
          </div>
        </div>

        <div className="shelf" aria-hidden="true">
          {GENRES.map((genre, index) => (
            <span
              key={genre}
              className="shelf__spine"
              style={{ '--spine': GENRE_COLOURS[genre], height: `${SPINE_HEIGHTS_REM[index]}rem` } as CSSProperties}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="available-title">
        <h2 id="available-title">Available to borrow now</h2>

        {status === 'loading' && <LoadingSpinner label="Loading the catalogue…" />}
        {status === 'error' && <ErrorMessage message={error ?? 'Please try again.'} onRetry={reload} />}
        {status === 'success' && (
          <>
            <p className="results-count">
              {availableBooks.length} of {books.length} books are on the shelf today.
            </p>
            <ul className="book-grid">
              {availableBooks.slice(0, FEATURED_COUNT).map((book) => (
                <li key={book.id}>
                  <BookCard book={book} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
