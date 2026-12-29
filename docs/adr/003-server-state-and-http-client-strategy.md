# ADR 003: Server State Management and Shared Contracts Strategy

- **Status:** Accepted
- **Date:** 2026-12-29
- **Refs:** FUT-76, FUT-81

## Context

Frontend features need synchronized server data, predictable loading/empty/error states, and zero contract drift relative to `futatlas-back`.

## Decision

1. **Single source of truth for contracts:** Forms and API clients reuse Zod schemas, inferred payload/response types, and the HTTP client factory from `@futatlas/libs` instead of redefining DTOs locally.
2. **TanStack Query for server state:** All API reads and mutations are managed through TanStack Query with a centralized `createAppQueryClient()` (`staleTime: 30_000`, `retry: 1`, `refetchOnWindowFocus: false`).
3. **Client state stays minimal:** React Context and local `useState` are reserved strictly for UI state (theme, auth session state, open modals) and URL query parameters hold shareable filter/search state.

## Consequences

- **Positive:** Breaking contract changes in `@futatlas/libs` surface immediately at compile time via `pnpm typecheck`.
- **Positive:** Eliminates ad-hoc `useEffect` data-fetching bugs, race conditions, and manual caching boilerplate.
