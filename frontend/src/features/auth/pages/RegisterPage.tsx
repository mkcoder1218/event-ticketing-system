import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Ticket,
} from 'lucide-react';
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
  const [showPassword, setShowPassword] = useState(false);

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
    <div className="min-h-screen bg-surface text-ink flex flex-col justify-between p-6">
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 text-ink">
          <span className="w-8 h-8 rounded-lg bg-navy text-white flex items-center justify-center">
            <Ticket className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight">Eventra</span>
        </Link>
      </header>

      <main className="max-w-md w-full mx-auto my-8">
        <section className="bg-surface-card border border-outline-variant rounded-xl p-8 shadow-xs flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[22px] leading-7 font-semibold tracking-tight text-ink">
              Create your attendee account
            </h1>
            <p className="text-sm text-ink-muted">
              Purchase tickets and access your digital passes.
            </p>
          </div>

          {formError ? (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-[#FEE2E2] text-[#7F1D1D] flex items-start gap-2.5"
            >
              <AlertCircle
                className="w-4 h-4 mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span className="text-[13px] leading-[19px]">{formError}</span>
            </div>
          ) : null}

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-username"
                className="text-xs font-medium tracking-wide text-ink"
              >
                Username
              </label>
              <input
                id="register-username"
                type="text"
                autoComplete="username"
                placeholder="Choose a username"
                disabled={isSubmitting}
                className="w-full px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface-card text-sm text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand disabled:bg-surface-low"
                {...register('username')}
              />
              {errors.username ? (
                <p className="text-[13px] text-[#B91C1C]">
                  {errors.username.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-email"
                className="text-xs font-medium tracking-wide text-ink"
              >
                Email address
              </label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                disabled={isSubmitting}
                className="w-full px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface-card text-sm text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand disabled:bg-surface-low"
                {...register('email')}
              />
              {errors.email ? (
                <p className="text-[13px] text-[#B91C1C]">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="register-first-name"
                  className="text-xs font-medium tracking-wide text-ink"
                >
                  First name
                </label>
                <input
                  id="register-first-name"
                  type="text"
                  autoComplete="given-name"
                  placeholder="First name"
                  disabled={isSubmitting}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface-card text-sm text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand disabled:bg-surface-low"
                  {...register('first_name')}
                />
                {errors.first_name ? (
                  <p className="text-[13px] text-[#B91C1C]">
                    {errors.first_name.message}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="register-last-name"
                  className="text-xs font-medium tracking-wide text-ink"
                >
                  Last name
                </label>
                <input
                  id="register-last-name"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Last name"
                  disabled={isSubmitting}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface-card text-sm text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand disabled:bg-surface-low"
                  {...register('last_name')}
                />
                {errors.last_name ? (
                  <p className="text-[13px] text-[#B91C1C]">
                    {errors.last_name.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-password"
                className="text-xs font-medium tracking-wide text-ink"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  disabled={isSubmitting}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-outline-variant bg-surface-card text-sm text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand disabled:bg-surface-low"
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-ink-muted hover:text-ink cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <p className="text-[13px] text-[#B91C1C]">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-password-confirm"
                className="text-xs font-medium tracking-wide text-ink"
              >
                Confirm password
              </label>
              <input
                id="register-password-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                disabled={isSubmitting}
                className="w-full px-3.5 py-2.5 rounded-lg border border-outline-variant bg-surface-card text-sm text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand disabled:bg-surface-low"
                {...register('password_confirm')}
              />
              {errors.password_confirm ? (
                <p className="text-[13px] text-[#B91C1C]">
                  {errors.password_confirm.message}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-3 rounded-lg bg-brand text-white hover:bg-brand-hover text-sm font-medium transition-colors duration-120 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Creating account...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </button>
          </form>

          <p className="text-[13px] text-ink-muted text-center pt-3 border-t border-outline-variant">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-xs font-medium text-brand hover:underline"
            >
              Sign In
            </Link>
          </p>
        </section>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center">
        <span className="text-[13px] text-ink-muted">
          Public registration creates an Attendee account.
        </span>
      </footer>
    </div>
  );
}
