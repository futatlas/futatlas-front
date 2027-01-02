import type {
  CalendarType,
  UniverseKind,
  UniverseResponse,
  UniverseStatus,
  UserProfile,
} from '@futatlas/libs/contracts';
import { Archive, CheckCircle2, type LucideIcon, RotateCcw, Undo2 } from 'lucide-react';
import { CURRENT_YEAR } from '@shared/lib/date';
import type { BadgeProps } from '@shared/ui/badge';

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

export function getCalendarTypeLabels(
  referenceYear: number = CURRENT_YEAR,
): Record<CalendarType, string> {
  const nextYearShort = String((referenceYear + 1) % 100).padStart(2, '0');

  return {
    SPLIT_YEAR: `Split year (e.g. ${referenceYear}/${nextYearShort})`,
    CALENDAR_YEAR: `Calendar year (e.g. ${referenceYear})`,
  };
}

export const CALENDAR_TYPE_LABELS: Record<CalendarType, string> = getCalendarTypeLabels();

export const ALLOWED_STATUS_TRANSITIONS: Record<UniverseStatus, readonly UniverseStatus[]> = {
  DRAFT: ['PUBLISHED'],
  PUBLISHED: ['DRAFT', 'ARCHIVED'],
  ARCHIVED: ['DRAFT'],
};

export interface StatusTransitionMeta {
  readonly label: string;
  readonly icon: LucideIcon;
}

export function getStatusTransitionMeta(
  currentStatus: UniverseStatus,
  targetStatus: UniverseStatus,
): StatusTransitionMeta {
  if (targetStatus === 'PUBLISHED') {
    return { label: 'Publish', icon: CheckCircle2 };
  }
  if (targetStatus === 'ARCHIVED') {
    return { label: 'Archive', icon: Archive };
  }
  if (currentStatus === 'ARCHIVED') {
    return { label: 'Restore to draft', icon: RotateCcw };
  }
  return { label: 'Move to draft', icon: Undo2 };
}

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
