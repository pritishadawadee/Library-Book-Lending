import { useState } from 'react';
import { Link } from 'react-router-dom';
import BookCard from '../components/BookCard';
import BookFilters from '../components/BookFilters';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import PageHeader from '../components/PageHeader';
import { useBookFilters } from '../hooks/useBookFilters';
import { useBooks } from '../hooks/useBooks';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { selectIsAuthenticated, useAuthStore } from '../store/authStore';
import { useBookStore } from '../store/bookStore';
import { useToastStore } from '../store/toastStore';
import type { Book } from '../types/book';

export default function BooksPage() {
  useDocumentTitle('Catalogue');
  const { books, status, error, reload } = useBooks();
  const { filters, filteredBooks, updateFilter, resetFilters, hasActiveFilters } = useBookFilters(books);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const removeBook = useBookStore((state) => state.removeBook);
  const showToast = useToastStore((state) => state.showToast);

  // Local state: which book is awaiting delete confirmation is only relevant to this page.
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!bookToDelete) return;
    setIsDeleting(true);
    const result = await removeBook(bookToDelete.id);
    setIsDeleting(false);

    if (result.ok) showToast(`Deleted “${bookToDelete.title}”.`);
    else showToast(result.message, 'error');
    setBookToDelete(null);
  };

  const headerAction = isAuthenticated ? (
    <Link className="btn btn--primary" to="/books/new">
      Add a book
    </Link>
  ) : (
    <Link className="btn btn--secondary" to="/login">
      Log in to manage books
    </Link>
  );

  return (
    <>
      <PageHeader
        title="Library catalogue"
        description="Search the collection and check which books are on the shelf."
        actions={headerAction}
      />

      {status === 'loading' && <LoadingSpinner label="Loading the catalogue…" />}
      {status === 'error' && <ErrorMessage message={error ?? 'Please try again.'} onRetry={reload} />}

      {status === 'success' && (
        <>
          <BookFilters
            filters={filters}
            hasActiveFilters={hasActiveFilters}
            onChange={updateFilter}
            onReset={resetFilters}
          />

          <h2 className="visually-hidden">Books</h2>
          <p className="results-count" aria-live="polite">
            Showing {filteredBooks.length} of {books.length} books.
          </p>

          {books.length === 0 && (
            <EmptyState
              title="The catalogue is empty"
              message="There are no books yet."
              action={
                isAuthenticated ? (
                  <Link className="btn btn--primary" to="/books/new">
                    Add the first book
                  </Link>
                ) : undefined
              }
            />
          )}

          {books.length > 0 && filteredBooks.length === 0 && (
            <EmptyState
              title="No books match your search"
              message="Try a different search term or clear the filters."
              action={<Button onClick={resetFilters}>Clear filters</Button>}
            />
          )}

          <ul className="book-grid">
            {filteredBooks.map((book) => (
              <li key={book.id}>
                <BookCard
                  book={book}
                  actions={
                    isAuthenticated && (
                      <>
                        <Link className="btn btn--secondary" to={`/books/${book.id}/edit`} aria-label={`Edit ${book.title}`}>
                          Edit
                        </Link>
                        <Button variant="danger" onClick={() => setBookToDelete(book)} aria-label={`Delete ${book.title}`}>
                          Delete
                        </Button>
                      </>
                    )
                  }
                />
              </li>
            ))}
          </ul>
        </>
      )}

      <ConfirmDialog
        open={bookToDelete !== null}
        title="Delete this book?"
        message={`“${bookToDelete?.title ?? ''}” will be removed from the catalogue. This cannot be undone.`}
        confirmLabel="Delete book"
        processingLabel="Deleting…"
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setBookToDelete(null)}
      />
    </>
  );
}
