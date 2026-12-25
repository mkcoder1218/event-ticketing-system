import { BrandMark } from '../../../components/ui/BrandMark';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, type Location } from 'react-router-dom';

import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { InputControl } from '../../../components/ui/Input';
import { Label } from '../../../components/ui/Label';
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
          <BrandMark />
        </Link>
      </header>

      <main className="max-w-md w-full mx-auto my-8">
        <Card className="p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[22px] leading-7 font-semibold tracking-tight text-ink">
              Sign in to Event SHU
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
              <Label
                htmlFor="login-username"
                className="text-xs font-medium tracking-wide text-ink"
              >
                Username
              </Label>
              <InputControl
                id="login-username"
                type="text"
                autoComplete="username"
                placeholder="Enter your username"
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.username)}
                aria-describedby={errors.username ? "login-username-error" : undefined}
                {...register('username')}
              />
              {errors.username ? (
                <p id="login-username-error" className="text-[13px] text-red-700">
                  {errors.username.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="login-password"
                className="text-xs font-medium tracking-wide text-ink"
              >
                Password
              </Label>
              <div className="relative flex items-center">
                <InputControl
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  disabled={isSubmitting}
                  className="pr-10"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "login-password-error" : undefined}
                  {...register('password')}
                />
                <Button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  variant="ghost" size="icon" className="absolute right-1 size-8"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </Button>
              </div>
              {errors.password ? (
                <p id="login-password-error" className="text-[13px] text-red-700">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              size="lg" className="mt-2 w-full"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </Button>
          </form>

          <p className="text-[13px] text-ink-muted text-center pt-3 border-t border-outline-variant">
            New to Event SHU?{' '}
            <Link
              to="/register"
              className="text-xs font-medium text-brand hover:underline"
            >
              Create an account
            </Link>
          </p>
        </Card>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center">
        <span className="text-[13px] text-ink-muted">
          Protected by Event SHU Session Security
        </span>
      </footer>
    </div>
  );
}
