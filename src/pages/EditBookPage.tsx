import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BookForm from '../components/BookForm';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import PageHeader from '../components/PageHeader';
import { useBooks } from '../hooks/useBooks';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useBookStore } from '../store/bookStore';
import { useToastStore } from '../store/toastStore';
import type { BookInput } from '../types/book';
import { bookToFormValues } from '../utils/validation';

export default function EditBookPage() {
  useDocumentTitle('Edit book');
  const { bookId } = useParams();
  const navigate = useNavigate();
  const { books, status, error, reload } = useBooks();
  const editBook = useBookStore((state) => state.editBook);
  const showToast = useToastStore((state) => state.showToast);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const book = books.find((candidate) => String(candidate.id) === bookId);

  if (status === 'loading') return <LoadingSpinner label="Loading book details…" />;
  if (status === 'error') return <ErrorMessage message={error ?? 'Please try again.'} onRetry={reload} />;
  if (!book) {
    return (
      <EmptyState
        title="Book not found"
        message="This book is not in the catalogue, so it cannot be edited."
        action={
          <Link className="btn btn--primary" to="/books">
            Back to the catalogue
          </Link>
        }
      />
    );
  }

  const handleSubmit = async (input: BookInput) => {
    setIsSubmitting(true);
    setSubmitError(null);
    const result = await editBook(book.id, input);
    setIsSubmitting(false);

    if (result.ok) {
      showToast(`Saved changes to “${input.title}”.`);
      navigate(`/books/${book.id}`);
    } else {
      setSubmitError(result.message);
    }
  };

  return (
    <>
      <PageHeader title="Edit book" description={`Update the details for “${book.title}”.`} />
      <BookForm
        key={book.id}
        initialValues={bookToFormValues(book)}
        submitLabel="Save changes"
        savingLabel="Saving…"
        isSubmitting={isSubmitting}
        submitError={submitError}
        onSubmit={handleSubmit}
      />
    </>
  );
}
