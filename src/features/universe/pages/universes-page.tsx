import type { UniverseKind, UniverseResponse, UniverseStatus } from '@futatlas/libs/contracts';
import {
  AlertCircle,
  Check,
  Globe,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useAuth } from '@features/auth/auth-context';
import { getApiErrorMessage } from '@shared/lib/api-error-message';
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
import { EmptyState } from '@shared/ui/empty-state';
import { Input } from '@shared/ui/input';
import { Pagination } from '@shared/ui/pagination';
import { Select } from '@shared/ui/select';
import { Skeleton } from '@shared/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@shared/ui/table';
import { useActiveUniverse } from '../active-universe-context';
import { DeleteUniverseModal } from '../components/delete-universe-modal';
import { UniverseFormModal } from '../components/universe-form-modal';
import {
  ALLOWED_STATUS_TRANSITIONS,
  canCreateUniverse,
  canManageUniverse,
  getStatusTransitionMeta,
  UNIVERSE_KIND_LABELS,
  UNIVERSE_STATUS_BADGE_VARIANT,
  UNIVERSE_STATUS_LABELS,
} from '../universe-metadata';
import { useChangeUniverseStatusMutation, useUniversesQuery } from '../universe-queries';
import {
  buildUniverseSearchParams,
  hasActiveUniverseFilters,
  parseUniverseSearchParams,
  toListUniversesQuery,
} from '../universe-search-params';

const KIND_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All kinds' },
  { value: 'FANTASY', label: UNIVERSE_KIND_LABELS.FANTASY },
  { value: 'REAL', label: UNIVERSE_KIND_LABELS.REAL },
  { value: 'CUSTOM', label: UNIVERSE_KIND_LABELS.CUSTOM },
] as const;

const STATUS_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All statuses' },
  { value: 'PUBLISHED', label: UNIVERSE_STATUS_LABELS.PUBLISHED },
  { value: 'DRAFT', label: UNIVERSE_STATUS_LABELS.DRAFT },
  { value: 'ARCHIVED', label: UNIVERSE_STATUS_LABELS.ARCHIVED },
] as const;

const VISIBILITY_FILTER_OPTIONS = [
  { value: 'ALL', label: 'All visibility' },
  { value: 'true', label: 'Public' },
  { value: 'false', label: 'Private' },
] as const;

const SKELETON_ROWS = [0, 1, 2, 3, 4] as const;
const MY_UNIVERSES_FETCH_PAGE_SIZE = 100;

export interface UniversesPageProps {
  readonly scope?: 'all' | 'mine';
}

