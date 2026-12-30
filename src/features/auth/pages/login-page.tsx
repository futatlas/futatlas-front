import { loginLocalSchema } from '@futatlas/libs/contracts';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { getApiErrorMessage } from '@shared/lib/api-error-message';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { useAuth } from '../auth-context';
import { getPostAuthRedirectPath } from '../auth-redirect';
import { AuthLayout } from '../components/auth-layout';
import { OAuthButtons } from '../components/oauth-buttons';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const redirectTarget = getPostAuthRedirectPath(location.state);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginLocalSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null);

    try {
      await login(data);
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      setServerError(getApiErrorMessage(error, 'Unable to sign in. Please try again.'));
    }
  });

  return (
    <AuthLayout
      title="Sign in to FutAtlas"
      description="Enter your credentials to manage your football universes."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-medium text-accent hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {serverError ? (
          <div
            role="alert"
            className="rounded-md border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger"
          >
            {serverError}
          </div>
        ) : null}

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@futatlas.dev"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" isLoading={isSubmitting} className="mt-1 w-full">
          Sign in
        </Button>
      </form>

      <div className="mt-5">
        <OAuthButtons />
      </div>
    </AuthLayout>
  );
}
