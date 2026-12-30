import type { ReactNode } from 'react';
import { Link } from 'react-router';

export interface AuthLayoutProps {
  readonly title: string;
  readonly description: string;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
}

export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <section className="w-full max-w-md rounded-xl border border-border-subtle bg-surface p-6 shadow-sm sm:p-8">
        <header className="mb-6 text-center">
          <Link
            to="/"
            className="inline-block text-sm font-semibold uppercase tracking-widest text-accent"
          >
            FutAtlas
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-fg-primary">{title}</h1>
          <p className="mt-1 text-sm text-fg-muted">{description}</p>
        </header>

        {children}

        {footer ? <div className="mt-6 text-center text-sm text-fg-muted">{footer}</div> : null}
      </section>
    </main>
  );
}
