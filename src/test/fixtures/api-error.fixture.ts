import type { ApiErrorResponse } from '@futatlas/libs/contracts';

export function makeApiErrorResponse(overrides: Partial<ApiErrorResponse> = {}): ApiErrorResponse {
  return {
    statusCode: 400,
    code: 'BAD_REQUEST',
    message: 'Bad request',
    timestamp: '2026-12-30T19:00:00.000Z',
    path: '/api/v1/auth/register',
    ...overrides,
  };
}
