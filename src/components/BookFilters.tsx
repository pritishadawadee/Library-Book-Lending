import { GENRES, type BookStatus } from '../types/book';
import type { BookFilters as Filters, SortOption } from '../utils/filterBooks';
import Button from './Button';
import FormField from './FormField';

interface BookFiltersProps {
  filters: Filters;
  hasActiveFilters: boolean;
  onChange: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  onReset: () => void;
}

export default function BookFilters({ filters, hasActiveFilters, onChange, onReset }: BookFiltersProps) {
  return (
    <form className="filters" role="search" aria-label="Search the catalogue" onSubmit={(e) => e.preventDefault()}>
      <FormField id="search" label="Search by title, author or ISBN">
        {(control) => (
          <input
            {...control}
            type="search"
            value={filters.query}
            onChange={(event) => onChange('query', event.target.value)}
          />
        )}
      </FormField>

      <FormField id="filter-genre" label="Genre">
        {(control) => (
          <select
            {...control}
            value={filters.genre}
            onChange={(event) => onChange('genre', event.target.value as Filters['genre'])}
          >
            <option value="all">All genres</option>
            {GENRES.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        )}
      </FormField>

      <FormField id="filter-status" label="Availability">
        {(control) => (
          <select
            {...control}
            value={filters.status}
            onChange={(event) => onChange('status', event.target.value as BookStatus | 'all')}
          >
            <option value="all">All books</option>
            <option value="available">Available</option>
            <option value="borrowed">Borrowed</option>
          </select>
        )}
      </FormField>

      <FormField id="sort" label="Sort by">
        {(control) => (
          <select {...control} value={filters.sort} onChange={(event) => onChange('sort', event.target.value as SortOption)}>
            <option value="title">Title (A to Z)</option>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        )}
      </FormField>

      {hasActiveFilters && (
        <Button variant="secondary" onClick={onReset} className="filters__reset">
          Clear filters
        </Button>
      )}
    </form>
  );
}
