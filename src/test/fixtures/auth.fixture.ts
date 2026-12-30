import { faker } from '@faker-js/faker';
import type { AuthTokensResponse, UserProfile } from '@futatlas/libs/contracts';

export function makeUserProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: faker.string.uuid(),
    email: faker.internet.email().toLowerCase(),
    displayName: faker.person.fullName(),
    avatarUrl: null,
    role: 'USER',
    preferredLocale: 'en',
    isActive: true,
    createdAt: faker.date.recent().toISOString(),
    ...overrides,
  };
}

export function makeAuthTokensResponse(
  overrides: Partial<AuthTokensResponse> = {},
): AuthTokensResponse {
  return {
    accessToken: `eyJhbGciOiJIUzI1NiJ9.${faker.string.alphanumeric(24)}.sig`,
    expiresInSeconds: 900,
    user: makeUserProfile(),
    ...overrides,
  };
}
