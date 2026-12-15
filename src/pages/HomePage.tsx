import { useState, type CSSProperties, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BookCard from '../components/BookCard';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import { useBooks } from '../hooks/useBooks';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { selectIsAuthenticated, useAuthStore } from '../store/authStore';
import { GENRES } from '../types/book';
import { GENRE_COLOURS } from '../utils/genreColours';

const FEATURED_COUNT = 3;

export default function HomePage() {
  useDocumentTitle('Home');
  const navigate = useNavigate();
  const { books, status, error, reload } = useBooks();
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const [heroQuery, setHeroQuery] = useState('');

  const availableBooks = books.filter((book) => book.status === 'available');
  const borrowedBooks = books.filter((book) => book.status === 'borrowed');

  const handleHeroSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = heroQuery.trim();
    navigate(trimmed ? `/books?q=${encodeURIComponent(trimmed)}` : '/books');
  };

  return (
    <>
      <section className="welcome-panel" aria-labelledby="hero-title">
        <div className="welcome-panel__grid">
          <div>
            <span className="welcome-panel__eyebrow">
              <span aria-hidden="true">✿</span> Lavender Reading Room
            </span>
            <h1 id="hero-title">Welcome to Riverside Library</h1>
            <p className="welcome-panel__lead">
              Explore our community shelves, search by title, author or ISBN, and borrow books in a calm botanical
              reading space.
            </p>

            <form className="hero-search" role="search" aria-label="Home catalogue search" onSubmit={handleHeroSearch}>
              <label htmlFor="hero-search-input" className="visually-hidden">
                Search the library catalogue
              </label>
              <input
                id="hero-search-input"
                type="search"
                placeholder="Find a book, author, or ISBN…"
                value={heroQuery}
                onChange={(event) => setHeroQuery(event.target.value)}
              />
              <button type="submit" className="btn btn--primary">
                Search catalogue
              </button>
            </form>

            <div className="welcome-panel__actions">
              <Link className="btn btn--secondary" to="/books">
                Browse all books
              </Link>
              {!isAuthenticated && (
                <Link className="btn btn--secondary" to="/login">
                  Log in to borrow
                </Link>
              )}
            </div>
          </div>

          <div className="floral-showcase" aria-hidden="true">
            <svg className="floral-showcase__art" viewBox="0 0 220 170" fill="none">
              <rect x="28" y="28" width="164" height="114" rx="14" fill="#ffffff" stroke="#cbbbe4" strokeWidth="2" />
              <path d="M52 118h116" stroke="#8f72c2" strokeWidth="5" strokeLinecap="round" />
              <rect x="64" y="64" width="22" height="52" rx="3" fill="#6940a5" />
              <rect x="90" y="52" width="24" height="64" rx="3" fill="#8f3c6a" />
              <rect x="118" y="70" width="20" height="46" rx="3" fill="#4d489c" />
              <rect x="142" y="58" width="22" height="58" rx="3" fill="#376f63" />
              <path
                d="M46 112c-8-14-6-32 4-44M46 92c-8-2-13-8-13-15 7 0 13 5 13 15Zm1-14c6-4 12-4 15 1-5 4-11 4-15-1Z"
                stroke="#5b3c99"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="176" cy="46" r="5" fill="#d9b9e6" />
              <circle cx="188" cy="58" r="3.5" fill="#e8c5e5" />
            </svg>
            <p className="floral-showcase__caption">
              {status === 'success'
                ? `${availableBooks.length} of ${books.length} books on the shelf today`
                : 'Open-shelf community lending'}
            </p>
          </div>
        </div>

        <div className="welcome-tiles">
          <article className="welcome-tile">
            <div>
              <h2 className="welcome-tile__title">
                <span aria-hidden="true">✿</span> Borrow Available Books
              </h2>
              <p className="welcome-tile__text">
                Check what is ready to borrow today with clear 14-day loan tracking.
              </p>
            </div>
            <Link className="welcome-tile__link" to="/books?status=available">
              See available books →
            </Link>
          </article>

          <article className="welcome-tile">
            <div>
              <h2 className="welcome-tile__title">
                <span aria-hidden="true">✿</span> Browse by Subject
              </h2>
              <p className="welcome-tile__text">
                Jump straight into Fiction, Fantasy, Science Fiction, Mystery, History or Tech.
              </p>
            </div>
            <Link className="welcome-tile__link" to="/books">
              Explore {GENRES.length} genres →
            </Link>
          </article>

          <article className="welcome-tile">
            <div>
              <h2 className="welcome-tile__title">
                <span aria-hidden="true">✿</span> Curator &amp; Reader Desk
              </h2>
              <p className="welcome-tile__text">
                {isAuthenticated
                  ? 'You are signed in and ready to add, edit or borrow titles.'
                  : 'Log in with the demo reader account to borrow books and manage records.'}
              </p>
            </div>
            <Link className="welcome-tile__link" to={isAuthenticated ? '/books/new' : '/login'}>
              {isAuthenticated ? 'Add a new book →' : 'Go to Log in →'}
            </Link>
          </article>
        </div>
      </section>

      <section className="shelf-section" aria-labelledby="available-title">
        <div className="shelf-section__header">
          <h2 id="available-title">Available to borrow now</h2>
          <Link className="shelf-section__more" to="/books?status=available">
            See all available →
          </Link>
        </div>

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
            <div className="shelf-rail" aria-hidden="true" />
          </>
        )}
      </section>

      {status === 'success' && borrowedBooks.length > 0 && (
        <section className="shelf-section" aria-labelledby="borrowed-title">
          <div className="shelf-section__header">
            <h2 id="borrowed-title">Currently out on loan</h2>
            <Link className="shelf-section__more" to="/books?status=borrowed">
              See all borrowed →
            </Link>
          </div>
          <ul className="book-grid">
            {borrowedBooks.slice(0, FEATURED_COUNT).map((book) => (
              <li key={book.id}>
                <BookCard book={book} />
              </li>
            ))}
          </ul>
          <div className="shelf-rail" aria-hidden="true" />
        </section>
      )}

      <section className="shelf-section" aria-labelledby="subjects-title">
        <div className="shelf-section__header">
          <h2 id="subjects-title">Browse by subject</h2>
          <Link className="shelf-section__more" to="/books">
            Full catalogue →
          </Link>
        </div>

        <ul className="subject-grid">
          {GENRES.map((genre) => {
            const count = books.filter((book) => book.genre === genre).length;
            const style = { '--subject-accent': GENRE_COLOURS[genre] } as CSSProperties;
            return (
              <li key={genre}>
                <Link className="subject-card" to={`/books?genre=${encodeURIComponent(genre)}`} style={style}>
                  <span className="subject-card__name">{genre}</span>
                  <span className="subject-card__count">
                    {status === 'success' ? `${count} ${count === 1 ? 'book' : 'books'}` : 'Explore genre'}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
