import type { Book } from '../types/book';

export const sampleBooks: Book[] = [
  { id: 1, title: 'Dune', author: 'Frank Herbert', isbn: '9780441013593', genre: 'Science Fiction', publishedYear: 1965, description: 'A desert planet and a struggle for spice.', status: 'borrowed', dueDate: '2027-01-09' },
  { id: 2, title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '9780547928227', genre: 'Fantasy', publishedYear: 1937, description: 'A hobbit joins a quest to reclaim a mountain.', status: 'available', dueDate: null },
  { id: 3, title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', genre: 'Technology', publishedYear: 2008, description: 'Advice on writing readable software.', status: 'available', dueDate: null },
];
