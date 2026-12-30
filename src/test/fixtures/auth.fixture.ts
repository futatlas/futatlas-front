import type { AuthTokensResponse, UserProfile } from '@futatlas/libs/contracts';

export function makeUserProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: '550e8400-e29b-41d4-a716-446655440000',
    email: 'user@futatlas.dev',
    displayName: 'FutAtlas User',
    avatarUrl: null,
    role: 'USER',
    preferredLocale: 'en',
    isActive: true,
    createdAt: '2026-12-17T15:00:00.000Z',
    ...overrides,
  };
}

export function makeAuthTokensResponse(
  overrides: Partial<AuthTokensResponse> = {},
): AuthTokensResponse {
  return {
    accessToken: 'eyJhbGciOiJIUzI1NiJ9.payload.sig',
    expiresInSeconds: 900,
    user: makeUserProfile(),
    ...overrides,
  };
}
