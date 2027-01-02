import {
  buildUniverseSearchParams,
  DEFAULT_UNIVERSES_PAGE_SIZE,
  hasActiveUniverseFilters,
  parseUniverseSearchParams,
  toListUniversesQuery,
} from './universe-search-params';

describe('universe-search-params', () => {
  it('parses valid query params and safely ignores malformed values', () => {
    const valid = parseUniverseSearchParams(
      new URLSearchParams('page=3&search=conaf&kind=FANTASY&status=PUBLISHED&isPublicRead=true'),
    );

    expect(valid).toEqual({
      page: 3,
      pageSize: DEFAULT_UNIVERSES_PAGE_SIZE,
      search: 'conaf',
      kind: 'FANTASY',
      status: 'PUBLISHED',
      isPublicRead: true,
    });
    expect(hasActiveUniverseFilters(valid)).toBe(true);
    expect(toListUniversesQuery(valid)).toEqual(valid);

    const invalid = parseUniverseSearchParams(
      new URLSearchParams('page=-2&search=   &kind=UNKNOWN&status=INVALID&isPublicRead=maybe'),
    );

    expect(invalid).toEqual({
      page: 1,
      pageSize: DEFAULT_UNIVERSES_PAGE_SIZE,
    });
    expect(hasActiveUniverseFilters(invalid)).toBe(false);
  });

  it('resets page to 1 when filters change and omits default params', () => {
    const initial = new URLSearchParams('page=4&kind=REAL&status=DRAFT');

    const withNewSearch = buildUniverseSearchParams(initial, { search: '  brasil  ' });
    expect(withNewSearch.toString()).toBe('kind=REAL&status=DRAFT&search=brasil');

    const clearedKind = buildUniverseSearchParams(withNewSearch, {
      kind: null,
      isPublicRead: false,
    });
    expect(clearedKind.toString()).toBe('status=DRAFT&search=brasil&isPublicRead=false');

    const paged = buildUniverseSearchParams(clearedKind, { page: 2 });
    expect(paged.get('page')).toBe('2');

    const backToPageOne = buildUniverseSearchParams(paged, { page: 1 });
    expect(backToPageOne.get('page')).toBeNull();
  });
});
