/** An error whose message is safe and friendly to show directly to the user. */
export class ServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ServiceError';
  }
}

const FALLBACK_MESSAGE = 'Something went wrong. Please try again.';

export function getErrorMessage(error: unknown): string {
  return error instanceof ServiceError ? error.message : FALLBACK_MESSAGE;
}
