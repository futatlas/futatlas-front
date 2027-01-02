import { makeUserProfile } from '@test/fixtures/auth.fixture';
import {
  ALLOWED_STATUS_TRANSITIONS,
  CALENDAR_TYPE_LABELS,
  canCreateUniverse,
  canManageUniverse,
  getCalendarTypeLabels,
  getStatusTransitionMeta,
  UNIVERSE_KIND_LABELS,
  UNIVERSE_STATUS_BADGE_VARIANT,
  UNIVERSE_STATUS_LABELS,
} from './universe-metadata';

describe('universe-metadata', () => {
  it('defines labels, badge variants, and valid status transitions', () => {
    expect(UNIVERSE_KIND_LABELS.FANTASY).toBe('Fantasy');
    expect(UNIVERSE_STATUS_LABELS.PUBLISHED).toBe('Published');
    expect(UNIVERSE_STATUS_BADGE_VARIANT.DRAFT).toBe('warning');
    expect(CALENDAR_TYPE_LABELS.SPLIT_YEAR).toContain('Split year');

    expect(ALLOWED_STATUS_TRANSITIONS).toEqual({
      DRAFT: ['PUBLISHED'],
      PUBLISHED: ['DRAFT', 'ARCHIVED'],
      ARCHIVED: ['DRAFT'],
    });
  });

  it('evaluates creation and management permissions by role and ownership', () => {
    const admin = makeUserProfile({ id: 'admin-1', role: 'ADMIN' });
    const ownerEditor = makeUserProfile({ id: 'editor-1', role: 'EDITOR' });
    const otherEditor = makeUserProfile({ id: 'editor-2', role: 'EDITOR' });
    const regularUser = makeUserProfile({ id: 'user-1', role: 'USER' });

    const universe = { ownerId: 'editor-1' };

    expect(canCreateUniverse(null)).toBe(false);
    expect(canCreateUniverse(regularUser)).toBe(false);
    expect(canCreateUniverse(ownerEditor)).toBe(true);
    expect(canCreateUniverse(admin)).toBe(true);

    expect(canManageUniverse(null, universe)).toBe(false);
    expect(canManageUniverse(regularUser, universe)).toBe(false);
    expect(canManageUniverse(otherEditor, universe)).toBe(false);
    expect(canManageUniverse(ownerEditor, universe)).toBe(true);
    expect(canManageUniverse(admin, universe)).toBe(true);
  });

  it('formats calendar examples dynamically for any reference year', () => {
    expect(getCalendarTypeLabels(2027)).toEqual({
      SPLIT_YEAR: 'Split year (e.g. 2027/28)',
      CALENDAR_YEAR: 'Calendar year (e.g. 2027)',
    });
    expect(getCalendarTypeLabels(2099).SPLIT_YEAR).toBe('Split year (e.g. 2099/00)');
  });

  it('returns readable labels and icons for each valid status transition', () => {
    expect(getStatusTransitionMeta('DRAFT', 'PUBLISHED').label).toBe('Publish');
    expect(getStatusTransitionMeta('PUBLISHED', 'ARCHIVED').label).toBe('Archive');
    expect(getStatusTransitionMeta('PUBLISHED', 'DRAFT').label).toBe('Move to draft');
    expect(getStatusTransitionMeta('ARCHIVED', 'DRAFT').label).toBe('Restore to draft');

    expect(getStatusTransitionMeta('DRAFT', 'PUBLISHED').icon).toBeDefined();
    expect(getStatusTransitionMeta('PUBLISHED', 'ARCHIVED').icon).toBeDefined();
  });
});
