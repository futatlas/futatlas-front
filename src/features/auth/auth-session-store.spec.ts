import {
  clearAccessToken,
  getAccessToken,
  notifyUnauthorized,
  resetAuthSessionStore,
  setAccessToken,
  subscribeUnauthorized,
} from './auth-session-store';

describe('auth-session-store', () => {
  afterEach(() => {
    resetAuthSessionStore();
  });

  it('stores, reads, and clears the access token in memory', () => {
    expect(getAccessToken()).toBeNull();

    setAccessToken('jwt-token-123');
    expect(getAccessToken()).toBe('jwt-token-123');

    clearAccessToken();
    expect(getAccessToken()).toBeNull();
  });

  it('notifies subscribed listeners and stops notifying after unsubscribe', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeUnauthorized(listener);

    notifyUnauthorized();
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    notifyUnauthorized();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
