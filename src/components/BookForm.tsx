import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from '../hooks/useForm';
import { GENRES, type BookInput } from '../types/book';
import { EMPTY_BOOK_FORM, toBookInput, validateBookForm, type BookFormValues } from '../utils/validation';
import Button from './Button';
import ErrorMessage from './ErrorMessage';
import FormField from './FormField';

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
  const { values, isValid, getFieldProps, getError, touchAll } = useForm(initialValues, validateBookForm);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid) {
      touchAll();
      return;
    }
    onSubmit(toBookInput(values));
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
