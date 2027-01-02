import {
  universeKindSchema,
  universeStatusSchema,
  type ListUniversesQuery,
  type UniverseKind,
  type UniverseStatus,
} from '@futatlas/libs/contracts';

export const DEFAULT_UNIVERSES_PAGE_SIZE = 10;

export interface UniverseFilterState {
  readonly page: number;
  readonly pageSize: number;
  readonly search?: string;
  readonly kind?: UniverseKind;
  readonly status?: UniverseStatus;
  readonly isPublicRead?: boolean;
}

export function parseUniverseSearchParams(searchParams: URLSearchParams): UniverseFilterState {
  const rawPage = Number(searchParams.get('page'));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const rawSearch = searchParams.get('search')?.trim();
  const search = rawSearch && rawSearch.length > 0 ? rawSearch : undefined;

  const parsedKind = universeKindSchema.safeParse(searchParams.get('kind'));
  const kind = parsedKind.success ? parsedKind.data : undefined;

  const parsedStatus = universeStatusSchema.safeParse(searchParams.get('status'));
  const status = parsedStatus.success ? parsedStatus.data : undefined;

  const rawVisibility = searchParams.get('isPublicRead');
  const isPublicRead =
    rawVisibility === 'true' ? true : rawVisibility === 'false' ? false : undefined;

  return {
    page,
    pageSize: DEFAULT_UNIVERSES_PAGE_SIZE,
    ...(search !== undefined ? { search } : {}),
    ...(kind !== undefined ? { kind } : {}),
    ...(status !== undefined ? { status } : {}),
    ...(isPublicRead !== undefined ? { isPublicRead } : {}),
  };
}

export function toListUniversesQuery(filters: UniverseFilterState): ListUniversesQuery {
  return {
    page: filters.page,
    pageSize: filters.pageSize,
    ...(filters.search !== undefined ? { search: filters.search } : {}),
    ...(filters.kind !== undefined ? { kind: filters.kind } : {}),
    ...(filters.status !== undefined ? { status: filters.status } : {}),
    ...(filters.isPublicRead !== undefined ? { isPublicRead: filters.isPublicRead } : {}),
  };
}

interface BuildUniverseSearchParamsUpdates {
  readonly page?: number;
  readonly search?: string | null;
  readonly kind?: UniverseKind | null;
  readonly status?: UniverseStatus | null;
  readonly isPublicRead?: boolean | null;
}

export function buildUniverseSearchParams(
  current: URLSearchParams,
  updates: BuildUniverseSearchParamsUpdates,
): URLSearchParams {
  const next = new URLSearchParams(current);
  const filterChanged =
    updates.search !== undefined ||
    updates.kind !== undefined ||
    updates.status !== undefined ||
    updates.isPublicRead !== undefined;

  if (updates.search !== undefined) {
    const trimmed = updates.search?.trim();
    if (trimmed) {
      next.set('search', trimmed);
    } else {
      next.delete('search');
    }
  }

  if (updates.kind !== undefined) {
    if (updates.kind) {
      next.set('kind', updates.kind);
    } else {
      next.delete('kind');
    }
  }

  if (updates.status !== undefined) {
    if (updates.status) {
      next.set('status', updates.status);
    } else {
      next.delete('status');
    }
  }

  if (updates.isPublicRead !== undefined) {
    if (updates.isPublicRead === null) {
      next.delete('isPublicRead');
    } else {
      next.set('isPublicRead', String(updates.isPublicRead));
    }
  }

  const nextPage = updates.page ?? (filterChanged ? 1 : undefined);
  if (nextPage !== undefined) {
    if (nextPage <= 1) {
      next.delete('page');
    } else {
      next.set('page', String(nextPage));
    }
  }

  return next;
}

export function hasActiveUniverseFilters(filters: UniverseFilterState): boolean {
  return Boolean(
    filters.search !== undefined ||
    filters.kind !== undefined ||
    filters.status !== undefined ||
    filters.isPublicRead !== undefined,
  );
}
