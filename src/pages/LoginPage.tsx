import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';
import FormField from '../components/FormField';
import PageHeader from '../components/PageHeader';
import { useForm } from '../hooks/useForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { DEMO_ACCOUNT } from '../services/authService';
import { selectIsAuthenticated, useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import { validateLogin } from '../utils/validation';

const DEFAULT_REDIRECT = '/books';

/** Reads the page the user was trying to reach, which ProtectedRoute stores in location state. */
function getRedirectPath(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    const from = (state as { from?: { pathname?: unknown } }).from;
    if (typeof from?.pathname === 'string') return from.pathname;
  }
  return DEFAULT_REDIRECT;
}

export default function LoginPage() {
  useDocumentTitle('Log in');
  const location = useLocation();
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const login = useAuthStore((state) => state.login);
  const showToast = useToastStore((state) => state.showToast);

  const { values, isValid, getFieldProps, getError, touchAll } = useForm(
    { email: '', password: '' },
    validateLogin,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  if (isAuthenticated) return <Navigate to={getRedirectPath(location.state)} replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid) {
      touchAll();
      return;
    }

    setIsSubmitting(true);
    setLoginError(null);
    const result = await login(values);

    if (result.ok) {
      showToast('You are now logged in.');
    } else {
      setIsSubmitting(false);
      setLoginError(result.message);
    }
  };

  return (
    <>
      <PageHeader title="Log in" description="Log in to add, edit, delete and borrow books." />

      <form className="form form--narrow" onSubmit={handleSubmit} noValidate>
        {loginError && <ErrorMessage title="Could not log you in" message={loginError} />}

        <p className="notice">
          Demo account: <strong>{DEMO_ACCOUNT.email}</strong> with password <strong>{DEMO_ACCOUNT.password}</strong>
        </p>

        <FormField id="email" label="Email address" required error={getError('email')}>
          {(control) => <input {...control} {...getFieldProps('email')} type="email" autoComplete="username" />}
        </FormField>

        <FormField id="password" label="Password" required error={getError('password')}>
          {(control) => (
            <input {...control} {...getFieldProps('password')} type="password" autoComplete="current-password" />
          )}
        </FormField>

        <Button type="submit" disabled={!isValid} isLoading={isSubmitting} loadingText="Logging in…">
          Log in
        </Button>
      </form>
    </>
  );
}
