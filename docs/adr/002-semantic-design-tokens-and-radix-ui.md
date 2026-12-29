# ADR 002: Semantic Design Tokens and Headless Radix UI Primitives

- **Status:** Accepted
- **Date:** 2026-12-29
- **Refs:** FUT-76

## Context

FutAtlas requires light and dark themes, dense data-management screens (tables, filters, modals), and accessible keyboard navigation without locking the project into a heavy, opinionated component library.

## Decision

1. **Semantic CSS variables (`src/styles/globals.css`):** Define surface, foreground, border, and intent tokens (`canvas`, `surface`, `fg-primary`, `accent`, `danger`, etc.) under `:root` and `.dark`, exposed to Tailwind CSS v4 via `@theme inline`. Components consume semantic utility classes instead of raw color scales.
2. **Radix UI headless primitives:** Build interactive overlays and controls (`Modal` via Dialog, `Select`, `Tabs`, `DropdownMenu`, and polymorphic `Button` via `Slot`) on top of Radix UI primitives for WAI-ARIA compliance, focus management, and keyboard interaction.
3. **Typed variants with CVA:** Style variants (`Button`, `Badge`, `Modal`) are declared via `class-variance-authority` and merged with `cn()` (`clsx` + `tailwind-merge`).

## Consequences

- **Positive:** Theme switching happens globally via the `.dark` class on `<html>` without duplicating `dark:` prefixes in every component.
- **Positive:** Full visual control with production-grade accessibility out of the box.
- **Trade-off:** Slightly more initial setup per primitive compared to an all-in-one UI framework.
