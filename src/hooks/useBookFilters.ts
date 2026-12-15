import { useMemo, useState } from 'react';
import type { Book } from '../types/book';
import { applyFilters, DEFAULT_FILTERS, type BookFilters } from '../utils/filterBooks';

/** Search, filter and sort state. It is local because only the catalogue page needs it. */
export function useBookFilters(books: Book[]) {
  const [filters, setFilters] = useState<BookFilters>(DEFAULT_FILTERS);

  const filteredBooks = useMemo(() => applyFilters(books, filters), [books, filters]);

  const updateFilter = <K extends keyof BookFilters>(key: K, value: BookFilters[K]) =>
    setFilters((previous) => ({ ...previous, [key]: value }));

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const hasActiveFilters =
    filters.query !== '' || filters.genre !== 'all' || filters.status !== 'all';

  return { filters, filteredBooks, updateFilter, resetFilters, hasActiveFilters };
}
