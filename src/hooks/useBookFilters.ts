import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { isGenre, type Book, type BookStatus } from '../types/book';
import { applyFilters, DEFAULT_FILTERS, type BookFilters } from '../utils/filterBooks';

function parseStatusParam(value: string | null): BookStatus | 'all' {
  return value === 'available' || value === 'borrowed' ? value : 'all';
}

function readFiltersFromParams(params: URLSearchParams): BookFilters {
  const query = params.get('q') ?? '';
  const genreParam = params.get('genre');
  const statusParam = params.get('status');

  return {
    ...DEFAULT_FILTERS,
    query,
    genre: genreParam && isGenre(genreParam) ? genreParam : 'all',
    status: parseStatusParam(statusParam),
  };
}

/** Search, filter and sort state. Reads initial query/genre/status from the URL when linked from Home or the header. */
export function useBookFilters(books: Book[]) {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramString = searchParams.toString();

  const [filters, setFilters] = useState<BookFilters>(() => readFiltersFromParams(searchParams));

  useEffect(() => {
    setFilters((previous) => {
      const nextFromUrl = readFiltersFromParams(new URLSearchParams(paramString));
      if (!paramString) return previous;
      return { ...nextFromUrl, sort: previous.sort };
    });
  }, [paramString]);

  const filteredBooks = useMemo(() => applyFilters(books, filters), [books, filters]);

  const updateFilter = <K extends keyof BookFilters>(key: K, value: BookFilters[K]) =>
    setFilters((previous) => ({ ...previous, [key]: value }));

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    if (paramString) setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    filters.query !== '' || filters.genre !== 'all' || filters.status !== 'all';

  return { filters, filteredBooks, updateFilter, resetFilters, hasActiveFilters };
}
