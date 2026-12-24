import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldAlert,
  Ticket,
} from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, type Location } from 'react-router-dom';

import { ApiClientError } from '../../../lib/api/errors';
import { useAuth } from '../hooks/useAuth';
import { loginSchema, type LoginFormValues } from '../schemas/authSchemas';
import { getRoleHomeRoute, isPathAllowedForRole } from '../utils/roles';

interface LoginLocationState {
  from?: Location;
  registered?: boolean;
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LoginLocationState | null;
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setFormError(null);

    try {
      const profile = await login(values);
      const fromLocation = state?.from;
      const requestedPath = fromLocation
        ? `${fromLocation.pathname}${fromLocation.search}${fromLocation.hash}`
        : null;

      if (
        fromLocation &&
        requestedPath &&
        isPathAllowedForRole(fromLocation.pathname, profile.role)
      ) {
        navigate(requestedPath, { replace: true });
        return;
      }

      navigate(getRoleHomeRoute(profile.role), { replace: true });
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.fieldErrors) {
          for (const [field, messages] of Object.entries(error.fieldErrors)) {
            if (field === 'username' || field === 'password') {
              setError(field, { message: messages[0] });
            }
          }
        }
        setFormError(error.detail ?? error.message);
        return;
      }

      setFormError('Unable to sign in. Please try again.');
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
              Sign in to Eventra
            </h1>
            <p className="text-sm text-ink-muted">
              Access your tickets, organizer workspace, or gate console.
            </p>
          </div>

          {state?.registered ? (
            <div
              role="status"
              className="p-3.5 rounded-lg bg-[#DCFCE7] text-[#14532D] flex items-start gap-2.5"
            >
              <CheckCircle2
                className="w-4 h-4 mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <span className="text-[13px] leading-[19px]">
                Account created successfully. Sign in to continue.
              </span>
            </div>
          ) : null}

          {formError ? (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-[#FEE2E2] text-[#7F1D1D] flex items-start gap-2.5"
            >
              <ShieldAlert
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
                htmlFor="login-username"
                className="text-xs font-medium tracking-wide text-ink"
              >
                Username
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                placeholder="Enter your username"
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
                htmlFor="login-password"
                className="text-xs font-medium tracking-wide text-ink"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 py-3 rounded-lg bg-brand text-white hover:bg-brand-hover text-sm font-medium transition-colors duration-120 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>

          <p className="text-[13px] text-ink-muted text-center pt-3 border-t border-outline-variant">
            New to Eventra?{' '}
            <Link
              to="/register"
              className="text-xs font-medium text-brand hover:underline"
            >
              Create an account
            </Link>
          </p>
        </section>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center">
        <span className="text-[13px] text-ink-muted">
          Protected by Eventra Session Security
        </span>
      </footer>
    </div>
  );
}
