import { isGenre, type Book, type BookInput } from '../types/book';
import type { Credentials } from '../types/auth';
import type { FormErrors } from '../types/common';

/** Form fields are always strings; they are converted to a BookInput on submit. */
export interface BookFormValues {
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publishedYear: string;
  description: string;
  coverUrl: string;
}

export const EMPTY_BOOK_FORM: BookFormValues = {
  title: '',
  author: '',
  isbn: '',
  genre: '',
  publishedYear: '',
  description: '',
  coverUrl: '',
};

const AUTHOR_PATTERN = /^[\p{L}][\p{L}\s.'-]*$/u;
const ISBN_PATTERN = /^(\d{13}|\d{9}[\dX])$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COVER_URL_PATTERN = /^(https?:\/\/.+|data:image\/[a-zA-Z0-9.+-]+;base64,.+)$/i;
const OLDEST_YEAR = 1000;

export function validateBookForm(values: BookFormValues): FormErrors<BookFormValues> {
  const errors: FormErrors<BookFormValues> = {};
  const title = values.title.trim();
  const author = values.author.trim();
  const isbn = values.isbn.replace(/[-\s]/g, '').toUpperCase();
  const description = values.description.trim();
  const coverUrl = values.coverUrl.trim();
  const currentYear = new Date().getFullYear();

  if (!title) errors.title = 'Enter the book title.';
  else if (title.length < 2) errors.title = 'The title must be at least 2 characters.';
  else if (title.length > 100) errors.title = 'The title must be 100 characters or fewer.';

  if (!author) errors.author = 'Enter the author’s name.';
  else if (author.length < 2) errors.author = 'The author’s name must be at least 2 characters.';
  else if (!AUTHOR_PATTERN.test(author)) {
    errors.author = 'Use letters, spaces, full stops, hyphens or apostrophes only.';
  }

  if (!isbn) errors.isbn = 'Enter the ISBN.';
  else if (!ISBN_PATTERN.test(isbn)) {
    errors.isbn = 'Enter a 10 or 13 digit ISBN. Hyphens are allowed.';
  }

  if (!values.genre) errors.genre = 'Choose a genre.';
  else if (!isGenre(values.genre)) errors.genre = 'Choose a genre from the list.';

  const year = Number(values.publishedYear);
  if (!values.publishedYear.trim()) errors.publishedYear = 'Enter the year of publication.';
  else if (!Number.isInteger(year) || year < OLDEST_YEAR || year > currentYear) {
    errors.publishedYear = `Enter a year between ${OLDEST_YEAR} and ${currentYear}.`;
  }

  if (!description) errors.description = 'Enter a short description.';
  else if (description.length < 10) errors.description = 'Write at least 10 characters.';
  else if (description.length > 300) errors.description = 'Keep the description to 300 characters.';

  if (coverUrl && !COVER_URL_PATTERN.test(coverUrl)) {
    errors.coverUrl = 'Enter a valid image URL (http:// or https://) or upload an image file.';
  }

  return errors;
}

export function validateLogin(values: Credentials): FormErrors<Credentials> {
  const errors: FormErrors<Credentials> = {};

  if (!values.email.trim()) errors.email = 'Enter your email address.';
  else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Enter an email address like name@example.com.';
  }

  if (!values.password) errors.password = 'Enter your password.';
  else if (values.password.length < 8) errors.password = 'Your password must be at least 8 characters.';

  return errors;
}

/** Converts validated form values into a typed BookInput. */
export function toBookInput(values: BookFormValues): BookInput {
  if (!isGenre(values.genre)) throw new Error(`Invalid genre: ${values.genre}`);
  const coverUrl = values.coverUrl.trim();
  return {
    title: values.title.trim(),
    author: values.author.trim(),
    isbn: values.isbn.replace(/[-\s]/g, '').toUpperCase(),
    genre: values.genre,
    publishedYear: Number(values.publishedYear),
    description: values.description.trim(),
    ...(coverUrl ? { coverUrl } : {}),
  };
}

export function bookToFormValues(book: Book): BookFormValues {
  return {
    title: book.title,
    author: book.author,
    isbn: book.isbn,
    genre: book.genre,
    publishedYear: String(book.publishedYear),
    description: book.description,
    coverUrl: book.coverUrl ?? '',
  };
}
