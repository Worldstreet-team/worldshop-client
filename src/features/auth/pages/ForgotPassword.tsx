import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sms as MailIcon } from 'reicon-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authService } from '@/features/auth/api';
import { Alert } from '@/components/app/alert';
import { Field } from '@/components/app/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthStatus } from '@/components/app/auth-status';

const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email'),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.requestPasswordReset(data.email);
      setIsSuccess(true);
    } catch (err) {
      setError((err as { message: string }).message || 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <AuthStatus
        icon={<MailIcon aria-hidden />}
        title="Check your email"
        message="If an admin account exists for that address, we've sent it a link. Please check your inbox."
      >
        <Button asChild size="sm">
          <Link to="/admin/login">Back to sign in</Link>
        </Button>
      </AuthStatus>
    );
  }

  return (
    <div className="flex flex-col gap-stack-md">
      <div className="flex flex-col gap-stack-xs">
        <h1 className="type-heading-2">Admin password link</h1>
        <p className="type-body-sm text-fg-secondary">
          Enter your email address and we'll send you a link to set or reset your
          admin password.
        </p>
      </div>

      {error && (
        <Alert>{error}</Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-stack-md">
        <Field label="Email address" htmlFor="email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            placeholder="Enter your email"
            aria-invalid={!!errors.email}
            {...register('email')}
          />
        </Field>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>

      <p className="text-center type-body-sm text-fg-muted">
        Remember your password?{' '}
        <Link to="/admin/login" className="text-brand-text underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
