export type LoadStatus = 'idle' | 'loading' | 'success' | 'error';

/** Returned by store actions so the calling page decides how to show feedback. */
export type OperationResult = { ok: true } | { ok: false; message: string };

export type FormErrors<T> = Partial<Record<keyof T, string>>;