export function UniversesPage({ scope = 'all' }: UniversesPageProps) {
  const { user } = useAuth();
  const { activeUniverseId, setActiveUniverseId } = useActiveUniverse();
  const [searchParams, setSearchParams] = useSearchParams();

  const isMineScope = scope === 'mine';
  const filters = parseUniverseSearchParams(searchParams);
  const baseQuery = toListUniversesQuery(filters);
  const requestQuery = isMineScope
    ? { ...baseQuery, page: 1, pageSize: MY_UNIVERSES_FETCH_PAGE_SIZE }
    : baseQuery;
  const filtersActive = hasActiveUniverseFilters(filters);

  const [searchInput, setSearchInput] = useState(filters.search ?? '');
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingUniverse, setEditingUniverse] = useState<UniverseResponse | null>(null);
  const [deletingUniverse, setDeletingUniverse] = useState<UniverseResponse | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, isPending, isError, error, refetch } = useUniversesQuery(requestQuery);
  const changeStatusMutation = useChangeUniverseStatusMutation();

  const canCreate = canCreateUniverse(user);
  const rawUniverses = data?.data ?? [];

  let universes = rawUniverses;
  let meta = data?.meta;

  if (isMineScope) {
    const ownedUniverses = user
      ? rawUniverses.filter((universe) => universe.ownerId === user.id)
      : [];
    const totalItems = ownedUniverses.length;
    const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / filters.pageSize);
    const safePage = totalPages > 0 ? Math.min(filters.page, totalPages) : 1;
    const startIndex = (safePage - 1) * filters.pageSize;

    universes = ownedUniverses.slice(startIndex, startIndex + filters.pageSize);
    meta = {
      page: safePage,
      pageSize: filters.pageSize,
      totalItems,
      totalPages,
    };
  }

  const updateUrlParams = (updates: Parameters<typeof buildUniverseSearchParams>[1]) => {
    setSearchParams(buildUniverseSearchParams(searchParams, updates));
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateUrlParams({ search: searchInput || null });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  };

  const handleOpenCreateModal = () => {
    setEditingUniverse(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (universe: UniverseResponse) => {
    setEditingUniverse(universe);
    setIsFormModalOpen(true);
  };

  const handleTransitionStatus = async (universe: UniverseResponse, nextStatus: UniverseStatus) => {
    setActionError(null);
    try {
      await changeStatusMutation.mutateAsync({
        universeId: universe.id,
        payload: { status: nextStatus },
      });
    } catch (mutationError) {
      setActionError(
        getApiErrorMessage(mutationError, 'Unable to change universe status. Please try again.'),
      );
    }
  };

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-fg-primary">
            {isMineScope ? 'My universes' : 'Universes'}
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            {isMineScope
              ? 'Manage the drafts, published worlds, and archives you own.'
              : 'Browse public football worlds or manage your own confederations and league pyramids.'}
          </p>
        </div>

        {canCreate ? (
          <Button onClick={handleOpenCreateModal} className="w-fit">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New universe</span>
          </Button>
        ) : null}
      </header>

      <div className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface p-4">
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-2 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <Input
              aria-label="Search universes"
              placeholder="Search by universe name or description..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button type="submit" variant="secondary">
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Search</span>
            </Button>
            {filtersActive ? (
              <Button variant="ghost" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : null}
          </div>
        </form>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Select
            ariaLabel="Filter by kind"
            value={filters.kind ?? 'ALL'}
            onValueChange={(value) =>
              updateUrlParams({ kind: value === 'ALL' ? null : (value as UniverseKind) })
            }
            options={KIND_FILTER_OPTIONS}
          />

          <Select
            ariaLabel="Filter by status"
            value={filters.status ?? 'ALL'}
            onValueChange={(value) =>
              updateUrlParams({ status: value === 'ALL' ? null : (value as UniverseStatus) })
            }
            options={STATUS_FILTER_OPTIONS}
          />

          <Select
            ariaLabel="Filter by visibility"
            value={filters.isPublicRead === undefined ? 'ALL' : String(filters.isPublicRead)}
            onValueChange={(value) =>
              updateUrlParams({
                isPublicRead: value === 'ALL' ? null : value === 'true',
              })
            }
            options={VISIBILITY_FILTER_OPTIONS}
          />
        </div>
      </div>

      {actionError ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          <span>{actionError}</span>
          <Button variant="ghost" size="sm" onClick={() => setActionError(null)}>
            Dismiss
          </Button>
        </div>
      ) : null}

      {isPending ? (
        <div
          role="status"
          aria-busy="true"
          aria-label="Loading universes"
          className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface p-4"
        >
          {SKELETON_ROWS.map((row) => (
            <div key={row} className="flex items-center justify-between gap-4 py-2">
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-16" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div role="alert">
          <EmptyState
            icon={<AlertCircle className="h-5 w-5 text-danger" aria-hidden="true" />}
            title="Failed to load universes"
            description={getApiErrorMessage(
              error,
              'An unexpected error occurred while fetching universes.',
            )}
            action={
              <Button variant="secondary" onClick={() => void refetch()}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Try again</span>
              </Button>
            }
          />
        </div>
      ) : universes.length === 0 ? (
        <EmptyState
          icon={<Globe className="h-5 w-5" aria-hidden="true" />}
          title={
            filtersActive
              ? 'No matching universes'
              : isMineScope
                ? 'You have no universes yet'
                : 'No universes yet'
          }
          description={
            filtersActive
              ? 'Try adjusting or clearing your search and filter criteria.'
              : canCreate
                ? 'Create your first football universe to start building confederations and leagues.'
                : 'No public universes are available right now.'
          }
          action={
            filtersActive ? (
              <Button variant="secondary" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : canCreate ? (
              <Button onClick={handleOpenCreateModal}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Create universe</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Universe</TableHead>
                <TableHead>Kind</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Start year</TableHead>
                <TableHead>Visibility</TableHead>
                <TableHead>Version</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {universes.map((universe) => {
                const isActive = universe.id === activeUniverseId;
                const canManage = canManageUniverse(user, universe);
                const transitions = ALLOWED_STATUS_TRANSITIONS[universe.status];

                return (
                  <TableRow key={universe.id}>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/universes/${universe.slug}`}
                            className="font-semibold text-fg-primary hover:text-accent hover:underline"
                          >
                            {universe.name}
                          </Link>
                          {isActive ? <Badge variant="info">Active</Badge> : null}
                        </div>
                        <span className="text-xs text-fg-muted">/{universe.slug}</span>
                        {universe.description ? (
                          <p className="line-clamp-1 max-w-md text-xs text-fg-secondary">
                            {universe.description}
                          </p>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="neutral">{UNIVERSE_KIND_LABELS[universe.kind]}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={UNIVERSE_STATUS_BADGE_VARIANT[universe.status]}>
                        {UNIVERSE_STATUS_LABELS[universe.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>{universe.baseStartYear}</TableCell>
                    <TableCell>
                      <span className="text-xs text-fg-secondary">
                        {universe.isPublicRead ? 'Public' : 'Private'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs text-fg-muted">
                        v{universe.dataVersion}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        {!isActive ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setActiveUniverseId(universe.id)}
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Activate</span>
                          </Button>
                        ) : null}

                        {canManage ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Actions for ${universe.name}`}
                              >
                                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Manage</DropdownMenuLabel>
                              <DropdownMenuItem onSelect={() => handleOpenEditModal(universe)}>
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                                <span>Edit</span>
                              </DropdownMenuItem>

                              {transitions.map((nextStatus) => {
                                const { label, icon: TransitionIcon } = getStatusTransitionMeta(
                                  universe.status,
                                  nextStatus,
                                );

                                return (
                                  <DropdownMenuItem
                                    key={nextStatus}
                                    disabled={changeStatusMutation.isPending}
                                    onSelect={() =>
                                      void handleTransitionStatus(universe, nextStatus)
                                    }
                                  >
                                    <TransitionIcon className="h-4 w-4" aria-hidden="true" />
                                    <span>{label}</span>
                                  </DropdownMenuItem>
                                );
                              })}

                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                variant="danger"
                                onSelect={() => setDeletingUniverse(universe)}
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                                <span>Delete</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {meta ? (
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              totalItems={meta.totalItems}
              itemLabel="universes"
              onPageChange={(nextPage) => updateUrlParams({ page: nextPage })}
            />
          ) : null}
        </>
      )}

      <UniverseFormModal
        open={isFormModalOpen}
        onOpenChange={(open) => {
          setIsFormModalOpen(open);
          if (!open) {
            setEditingUniverse(null);
          }
        }}
        universe={editingUniverse}
      />

      <DeleteUniverseModal
        universe={deletingUniverse}
        onOpenChange={(open) => {
          if (!open) {
            setDeletingUniverse(null);
          }
        }}
        onDeleted={(deletedId) => {
          if (deletedId === activeUniverseId) {
            setActiveUniverseId(null);
          }
        }}
      />
    </section>
  );
}
