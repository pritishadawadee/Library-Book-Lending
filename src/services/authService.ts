import type { AuthSession, Credentials } from '../types/auth';
import { simulateLatency } from './delay';
import { ServiceError } from './errors';

/**
 * DEMO ONLY. These are not real credentials: a real application would never
 * check a password in client-side code because anyone can read it in the browser.
 */
export const DEMO_ACCOUNT: Credentials = {
  email: 'reader@library.test',
  password: 'Library123!',
};

const SESSION_LENGTH_MS = 30 * 60 * 1000;

export async function login({ email, password }: Credentials): Promise<AuthSession> {
  await simulateLatency();

  const isValid =
    email.trim().toLowerCase() === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password;
  if (!isValid) throw new ServiceError('Email or password is incorrect.');

  return {
    token: `demo-token-${crypto.randomUUID()}`,
    email: DEMO_ACCOUNT.email,
    expiresAt: Date.now() + SESSION_LENGTH_MS,
  };
}
