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

const resetPasswordSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordPage() {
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
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  if (!token) {
    return (
      <AuthStatus
        icon={<AlertCircleIcon aria-hidden />}
        title="Invalid link"
        message="This password reset link is invalid or has expired."
        danger
      >
        <Button asChild size="sm">
          <Link to="/auth/forgot-password">Request a new link</Link>
        </Button>
      </AuthStatus>
    );
  }

  const onSubmit = async (data: ResetPasswordFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.resetPassword({ token, password: data.password });
      navigate('/admin/login', {
        state: { message: 'Password reset successful. Please sign in.' }
      });
    } catch (err) {
      setError((err as { message: string }).message || 'Failed to reset password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-stack-md">
      <div className="flex flex-col gap-stack-xs">
        <h1 className="type-heading-2">Reset password</h1>
        <p className="type-body-sm text-fg-secondary">Enter your new password below.</p>
      </div>

      {error && (
        <Alert>{error}</Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-stack-md">
        <Field label="New password" htmlFor="password" error={errors.password?.message}>
          <PasswordField
            id="password"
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
            placeholder="Confirm your password"
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
            visible={showPassword}
          />
        </Field>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? 'Resetting…' : 'Reset password'}
        </Button>
      </form>

      <p className="text-center type-body-sm text-fg-muted">
        Remember your password?{' '}
        <Link to="/admin/login" className="text-brand-text underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
