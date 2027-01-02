import { Link, Route, Routes } from 'react-router';
import { WikiLayout } from '@app/layout/wiki-layout';
import { ForbiddenPage } from '@features/auth/pages/forbidden-page';
import { LoginPage } from '@features/auth/pages/login-page';
import { RegisterPage } from '@features/auth/pages/register-page';
import { ProtectedRoute } from '@features/auth/protected-route';
import { ActiveUniverseProvider } from '@features/universe/active-universe-provider';
import { UniverseDetailPage } from '@features/universe/pages/universe-detail-page';
import { UniversesPage } from '@features/universe/pages/universes-page';
import { Button } from '@shared/ui/button';
import { EmptyState } from '@shared/ui/empty-state';

function WikiShell() {
  return (
    <ActiveUniverseProvider>
      <WikiLayout />
    </ActiveUniverseProvider>
  );
}

function StudioPlaceholderPage() {
  return (
    <section className="flex flex-col items-start gap-4 py-8">
      <h1 className="text-2xl font-bold text-fg-primary">Universe Studio</h1>
    </section>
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
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forbidden" element={<ForbiddenPage />} />

      <Route element={<WikiShell />}>
        <Route path="/" element={<UniversesPage />} />
        <Route path="/universes/:idOrSlug" element={<UniverseDetailPage />} />
        <Route element={<ProtectedRoute allowedRoles={['EDITOR', 'ADMIN']} />}>
          <Route path="/my-universes" element={<UniversesPage scope="mine" />} />
          <Route path="/studio" element={<StudioPlaceholderPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
