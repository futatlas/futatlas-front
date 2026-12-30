import { http, HttpResponse } from 'msw';
import {
  getAccessToken,
  resetAuthSessionStore,
  setAccessToken,
  subscribeUnauthorized,
} from '@features/auth/auth-session-store';
import { mswServer } from '@test/msw/server';
import { API_BASE_URL, createConfiguredApiClient } from './api';

describe('api client', () => {
  afterEach(() => {
    resetAuthSessionStore();
  });

  it('refreshes the access token automatically on 401 and retries the original request', async () => {
    setAccessToken('expired-token');

    let meAttempts = 0;
    const authorizationHeaders: Array<string | null> = [];

    mswServer.use(
      http.get(`${API_BASE_URL}/iam/me`, ({ request }) => {
        meAttempts += 1;
        authorizationHeaders.push(request.headers.get('authorization'));

        if (meAttempts === 1) {
          return HttpResponse.json(
            { statusCode: 401, code: 'UNAUTHORIZED', message: 'Token expired' },
            { status: 401 },
          );
        }

        return HttpResponse.json({
          id: 'user-1',
          email: 'editor@futatlas.dev',
          role: 'EDITOR',
        });
      }),
      http.post(`${API_BASE_URL}/auth/refresh`, () =>
        HttpResponse.json({ accessToken: 'fresh-token' }),
      ),
    );

    const { client } = createConfiguredApiClient(API_BASE_URL);
    const profile = await client.iam.getMe();

    expect(profile.email).toBe('editor@futatlas.dev');
    expect(meAttempts).toBe(2);
    expect(authorizationHeaders).toEqual(['Bearer expired-token', 'Bearer fresh-token']);
    expect(getAccessToken()).toBe('fresh-token');
  });

  it('clears the token and notifies unauthorized listeners when refresh fails', async () => {
    setAccessToken('expired-token');
    const onUnauthorized = vi.fn();
    subscribeUnauthorized(onUnauthorized);

    mswServer.use(
      http.get(`${API_BASE_URL}/iam/me`, () =>
        HttpResponse.json(
          { statusCode: 401, code: 'UNAUTHORIZED', message: 'Token expired' },
          { status: 401 },
        ),
      ),
      http.post(`${API_BASE_URL}/auth/refresh`, () =>
        HttpResponse.json(
          { statusCode: 401, code: 'INVALID_REFRESH_TOKEN', message: 'Refresh expired' },
          { status: 401 },
        ),
      ),
    );

    const { client } = createConfiguredApiClient(API_BASE_URL);

    await expect(client.iam.getMe()).rejects.toThrow();
    expect(getAccessToken()).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });
});
