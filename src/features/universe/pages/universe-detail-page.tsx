import { FutAtlasApiError } from '@futatlas/libs/client';
import type { UniverseStatus } from '@futatlas/libs/contracts';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  MapPin,
  Pencil,
  RefreshCw,
  Shield,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAuth } from '@features/auth/auth-context';
import { getApiErrorMessage } from '@shared/lib/api-error-message';
import { Badge } from '@shared/ui/badge';
import { Button } from '@shared/ui/button';
import { EmptyState } from '@shared/ui/empty-state';
import { Skeleton } from '@shared/ui/skeleton';
import { useActiveUniverse } from '../active-universe-context';
import { DeleteUniverseModal } from '../components/delete-universe-modal';
import { UniverseFormModal } from '../components/universe-form-modal';
import {
  ALLOWED_STATUS_TRANSITIONS,
  CALENDAR_TYPE_LABELS,
  canManageUniverse,
  getStatusTransitionMeta,
  UNIVERSE_KIND_LABELS,
  UNIVERSE_STATUS_BADGE_VARIANT,
  UNIVERSE_STATUS_LABELS,
} from '../universe-metadata';
import { useChangeUniverseStatusMutation, useUniverseDetailQuery } from '../universe-queries';

export function UniverseDetailPage() {
  const { idOrSlug } = useParams<{ idOrSlug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeUniverseId, setActiveUniverseId } = useActiveUniverse();

  const { data: universe, isPending, isError, error, refetch } = useUniverseDetailQuery(idOrSlug);
  const changeStatusMutation = useChangeUniverseStatusMutation();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (isPending) {
    return (
      <section
        role="status"
        aria-busy="true"
        aria-label="Loading universe details"
        className="flex flex-col gap-6"
      >
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-10 w-72" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </section>
    );
  }

  if (isError || !universe) {
    const isNotFound = error instanceof FutAtlasApiError && error.statusCode === 404;

    return (
      <div role="alert" className="py-8">
        <EmptyState
          icon={<AlertCircle className="h-5 w-5 text-danger" aria-hidden="true" />}
          title={isNotFound ? 'Universe not found' : 'Unable to load universe'}
          description={
            isNotFound
              ? 'This universe does not exist or you do not have permission to view it.'
              : getApiErrorMessage(error, 'An error occurred while loading universe details.')
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {!isNotFound ? (
                <Button variant="secondary" onClick={() => void refetch()}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Try again</span>
                </Button>
              ) : null}
              <Button asChild>
                <Link to="/">Back to universes</Link>
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const isActive = universe.id === activeUniverseId;
  const canManage = canManageUniverse(user, universe);
  const transitions = ALLOWED_STATUS_TRANSITIONS[universe.status];

  const handleTransitionStatus = async (nextStatus: UniverseStatus) => {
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
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-secondary transition-colors hover:text-fg-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to universes</span>
        </Link>
      </div>

      <header className="flex flex-col gap-4 rounded-xl border border-border-subtle bg-surface p-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={UNIVERSE_STATUS_BADGE_VARIANT[universe.status]}>
              {UNIVERSE_STATUS_LABELS[universe.status]}
            </Badge>
            <Badge variant="neutral">{UNIVERSE_KIND_LABELS[universe.kind]}</Badge>
            <Badge variant={universe.isPublicRead ? 'info' : 'neutral'}>
              {universe.isPublicRead ? 'Public' : 'Private'}
            </Badge>
            {isActive ? <Badge variant="accent">Active universe</Badge> : null}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-fg-primary">{universe.name}</h1>
          <p className="font-mono text-xs text-fg-muted">/{universe.slug}</p>
          {universe.description ? (
            <p className="mt-1 max-w-2xl text-sm text-fg-secondary">{universe.description}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isActive ? (
            <Button variant="secondary" size="sm" onClick={() => setActiveUniverseId(universe.id)}>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Set as active</span>
            </Button>
          ) : null}

          {canManage ? (
            <>
              <Button variant="secondary" size="sm" onClick={() => setIsEditModalOpen(true)}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
                <span>Edit</span>
              </Button>

              {transitions.map((nextStatus) => {
                const { label, icon: TransitionIcon } = getStatusTransitionMeta(
                  universe.status,
                  nextStatus,
                );

                return (
                  <Button
                    key={nextStatus}
                    variant={nextStatus === 'PUBLISHED' ? 'primary' : 'secondary'}
                    size="sm"
                    isLoading={changeStatusMutation.isPending}
                    onClick={() => void handleTransitionStatus(nextStatus)}
                  >
                    <TransitionIcon className="h-4 w-4" aria-hidden="true" />
                    <span>{label}</span>
                  </Button>
                );
              })}

              <Button variant="danger" size="sm" onClick={() => setIsDeleteModalOpen(true)}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Delete</span>
              </Button>
            </>
          ) : null}
        </div>
      </header>

      {actionError ? (
        <div
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {actionError}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border-subtle bg-surface p-5">
          <div className="flex items-center justify-between text-fg-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Organizations</span>
            <Building2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold text-fg-primary">{universe.counts.organizations}</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-5">
          <div className="flex items-center justify-between text-fg-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Stadiums</span>
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold text-fg-primary">{universe.counts.stadiums}</p>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface p-5">
          <div className="flex items-center justify-between text-fg-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">Clubs</span>
            <Shield className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-bold text-fg-primary">{universe.counts.clubs}</p>
        </div>
      </div>

      <div className="rounded-xl border border-border-subtle bg-surface p-6">
        <h2 className="text-base font-semibold text-fg-primary">Configuration & Versioning</h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-fg-muted">
              Base start year
            </dt>
            <dd className="mt-1 text-sm font-semibold text-fg-primary">{universe.baseStartYear}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-fg-muted">
              Default calendar
            </dt>
            <dd className="mt-1 text-sm font-semibold text-fg-primary">
              {CALENDAR_TYPE_LABELS[universe.defaultCalendarType]}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-fg-muted">
              Data version
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-fg-primary">
              v{universe.dataVersion}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-fg-muted">
              Schema version
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-fg-primary">
              {universe.schemaVersion}
            </dd>
          </div>
        </dl>
      </div>

      <UniverseFormModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        universe={universe}
        onSuccess={(updated) => {
          if (idOrSlug && updated.slug !== idOrSlug) {
            navigate(`/universes/${updated.slug}`, { replace: true });
          }
        }}
      />

      <DeleteUniverseModal
        universe={isDeleteModalOpen ? universe : null}
        onOpenChange={setIsDeleteModalOpen}
        onDeleted={(deletedId) => {
          if (deletedId === activeUniverseId) {
            setActiveUniverseId(null);
          }
          navigate('/', { replace: true });
        }}
      />
    </section>
  );
}
