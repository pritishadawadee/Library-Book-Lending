import { describe, expect, it } from 'vitest';
import { toBookInput, validateBookForm, validateLogin, type BookFormValues } from './validation';

const validValues: BookFormValues = {
  title: 'Dune',
  author: 'Frank Herbert',
  isbn: '978-0-441-01359-3',
  genre: 'Science Fiction',
  publishedYear: '1965',
  description: 'A desert planet and a struggle for spice.',
};

describe('validateBookForm', () => {
  it('accepts a fully valid book', () => {
    expect(validateBookForm(validValues)).toEqual({});
  });

  it('reports a message for every empty required field', () => {
    const errors = validateBookForm({ title: '', author: '', isbn: '', genre: '', publishedYear: '', description: '' });
    expect(Object.keys(errors)).toHaveLength(6);
  });

  it.each([
    ['isbn', '12345', 'Enter a 10 or 13 digit ISBN. Hyphens are allowed.'],
    ['author', 'R2D2 99', 'Use letters, spaces, full stops, hyphens or apostrophes only.'],
    ['description', 'Too short', 'Write at least 10 characters.'],
  ])('rejects an invalid %s', (field, value, message) => {
    const errors = validateBookForm({ ...validValues, [field]: value });
    expect(errors[field as keyof BookFormValues]).toBe(message);
  });

  it('rejects a year in the future', () => {
    const errors = validateBookForm({ ...validValues, publishedYear: '3000' });
    expect(errors.publishedYear).toMatch(/Enter a year between/);
  });
});

describe('validateLogin', () => {
  it('requires a valid email and a password of at least 8 characters', () => {
    expect(validateLogin({ email: 'not-an-email', password: 'short' })).toEqual({
      email: 'Enter an email address like name@example.com.',
      password: 'Your password must be at least 8 characters.',
    });
    expect(validateLogin({ email: 'a@b.co', password: 'long-enough' })).toEqual({});
  });
});

describe('toBookInput', () => {
  it('cleans the ISBN and converts the year to a number', () => {
    expect(toBookInput(validValues)).toMatchObject({ isbn: '9780441013593', publishedYear: 1965 });
  });
});
