import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BookForm from '../components/BookForm';
import PageHeader from '../components/PageHeader';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useBookStore } from '../store/bookStore';
import { useToastStore } from '../store/toastStore';
import type { BookInput } from '../types/book';

export default function AddBookPage() {
  useDocumentTitle('Add a book');
  const navigate = useNavigate();
  const addBook = useBookStore((state) => state.addBook);
  const showToast = useToastStore((state) => state.showToast);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (input: BookInput) => {
    setIsSubmitting(true);
    setSubmitError(null);
    const result = await addBook(input);
    setIsSubmitting(false);

    if (result.ok) {
      showToast(`Added “${input.title}” to the catalogue.`);
      navigate('/books');
    } else {
      setSubmitError(result.message);
    }
  };

  return (
    <>
      <PageHeader title="Add a book" description="Enter the details of the book to add to the catalogue." />
      <BookForm
        submitLabel="Add book"
        savingLabel="Adding…"
        isSubmitting={isSubmitting}
        submitError={submitError}
        onSubmit={handleSubmit}
      />
    </>
  );
}
