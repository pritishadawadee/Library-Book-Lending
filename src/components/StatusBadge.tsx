import type { BookStatus } from '../types/book';

const LABELS: Record<BookStatus, string> = { available: 'Available', borrowed: 'Borrowed' };

/** Status is shown as text as well as colour so it never relies on colour alone. */
export default function StatusBadge({ status }: { status: BookStatus }) {
  return <span className={`badge badge--${status}`}>{LABELS[status]}</span>;
}
