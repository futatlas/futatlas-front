import { useAuth } from '@features/auth/auth-context';
import { useActiveUniverse } from '@features/universe/active-universe-context';
import {
  canCreateUniverse,
  UNIVERSE_KIND_LABELS,
  UNIVERSE_STATUS_BADGE_VARIANT,
  UNIVERSE_STATUS_LABELS,
} from '@features/universe/universe-metadata';
import { cn } from '@shared/lib/cn';
import { Badge } from '@shared/ui/badge';
import { Button } from '@shared/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@shared/ui/dropdown-menu';
import { Select } from '@shared/ui/select';
import { Skeleton } from '@shared/ui/skeleton';
import { ThemeToggle } from '@shared/ui/theme-toggle';
import { ChevronDown, Compass, FolderKanban, Globe, LogOut, Menu, User, X } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet } from 'react-router';

export interface WikiLayoutProps {
  readonly children?: ReactNode;
}

interface NavLinkClassNameProps {
  readonly isActive: boolean;
}

function navLinkClassName({ isActive }: NavLinkClassNameProps): string {
  return cn(
    'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-accent-soft text-accent'
      : 'text-fg-secondary hover:bg-surface-elevated hover:text-fg-primary',
  );
}

export function WikiLayout({ children }: WikiLayoutProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { universes, activeUniverse, activeUniverseId, isLoading, setActiveUniverseId } =
    useActiveUniverse();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const universeOptions = useMemo(
    () =>
      universes.map((universe) => ({
        value: universe.id,
        label: universe.name,
      })),
    [universes],
  );

  const closeMobileNav = () => setIsMobileNavOpen(false);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-fg-primary">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border-subtle bg-surface px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setIsMobileNavOpen((prev) => !prev)}
            aria-label={isMobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileNavOpen}
          >
            {isMobileNavOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </Button>

          <Link to="/" className="flex items-center gap-2 font-bold tracking-tight text-fg-primary">
            <Globe className="h-5 w-5 text-accent" aria-hidden="true" />
            <span>FutAtlas</span>
          </Link>

          <div className="hidden h-5 w-px bg-border-subtle sm:block" aria-hidden="true" />

          <div className="hidden w-56 sm:block">
            {isLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : universeOptions.length > 0 ? (
              <Select
                ariaLabel="Active universe"
                placeholder="Select universe"
                value={activeUniverseId ?? undefined}
                onValueChange={setActiveUniverseId}
                options={universeOptions}
              />
            ) : (
              <span className="text-xs text-fg-muted">No universes available</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="sm" className="gap-2">
                  <User className="h-4 w-4 text-fg-muted" aria-hidden="true" />
                  <span className="max-w-32 truncate">{user.displayName}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-fg-muted" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex flex-col gap-0.5 font-normal">
                  <span className="truncate font-semibold text-fg-primary">{user.displayName}</span>
                  <span className="truncate text-xs text-fg-muted">{user.email}</span>
                  <div className="pt-1">
                    <Badge variant="accent">{user.role}</Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="danger" onSelect={() => void logout()}>
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild size="sm">
              <Link to="/login">Sign in</Link>
            </Button>
          )}
        </div>
      </header>

      <div className="relative flex flex-1">
        {isMobileNavOpen ? (
          <div
            aria-hidden="true"
            onClick={closeMobileNav}
            className="fixed inset-0 top-16 z-20 bg-black/40 lg:hidden"
          />
        ) : null}

        <aside
          aria-label="Primary navigation"
          className={cn(
            'fixed inset-y-0 left-0 top-16 z-20 flex w-64 shrink-0 flex-col gap-6 border-r border-border-subtle bg-surface p-4 transition-transform lg:static lg:top-0 lg:translate-x-0',
            isMobileNavOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="sm:hidden">
            {isLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : universeOptions.length > 0 ? (
              <Select
                label="Active universe"
                placeholder="Select universe"
                value={activeUniverseId ?? undefined}
                onValueChange={(nextId) => {
                  setActiveUniverseId(nextId);
                  closeMobileNav();
                }}
                options={universeOptions}
              />
            ) : (
              <p className="text-xs text-fg-muted">No universes available</p>
            )}
          </div>

          <nav className="flex flex-col gap-1">
            <span className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-fg-muted">
              Directory
            </span>
            <NavLink to="/" end onClick={closeMobileNav} className={navLinkClassName}>
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>Universes</span>
            </NavLink>
            {canCreateUniverse(user) ? (
              <NavLink to="/my-universes" onClick={closeMobileNav} className={navLinkClassName}>
                <FolderKanban className="h-4 w-4" aria-hidden="true" />
                <span>My universes</span>
              </NavLink>
            ) : null}
          </nav>

          {activeUniverse ? (
            <div className="flex flex-col gap-2 border-t border-border-subtle pt-4">
              <div className="px-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-fg-muted">
                  Active universe
                </span>
                <p className="mt-1 truncate text-sm font-semibold text-fg-primary">
                  {activeUniverse.name}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <Badge variant={UNIVERSE_STATUS_BADGE_VARIANT[activeUniverse.status]}>
                    {UNIVERSE_STATUS_LABELS[activeUniverse.status]}
                  </Badge>
                  <Badge variant="neutral">{UNIVERSE_KIND_LABELS[activeUniverse.kind]}</Badge>
                  <span className="text-xs text-fg-muted">v{activeUniverse.dataVersion}</span>
                </div>
              </div>

              <nav className="mt-1 flex flex-col gap-1">
                <NavLink
                  to={`/universes/${activeUniverse.slug}`}
                  onClick={closeMobileNav}
                  className={navLinkClassName}
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  <span>Overview</span>
                </NavLink>
              </nav>
            </div>
          ) : null}
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-6xl">{children ?? <Outlet />}</div>
        </main>
      </div>
    </div>
  );
}
