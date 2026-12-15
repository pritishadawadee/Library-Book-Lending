import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BookCover from '../components/BookCover';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useBooks } from '../hooks/useBooks';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { selectIsAuthenticated, useAuthStore } from '../store/authStore';
import { useBookStore } from '../store/bookStore';
import { useToastStore } from '../store/toastStore';

const formatDate = (isoDate: string): string =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default function BookDetailsPage() {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const { books, status, error, reload } = useBooks();
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const removeBook = useBookStore((state) => state.removeBook);
  const setBorrowed = useBookStore((state) => state.setBorrowed);
  const showToast = useToastStore((state) => state.showToast);

  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isWorking, setIsWorking] = useState(false);

  const book = books.find((candidate) => String(candidate.id) === bookId);
  useDocumentTitle(book?.title ?? 'Book details');

  if (status === 'loading') return <LoadingSpinner label="Loading book details…" />;
  if (status === 'error') return <ErrorMessage message={error ?? 'Please try again.'} onRetry={reload} />;
  if (!book) {
    return (
      <EmptyState
        title="Book not found"
        message="This book is not in the catalogue. It may have been deleted."
        action={
          <Link className="btn btn--primary" to="/books">
            Back to the catalogue
          </Link>
        }
      />
    );
  }

  const handleToggleBorrow = async () => {
    setIsWorking(true);
    const willBorrow = book.status === 'available';
    const result = await setBorrowed(book.id, willBorrow);
    setIsWorking(false);
    if (result.ok) showToast(willBorrow ? `You borrowed “${book.title}”.` : `You returned “${book.title}”.`);
    else showToast(result.message, 'error');
  };

  const handleDelete = async () => {
    setIsWorking(true);
    const result = await removeBook(book.id);
    setIsWorking(false);
    setIsConfirmingDelete(false);
    if (result.ok) {
      showToast(`Deleted “${book.title}”.`);
      navigate('/books');
    } else {
      showToast(result.message, 'error');
    }
  };

  return (
    <>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/books">Catalogue</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/books?genre=${encodeURIComponent(book.genre)}`}>{book.genre}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{book.title}</span>
      </nav>

      <PageHeader title={book.title} description={`by ${book.author}`} />

      <section className="details" aria-label="Book details">
        <aside className="details__sidebar">
          <BookCover book={book} size="lg" />
          <StatusBadge status={book.status} />
          {book.dueDate && <span className="details__due">Due back {formatDate(book.dueDate)}</span>}

          {isAuthenticated ? (
            <div className="details__sidebar-actions">
              <Button onClick={handleToggleBorrow} isLoading={isWorking} loadingText="Updating…">
                {book.status === 'available' ? 'Borrow this book' : 'Return this book'}
              </Button>
              <Link className="btn btn--secondary" to={`/books/${book.id}/edit`}>
                Edit book
              </Link>
              <Button variant="danger" onClick={() => setIsConfirmingDelete(true)}>
                Delete book
              </Button>
            </div>
          ) : (
            <Link className="btn btn--primary" to="/login">
              Log in to borrow
            </Link>
          )}
        </aside>

        <div className="details__main">
          <div className="details__description">
            <p>{book.description}</p>
          </div>

          <dl className="details__list">
            <div>
              <dt>Genre</dt>
              <dd>{book.genre}</dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>{book.publishedYear}</dd>
            </div>
            <div>
              <dt>ISBN</dt>
              <dd>{book.isbn}</dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>
                <StatusBadge status={book.status} />
                {book.dueDate && <span className="details__due">Due back {formatDate(book.dueDate)}</span>}
              </dd>
            </div>
          </dl>

          {!isAuthenticated && (
            <p>
              <Link to="/login">Log in</Link> to borrow, return or edit this book.
            </p>
          )}

          <p>
            <Link to="/books">← Back to the catalogue</Link>
          </p>
        </div>
      </section>

      <ConfirmDialog
        open={isConfirmingDelete}
        title="Delete this book?"
        message={`“${book.title}” will be removed from the catalogue. This cannot be undone.`}
        confirmLabel="Delete book"
        processingLabel="Deleting…"
        isProcessing={isWorking}
        onConfirm={handleDelete}
        onCancel={() => setIsConfirmingDelete(false)}
      />
    </>
  );
}
