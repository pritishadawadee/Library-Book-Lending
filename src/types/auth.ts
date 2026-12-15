export interface Credentials {
  email: string;
  password: string;
}

/** A simulated login session. In a real app the token would be issued by a server. */
export interface AuthSession {
  token: string;
  email: string;
  /** Expiry time as a Unix timestamp in milliseconds. */
  expiresAt: number;
}
