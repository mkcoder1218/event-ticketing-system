import { BrandMark } from '../../../components/ui/BrandMark';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';

import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { InputControl } from '../../../components/ui/Input';
import { Label } from '../../../components/ui/Label';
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
          <BrandMark />
        </Link>
      </header>

      <main className="max-w-md w-full mx-auto my-8">
        <Card className="p-6 sm:p-8 flex flex-col gap-6">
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
              <Label
                htmlFor="register-username"
                className="text-xs font-medium tracking-wide text-ink"
              >
                Username
              </Label>
              <InputControl
                id="register-username"
                type="text"
                autoComplete="username"
                placeholder="Choose a username"
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.username)}
                aria-describedby={errors.username ? "register-username-error" : undefined}
                {...register('username')}
              />
              {errors.username ? (
                <p id="register-username-error" className="text-[13px] text-red-700">
                  {errors.username.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="register-email"
                className="text-xs font-medium tracking-wide text-ink"
              >
                Email address
              </Label>
              <InputControl
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "register-email-error" : undefined}
                {...register('email')}
              />
              {errors.email ? (
                <p id="register-email-error" className="text-[13px] text-red-700">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="register-first-name"
                  className="text-xs font-medium tracking-wide text-ink"
                >
                  First name
                </Label>
                <InputControl
                  id="register-first-name"
                  type="text"
                  autoComplete="given-name"
                  placeholder="First name"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.first_name)}
                  aria-describedby={errors.first_name ? "register-first_name-error" : undefined}
                  {...register('first_name')}
                />
                {errors.first_name ? (
                  <p id="register-first_name-error" className="text-[13px] text-red-700">
                    {errors.first_name.message}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="register-last-name"
                  className="text-xs font-medium tracking-wide text-ink"
                >
                  Last name
                </Label>
                <InputControl
                  id="register-last-name"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Last name"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.last_name)}
                  aria-describedby={errors.last_name ? "register-last_name-error" : undefined}
                  {...register('last_name')}
                />
                {errors.last_name ? (
                  <p id="register-last_name-error" className="text-[13px] text-red-700">
                    {errors.last_name.message}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="register-password"
                className="text-xs font-medium tracking-wide text-ink"
              >
                Password
              </Label>
              <div className="relative flex items-center">
                <InputControl
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  disabled={isSubmitting}
                  className="pr-10"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "register-password-error" : undefined}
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
                <p id="register-password-error" className="text-[13px] text-red-700">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="register-password-confirm"
                className="text-xs font-medium tracking-wide text-ink"
              >
                Confirm password
              </Label>
              <InputControl
                id="register-password-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.password_confirm)}
                aria-describedby={errors.password_confirm ? "register-password_confirm-error" : undefined}
                {...register('password_confirm')}
              />
              {errors.password_confirm ? (
                <p id="register-password_confirm-error" className="text-[13px] text-red-700">
                  {errors.password_confirm.message}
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
                  <span>Creating account...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </Button>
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
        </Card>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center">
        <span className="text-[13px] text-ink-muted">
          Public registration creates an Attendee account.
        </span>
      </footer>
    </div>
  );
}
