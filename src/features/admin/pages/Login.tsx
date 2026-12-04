import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Sms as MailIcon } from 'reicon-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAdminAuthStore } from '@/features/auth/store/adminAuthStore';
import type { NormalizedApiError } from '@/shared/lib/api';
import { Alert } from '@/components/app/alert';
import { Field } from '@/components/app/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthStatus } from '@/components/app/auth-status';
import { PasswordField } from '@/components/app/password-field';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

/**
 * The admin console's own sign-in. Separate from the shopper flow, which
 * redirects to the WorldStreet identity hub — admins authenticate against this
 * API with a password and get a session cookie back.
 */
export default function AdminLoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const login = useAdminAuthStore((s) => s.login);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setupNotice, setSetupNotice] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);
    setSetupNotice(null);
    try {
      await login(data.email, data.password);
      const returnUrl = searchParams.get('returnUrl');
      navigate(returnUrl || '/admin', { replace: true });
    } catch (err) {
      const apiError = err as NormalizedApiError;
      // Not a failure from the admin's point of view — the server just mailed
      // them a link to set the password they do not have yet.
      if (apiError.passwordSetupRequired) {
        setSetupNotice(apiError.message);
      } else {
        setError(apiError.message || 'Could not sign in');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (setupNotice) {
    return (
      <AuthStatus
        icon={<MailIcon aria-hidden />}
        title="Check your email"
        message={setupNotice}
      >
        <Button type="button" size="sm" onClick={() => setSetupNotice(null)}>
          Back to sign in
        </Button>
      </AuthStatus>
    );
  }

  return (
    <div className="flex flex-col gap-stack-md">
      <div className="flex flex-col gap-stack-xs">
        <h1 className="type-heading-2">Admin sign in</h1>
        <p className="type-body-sm text-fg-secondary">Sign in with your admin email and password.</p>
      </div>

      {error && (
        <Alert>{error}</Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-stack-md">
        <Field label="Email address" htmlFor="email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="username"
            placeholder="Enter your email"
            aria-invalid={!!errors.email}
            {...register('email')}
          />
        </Field>

        <Field label="Password" htmlFor="password" error={errors.password?.message}>
          <PasswordField
            id="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={!!errors.password}
            {...register('password')}
            visible={showPassword}
            onToggle={() => setShowPassword(!showPassword)}
          />
        </Field>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <p className="text-center type-body-sm text-fg-muted">
        First time here, or forgot your password?{' '}
        <Link to="/auth/forgot-password" className="text-brand-text underline-offset-4 hover:underline">
          Get a link
        </Link>
      </p>
    </div>
  );
}
