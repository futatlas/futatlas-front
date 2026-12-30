import { registerLocalSchema } from '@futatlas/libs/contracts';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router';
import { getApiErrorMessage } from '@shared/lib/api-error-message';
import { Button } from '@shared/ui/button';
import { Input } from '@shared/ui/input';
import { Select } from '@shared/ui/select';
import { useAuth } from '../auth-context';
import { AuthLayout } from '../components/auth-layout';
import { OAuthButtons } from '../components/oauth-buttons';

const LOCALE_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'pt-BR', label: 'Português' },
  { value: 'es', label: 'Español' },
] as const;

export function RegisterPage() {
  const { isAuthenticated, register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerLocalSchema),
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
      preferredLocale: 'en' as const,
    },
  });

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null);

    try {
      await registerAccount(data);
      navigate('/', { replace: true });
    } catch (error) {
      setServerError(getApiErrorMessage(error, 'Unable to create your account. Please try again.'));
    }
  });

  return (
    <AuthLayout
      title="Create your account"
      description="Join FutAtlas to explore and build football universes."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-accent hover:underline">
            Sign in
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
          label="Display name"
          type="text"
          autoComplete="name"
          placeholder="FutAtlas Manager"
          error={errors.displayName?.message}
          {...register('displayName')}
        />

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
          autoComplete="new-password"
          placeholder="At least 8 characters"
          helperText="Use a strong password to protect your account."
          error={errors.password?.message}
          {...register('password')}
        />

        <Controller
          control={control}
          name="preferredLocale"
          render={({ field }) => (
            <Select
              label="Preferred language"
              value={field.value ?? 'en'}
              onValueChange={field.onChange}
              options={LOCALE_OPTIONS}
              error={errors.preferredLocale?.message}
            />
          )}
        />

        <Button type="submit" isLoading={isSubmitting} className="mt-1 w-full">
          Create account
        </Button>
      </form>

      <div className="mt-5">
        <OAuthButtons actionLabel="Sign up with" />
      </div>
    </AuthLayout>
  );
}
