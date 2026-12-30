import { API_BASE_URL } from '@/app/api';
import { http, HttpResponse } from 'msw';

export const defaultHandlers = [
  http.post(`${API_BASE_URL}/auth/refresh`, () =>
    HttpResponse.json(
      { statusCode: 401, code: 'UNAUTHORIZED', message: 'No active session' },
      { status: 401 },
    ),
  ),
];
