import type { BadgeProps } from '@shared/ui/badge';
import type {
  CalendarType,
  UniverseKind,
  UniverseResponse,
  UniverseStatus,
  UserProfile,
} from '@futatlas/libs/contracts';

export const UNIVERSE_KIND_LABELS: Record<UniverseKind, string> = {
  FANTASY: 'Fantasy',
  REAL: 'Real',
  CUSTOM: 'Custom',
};

export const UNIVERSE_STATUS_LABELS: Record<UniverseStatus, string> = {
  DRAFT: 'Draft',
  PUBLISHED: 'Published',
  ARCHIVED: 'Archived',
};

export const UNIVERSE_STATUS_BADGE_VARIANT: Record<
  UniverseStatus,
  NonNullable<BadgeProps['variant']>
> = {
  DRAFT: 'warning',
  PUBLISHED: 'success',
  ARCHIVED: 'neutral',
};

export const CALENDAR_TYPE_LABELS: Record<CalendarType, string> = {
  SPLIT_YEAR: 'Split year (e.g. 2026/27)',
  CALENDAR_YEAR: 'Calendar year (e.g. 2026)',
};

export const ALLOWED_STATUS_TRANSITIONS: Record<UniverseStatus, readonly UniverseStatus[]> = {
  DRAFT: ['PUBLISHED'],
  PUBLISHED: ['DRAFT', 'ARCHIVED'],
  ARCHIVED: ['DRAFT'],
};

export function canCreateUniverse(user: UserProfile | null): boolean {
  return user !== null && (user.role === 'ADMIN' || user.role === 'EDITOR');
}

export function canManageUniverse(
  user: UserProfile | null,
  universe: Pick<UniverseResponse, 'ownerId'>,
): boolean {
  if (!user) {
    return false;
  }
  if (user.role === 'ADMIN') {
    return true;
  }
  return user.role === 'EDITOR' && universe.ownerId === user.id;
}

export function getStatusTransitionLabel(
  currentStatus: UniverseStatus,
  targetStatus: UniverseStatus,
): string {
  if (targetStatus === 'PUBLISHED') {
    return 'Publish';
  }
  if (targetStatus === 'ARCHIVED') {
    return 'Archive';
  }
  return currentStatus === 'ARCHIVED' ? 'Restore to draft' : 'Move to draft';
}
