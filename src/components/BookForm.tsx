import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from '../hooks/useForm';
import { GENRES, isGenre, type BookInput } from '../types/book';
import { EMPTY_BOOK_FORM, toBookInput, validateBookForm, type BookFormValues } from '../utils/validation';
import BookCover from './BookCover';
import Button from './Button';
import ErrorMessage from './ErrorMessage';
import FormField from './FormField';

const MAX_COVER_FILE_BYTES = 2 * 1024 * 1024;

interface BookFormProps {
  /** Pre-populates the fields when editing. Leave out when adding a new book. */
  initialValues?: BookFormValues;
  submitLabel: string;
  savingLabel: string;
  isSubmitting: boolean;
  submitError: string | null;
  onSubmit: (input: BookInput) => void;
}

export default function BookForm({
  initialValues = EMPTY_BOOK_FORM,
  submitLabel,
  savingLabel,
  isSubmitting,
  submitError,
  onSubmit,
}: BookFormProps) {
  const { values, isValid, getFieldProps, setFieldValue, getError, touchAll } = useForm(
    initialValues,
    validateBookForm,
  );
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid) {
      touchAll();
      return;
    }
    onSubmit(toBookInput(values));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select an image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > MAX_COVER_FILE_BYTES) {
      setUploadError('Please choose an image smaller than 2 MB.');
      return;
    }

    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFieldValue('coverUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const previewBook = {
    title: values.title.trim() || 'Book preview',
    isbn: values.isbn,
    genre: isGenre(values.genre) ? values.genre : 'Fiction',
    publishedYear: Number(values.publishedYear) || new Date().getFullYear(),
    coverUrl: values.coverUrl.trim() || undefined,
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {submitError && <ErrorMessage title="The book was not saved" message={submitError} />}
      <p className="field__hint">Fields marked with * are required.</p>

      <FormField id="title" label="Title" required error={getError('title')}>
        {(control) => <input {...control} {...getFieldProps('title')} type="text" autoComplete="off" />}
      </FormField>

      <FormField id="author" label="Author" required error={getError('author')}>
        {(control) => <input {...control} {...getFieldProps('author')} type="text" autoComplete="off" />}
      </FormField>

      <div className="form__row">
        <FormField id="isbn" label="ISBN" required hint="10 or 13 digits." error={getError('isbn')}>
          {(control) => (
            <input {...control} {...getFieldProps('isbn')} type="text" inputMode="numeric" autoComplete="off" />
          )}
        </FormField>

        <FormField id="publishedYear" label="Year published" required error={getError('publishedYear')}>
          {(control) => (
            <input {...control} {...getFieldProps('publishedYear')} type="text" inputMode="numeric" autoComplete="off" />
          )}
        </FormField>
      </div>

      <FormField id="genre" label="Genre" required error={getError('genre')}>
        {(control) => (
          <select {...control} {...getFieldProps('genre')}>
            <option value="">Select a genre</option>
            {GENRES.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        )}
      </FormField>

      <FormField
        id="description"
        label="Description"
        required
        hint="10 to 300 characters."
        error={getError('description')}
      >
        {(control) => <textarea {...control} {...getFieldProps('description')} rows={4} />}
      </FormField>

      <div className="cover-field">
        <div className="cover-field__preview">
          <BookCover book={previewBook} size="sm" />
          <span className="field__hint">Cover preview</span>
        </div>

        <div className="cover-field__inputs">
          <FormField
            id="coverUrl"
            label="Cover image URL (optional)"
            hint="Paste an image URL, upload a file below, or leave blank to fetch by ISBN."
            error={getError('coverUrl')}
          >
            {(control) => (
              <input
                {...control}
                {...getFieldProps('coverUrl')}
                type="url"
                placeholder="https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg"
                autoComplete="off"
              />
            )}
          </FormField>

          <div className="field">
            <label htmlFor="coverFile">Upload cover image (optional)</label>
            <input
              id="coverFile"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
            />
            {uploadError && <p className="field__error">{uploadError}</p>}
            {values.coverUrl && (
              <div>
                <Button variant="secondary" onClick={() => setFieldValue('coverUrl', '')}>
                  Clear custom cover
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="form__actions">
        <Button type="submit" disabled={!isValid} isLoading={isSubmitting} loadingText={savingLabel}>
          {submitLabel}
        </Button>
        <Link className="btn btn--secondary" to="/books">
          Cancel
        </Link>
      </div>
      {!isValid && <p className="field__hint">The save button turns on when every field is valid.</p>}
    </form>
  );
}
