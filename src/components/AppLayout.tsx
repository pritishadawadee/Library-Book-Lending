import { Suspense, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import LoadingSpinner from './LoadingSpinner';
import Navbar from './Navbar';
import ToastContainer from './ToastContainer';

/** Shared layout: top ribbon, Open Library-style header with quick search, navigation, main content and footer. */
export default function AppLayout() {
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isFirstRender = useRef(true);
  const [headerQuery, setHeaderQuery] = useState('');

  // After a route change, move keyboard and screen-reader focus to the new page content.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    mainRef.current?.focus();
  }, [pathname]);

  const handleHeaderSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = headerQuery.trim();
    navigate(trimmed ? `/books?q=${encodeURIComponent(trimmed)}` : '/books');
  };

  return (
    <div className="app">
      <button type="button" className="skip-link" onClick={() => mainRef.current?.focus()}>
        Skip to main content
      </button>

      <div className="archive-ribbon">
        <div className="container archive-ribbon__inner">
          <p className="archive-ribbon__tag">
            <span aria-hidden="true">✿</span> Riverside Community Reading Room
          </p>
          <p className="archive-ribbon__note">Open-shelf book lending &amp; botanical catalogue</p>
        </div>
      </div>

      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="site-header__brand">
            <svg className="site-header__emblem" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <rect width="40" height="40" rx="8" fill="#5b3c99" />
              <path
                d="M9 12h9c2 0 2.5 1.2 2.5 2.5V29c-1.5-1.2-3.5-1.8-5.5-1.8H9V12Zm22 0h-9c-2 0-2.5 1.2-2.5 2.5V29c1.5-1.2 3.5-1.8 5.5-1.8h6V12Z"
                fill="#fbf9fe"
              />
              <path
                d="M29.5 10.5c1.6-1.4 3.5-1.2 4.2.5-.8 1.5-2.6 1.8-4.2-.5Z"
                fill="#e8c5e5"
              />
            </svg>
            <span>Riverside Library</span>
          </Link>

          <form className="header-search" role="search" aria-label="Quick catalogue search" onSubmit={handleHeaderSearch}>
            <label htmlFor="header-search-input" className="visually-hidden">
              Quick search catalogue
            </label>
            <input
              id="header-search-input"
              type="search"
              placeholder="Search title, author or ISBN…"
              value={headerQuery}
              onChange={(event) => setHeaderQuery(event.target.value)}
            />
            <button type="submit" className="header-search__btn">
              Search
            </button>
          </form>

          <Navbar />
        </div>
      </header>

      <main id="main-content" ref={mainRef} tabIndex={-1} className="container main">
        <Suspense fallback={<LoadingSpinner label="Loading page…" />}>
          <Outlet />
        </Suspense>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="site-footer__grid">
            <div>
              <h2 className="site-footer__heading">Discover</h2>
              <ul className="site-footer__links">
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <Link to="/books">Browse Catalogue</Link>
                </li>
                <li>
                  <Link to="/books?status=available">Available to Borrow</Link>
                </li>
                <li>
                  <Link to="/books?status=borrowed">Currently Borrowed</Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="site-footer__heading">Subjects</h2>
              <ul className="site-footer__links">
                <li>
                  <Link to="/books?genre=Fiction">Fiction</Link>
                </li>
                <li>
                  <Link to="/books?genre=Science%20Fiction">Science Fiction</Link>
                </li>
                <li>
                  <Link to="/books?genre=Fantasy">Fantasy</Link>
                </li>
                <li>
                  <Link to="/books?genre=Technology">Technology</Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="site-footer__heading">Library Desk</h2>
              <ul className="site-footer__links">
                <li>
                  <Link to="/login">Member Log in</Link>
                </li>
                <li>
                  <Link to="/books/new">Add a Book</Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="site-footer__bottom">
            <p>
              Riverside Library Demo SPA. Changes you make are kept in memory only and reset when you refresh the page.
            </p>
          </div>
        </div>
      </footer>

      <ToastContainer />
    </div>
  );
}
