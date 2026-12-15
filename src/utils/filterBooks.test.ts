import { describe, expect, it } from 'vitest';
import { sampleBooks } from '../test/fixtures';
import { applyFilters, DEFAULT_FILTERS } from './filterBooks';

describe('applyFilters', () => {
  it('sorts by title by default', () => {
    expect(applyFilters(sampleBooks, DEFAULT_FILTERS).map((b) => b.title)).toEqual(['Clean Code', 'Dune', 'The Hobbit']);
  });

  it('searches title, author and ISBN case-insensitively', () => {
    expect(applyFilters(sampleBooks, { ...DEFAULT_FILTERS, query: 'tolkien' })).toHaveLength(1);
    expect(applyFilters(sampleBooks, { ...DEFAULT_FILTERS, query: '9780132350884' })[0].title).toBe('Clean Code');
  });

  it('filters by availability and genre', () => {
    expect(applyFilters(sampleBooks, { ...DEFAULT_FILTERS, status: 'available' })).toHaveLength(2);
    expect(applyFilters(sampleBooks, { ...DEFAULT_FILTERS, genre: 'Fantasy' })).toHaveLength(1);
  });

  it('does not change the original array', () => {
    const copy = [...sampleBooks];
    applyFilters(sampleBooks, { ...DEFAULT_FILTERS, sort: 'oldest' });
    expect(sampleBooks).toEqual(copy);
  });
});
