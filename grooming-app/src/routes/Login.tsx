import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<'login' | 'signup' | null>(null);
  const navigate = useNavigate();

  const handleAuth = async (mode: 'login' | 'signup', event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(mode);

    const action =
      mode === 'login'
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({ email, password });

    const { error: authError } = await action;
    setIsSubmitting(null);

    if (authError) {
      setError(authError.message);
      return;
    }

    if (mode === 'login') {
      navigate('/');
    } else {
      // For sign-up require user to confirm email.
      setError('Confirmation email sent. Please verify before logging in.');
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-120px)] w-full max-w-md flex-col justify-center">
      <div className="rounded-lg border border-slate-200 bg-white p-8 shadow">
        <h1 className="mb-6 text-2xl font-semibold text-slate-900">Access your account</h1>
        <form
          className="space-y-4"
          onSubmit={(event) => handleAuth('login', event)}
        >
          <label className="block text-sm font-medium text-slate-700">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-light"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand-light"
            />
          </label>
          <button
            type="submit"
            disabled={isSubmitting !== null}
            className="w-full rounded-md bg-brand px-4 py-2 text-white shadow hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-75"
          >
            {isSubmitting === 'login' ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-4">
          <p className="text-sm text-slate-600">New here?</p>
          <form onSubmit={(event) => handleAuth('signup', event)} className="mt-3 space-y-2">
            <button
              type="submit"
              disabled={isSubmitting !== null}
              className="w-full rounded-md border border-brand px-4 py-2 text-brand shadow-sm hover:bg-brand/10 disabled:cursor-not-allowed disabled:opacity-75"
            >
              {isSubmitting === 'signup' ? 'Signing up…' : 'Create an account'}
            </button>
          </form>
        </div>

        {error && (
          <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

