import { FutAtlasApiError } from '@futatlas/libs/client';

export function getApiErrorMessage(error: unknown, fallbackMessage: string): string {
  if (!(error instanceof FutAtlasApiError)) {
    return fallbackMessage;
  }

  if (error.isNetworkError) {
    return 'Unable to reach the server. Check your connection and try again.';
  }

  if (error.statusCode === 401) {
    return 'Invalid email or password.';
  }

  if (error.statusCode === 409) {
    return error.message || 'This resource already exists.';
  }

  return error.message || fallbackMessage;
}
