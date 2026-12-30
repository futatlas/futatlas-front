import { FutAtlasApiError } from '@futatlas/libs/client';
import { getApiErrorMessage } from './api-error-message';

describe('getApiErrorMessage', () => {
  it('returns a friendly message for network errors', () => {
    const error = new FutAtlasApiError({
      statusCode: 0,
      code: 'NETWORK_ERROR',
      message: 'Network Error',
      isNetworkError: true,
    });

    expect(getApiErrorMessage(error, 'Fallback')).toBe(
      'Unable to reach the server. Check your connection and try again.',
    );
  });

  it('returns an invalid credentials message for 401 errors', () => {
    const error = new FutAtlasApiError({
      statusCode: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'Unauthorized',
    });

    expect(getApiErrorMessage(error, 'Fallback')).toBe('Invalid email or password.');
  });

  it('preserves server message for 409 conflicts and other API errors', () => {
    const conflictError = new FutAtlasApiError({
      statusCode: 409,
      code: 'EMAIL_ALREADY_IN_USE',
      message: 'Email is already registered.',
    });

    expect(getApiErrorMessage(conflictError, 'Fallback')).toBe('Email is already registered.');
  });

  it('falls back for unknown non-API errors', () => {
    expect(getApiErrorMessage(new Error('Boom'), 'Something went wrong.')).toBe(
      'Something went wrong.',
    );
  });
});
