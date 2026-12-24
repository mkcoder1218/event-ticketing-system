import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';

import { ApiClientError } from '../../../lib/api/errors';
import { useAuth } from '../hooks/useAuth';
import {
  registerSchema,
  type RegisterFormValues,
} from '../schemas/authSchemas';

const REGISTER_FIELDS: ReadonlyArray<keyof RegisterFormValues> = [
  'username',
  'email',
  'first_name',
  'last_name',
  'password',
  'password_confirm',
];

function isRegisterField(value: string): value is keyof RegisterFormValues {
  return (REGISTER_FIELDS as readonly string[]).includes(value);
}

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      first_name: '',
      last_name: '',
      password: '',
      password_confirm: '',
    },
  });

  async function onSubmit(values: RegisterFormValues) {
    setFormError(null);

    try {
      await registerUser({
        username: values.username,
        email: values.email,
        first_name: values.first_name,
        last_name: values.last_name,
        password: values.password,
        password_confirm: values.password_confirm,
      });

      navigate('/login', {
        replace: true,
        state: { registered: true },
      });
    } catch (error) {
      if (error instanceof ApiClientError) {
        let mappedFieldError = false;
        if (error.fieldErrors) {
          for (const [field, messages] of Object.entries(error.fieldErrors)) {
            if (isRegisterField(field)) {
              setError(field, { message: messages.join(' ') });
              mappedFieldError = true;
            }
          }
        }

        if (!mappedFieldError || error.detail) {
          setFormError(error.detail ?? error.message);
        }
        return;
      }

      setFormError('Unable to create account. Please try again.');
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Create attendee account
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Register to browse events and purchase tickets.
          </p>
        </div>

        {formError ? (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{formError}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="register-username"
              className="block text-sm font-medium text-slate-700"
            >
              Username
            </label>
            <input
              id="register-username"
              type="text"
              autoComplete="username"
              disabled={isSubmitting}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 disabled:bg-slate-100"
              {...register('username')}
            />
            {errors.username ? (
              <p className="mt-1 text-xs text-rose-600">
                {errors.username.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-slate-700"
            >
              Email
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              disabled={isSubmitting}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 disabled:bg-slate-100"
              {...register('email')}
            />
            {errors.email ? (
              <p className="mt-1 text-xs text-rose-600">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="register-first-name"
                className="block text-sm font-medium text-slate-700"
              >
                First name
              </label>
              <input
                id="register-first-name"
                type="text"
                autoComplete="given-name"
                disabled={isSubmitting}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 disabled:bg-slate-100"
                {...register('first_name')}
              />
              {errors.first_name ? (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.first_name.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="register-last-name"
                className="block text-sm font-medium text-slate-700"
              >
                Last name
              </label>
              <input
                id="register-last-name"
                type="text"
                autoComplete="family-name"
                disabled={isSubmitting}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 disabled:bg-slate-100"
                {...register('last_name')}
              />
              {errors.last_name ? (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.last_name.message}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              disabled={isSubmitting}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 disabled:bg-slate-100"
              {...register('password')}
            />
            {errors.password ? (
              <p className="mt-1 text-xs text-rose-600">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="register-password-confirm"
              className="block text-sm font-medium text-slate-700"
            >
              Confirm password
            </label>
            <input
              id="register-password-confirm"
              type="password"
              autoComplete="new-password"
              disabled={isSubmitting}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 disabled:bg-slate-100"
              {...register('password_confirm')}
            />
            {errors.password_confirm ? (
              <p className="mt-1 text-xs text-rose-600">
                {errors.password_confirm.message}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Creating account...</span>
              </>
            ) : (
              <span>Create account</span>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-slate-900 underline underline-offset-4 hover:text-slate-700"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
