# ADR 004: Testing Strategy with Vitest, RTL, MSW, and 1:1 Test Mirroring

- **Status:** Accepted
- **Date:** 2026-12-29
- **Refs:** FUT-76

## Context

Frontend tests easily become brittle when coupled to internal React state or mocked fetch implementations that diverge from real HTTP behavior.

## Decision

1. **1:1 test mirroring:** Every source module has a colocated `*.spec.ts` or `*.spec.tsx` file (no aggregator test files), matching `futatlas-back` conventions.
2. **Behavior-first assertions with React Testing Library:** Tests interact via accessible roles, labels, and `userEvent`, asserting visible DOM outcomes instead of internal component state.
3. **Network-level mocking with MSW v2:** Integration tests intercept HTTP requests through `mswServer` configured with `onUnhandledRequest: 'error'` in `src/test/setup.ts`, ensuring no unexpected network calls slip through silently.
4. **Shared test wrapper (`renderWithProviders`):** Provides `ThemeProvider`, an isolated non-retrying `QueryClient`, and `MemoryRouter` for deterministic route and query testing.

## Consequences

- **Positive:** Refactoring component internals rarely breaks tests as long as user-facing behavior and accessibility remain intact.
- **Positive:** CI enforces minimum V8 coverage thresholds (`80%` lines/functions/statements, `75%` branches) on every push and pull request.
