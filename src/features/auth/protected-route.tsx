import type { UserRole } from '@futatlas/libs/contracts';
import type { ReactNode } from 'react';
import { useAuth } from './auth-context';
import { Navigate, Outlet, useLocation } from 'react-router';
import { Skeleton } from '@/shared/ui/skeleton';

export interface ProtectedRouteProps {
  readonly allowedRoles?: readonly UserRole[];
  readonly redirectedTo?: string;
  readonly forbiddenTo?: string;
  readonly children?: ReactNode;
}

export function ProtectedRoute({
  allowedRoles,
  redirectedTo = '/login',
  forbiddenTo = '/forbidden',
  children,
}: ProtectedRouteProps) {
  const { status, user } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label="Checking session"
        className="mx-auto flex max-w-2xl flex-col gap-3 p-6"
      >
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={redirectedTo} replace state={{ from: location }} />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={forbiddenTo} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
