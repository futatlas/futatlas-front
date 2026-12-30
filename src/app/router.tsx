import { Link, Route, Routes } from 'react-router';
import { ForbiddenPage } from '@features/auth/pages/forbidden-page';
import { LoginPage } from '@features/auth/pages/login-page';
import { RegisterPage } from '@features/auth/pages/register-page';
import { ProtectedRoute } from '@features/auth/protected-route';
import { Button } from '@shared/ui/button';
import { EmptyState } from '@shared/ui/empty-state';
import { ThemeToggle } from '@/shared/ui/theme-toggle';

function HomePlaceholderPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-start justify-center gap-4 px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight text-fg-primary">FutAtlas</h1>
      <p className="text-base text-fg-secondary">
        Football worldbuilding wiki and competition simulator.
      </p>
      <div className="flex gap-3">
        <Button asChild>
          <Link to="/login">Sign in</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link to="/register">Create account</Link>
        </Button>
        <ThemeToggle />
      </div>
    </main>
  );
}

function StudioPlaceholderPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-start justify-center gap-4 px-6 py-12">
      <h1 className="text-2xl font-bold text-fg-primary">Universe Studio</h1>
    </main>
  );
}

function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-6">
      <EmptyState
        title="Page not found"
        description="The page you are looking for does not exist or was moved."
        action={
          <Button asChild>
            <Link to="/">Back to home</Link>
          </Button>
        }
      />
    </main>
  );
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePlaceholderPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forbidden" element={<ForbiddenPage />} />

      <Route element={<ProtectedRoute allowedRoles={['EDITOR', 'ADMIN']} />}>
        <Route path="/studio" element={<StudioPlaceholderPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
