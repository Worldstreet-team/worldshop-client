import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { AlertCircleIcon } from '@worldstreet/icons';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authService } from '@/features/auth/api';
import { Alert } from '@/components/app/alert';
import { Field } from '@/components/app/field';
import { Button } from '@/components/ui/button';
import { AuthStatus } from '@/components/app/auth-status';
import { PasswordField } from '@/components/app/password-field';

const setupPasswordSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type SetupPasswordFormData = z.infer<typeof setupPasswordSchema>;

/**
 * Where an emailed admin setup link lands. Same shape as the reset page, but a
 * different endpoint and different copy: this is a first password, not a
 * replacement, so nothing is being overwritten.
 */
export default function SetupPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SetupPasswordFormData>({
    resolver: zodResolver(setupPasswordSchema),
  });

  if (!token) {
    return (
      <AuthStatus
        icon={<AlertCircleIcon aria-hidden />}
        title="Invalid link"
        message="This password setup link is invalid or has expired."
        danger
      >
        <Button asChild size="sm">
          <Link to="/auth/forgot-password">Request a new link</Link>
        </Button>
      </AuthStatus>
    );
  }

  const onSubmit = async (data: SetupPasswordFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.setupPassword({ token, password: data.password });
      navigate('/admin/login', {
        state: { message: 'Password created. Please sign in.' },
      });
    } catch (err) {
      setError((err as { message: string }).message || 'Failed to set your password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-stack-md">
      <div className="flex flex-col gap-stack-xs">
        <h1 className="type-heading-2">Create your admin password</h1>
        <p className="type-body-sm text-fg-secondary">
          Choose a password for the admin console. You'll use it to sign in from now on.
        </p>
      </div>

      {error && (
        <Alert>{error}</Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-stack-md">
        <Field label="Password" htmlFor="password" error={errors.password?.message}>
          <PasswordField
            id="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            aria-invalid={!!errors.password}
            {...register('password')}
            visible={showPassword}
            onToggle={() => setShowPassword(!showPassword)}
          />
        </Field>

        <Field label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
          <PasswordField
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Confirm your password"
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
            visible={showPassword}
          />
        </Field>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? 'Saving…' : 'Create password'}
        </Button>
      </form>

      <p className="text-center type-body-sm text-fg-muted">
        Already set one up?{' '}
        <Link to="/admin/login" className="text-brand-text underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
