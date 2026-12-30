import { getPostAuthRedirectPath } from './auth-redirect';

describe('getPostAuthRedirectPath', () => {
  it('extracts pathname and search query from location state', () => {
    expect(
      getPostAuthRedirectPath({
        from: { pathname: '/universes', search: '?status=DRAFT' },
      }),
    ).toBe('/universes?status=DRAFT');
  });

  it('rejects external protocol-relative redirects and invalid state', () => {
    expect(getPostAuthRedirectPath({ from: { pathname: '//evil.example' } })).toBe('/');
    expect(getPostAuthRedirectPath({ from: { pathname: 'https://evil.example' } })).toBe('/');
    expect(getPostAuthRedirectPath(null)).toBe('/');
  });
});
