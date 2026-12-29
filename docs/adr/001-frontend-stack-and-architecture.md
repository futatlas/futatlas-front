# ADR 001: Frontend Stack and Feature-Based Modular Architecture

- **Status:** Accepted
- **Date:** 2026-12-29
- **Refs:** FUT-76

## Context

`futatlas-front` is a Single Page Application consuming the FutAtlas REST API and shared contracts from `@futatlas/libs`. As the platform grows across IAM, Universes, Geography, Organizations, Clubs, Competitions, and Simulation, grouping files purely by technical layer (`components/`, `hooks/`, `pages/`) causes cross-domain clutter.

## Decision

1. **Core stack:** React 19, Vite, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), React Router, TanStack Query, React Hook Form + Zod, and Tailwind CSS v4.
2. **Feature-based directory structure:**
   - `src/app/`: Application root composition (providers, router, query client, API client instance).
   - `src/features/<domain>/`: Domain-scoped pages, hooks, contexts, and components (mirroring backend modules such as `auth` and `universe`).
   - `src/shared/`: Domain-agnostic UI kit (`ui/`), theming (`theme/`), and pure utilities (`lib/`).
3. **Strict Fast Refresh boundary:** Component files (`.tsx`) export only React components and TypeScript types; contexts, hooks, and non-component factories live in dedicated `.ts` modules.

## Consequences

- **Positive:** Clear ownership boundaries between features and reusable UI primitives, mirroring the modular monolith structure of `futatlas-back`.
- **Positive:** Reliable Vite Fast Refresh without full-page reloads during development.
- **Trade-off:** Context providers require two small files (`*-context.ts` and `*-provider.tsx`) instead of one.
