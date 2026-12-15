import { Suspense, useEffect, useRef } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import LoadingSpinner from './LoadingSpinner';
import Navbar from './Navbar';
import ToastContainer from './ToastContainer';

/** Shared layout: skip link, header, navigation, page content and footer. */
export default function AppLayout() {
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  // After a route change, move keyboard and screen-reader focus to the new page content.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    mainRef.current?.focus();
  }, [pathname]);

  return (
    <div className="app">
      <button type="button" className="skip-link" onClick={() => mainRef.current?.focus()}>
        Skip to main content
      </button>

      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="site-header__brand">
            Riverside Library
          </Link>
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
          <p>
            Demo application. Changes you make are kept in memory only and reset when you refresh the page.
          </p>
        </div>
      </footer>

      <ToastContainer />
    </div>
  );
}
