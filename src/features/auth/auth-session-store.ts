type UnauthorizedListener = () => void;

let currentAccessToken: string | null = null;
const unauthorizedListeners = new Set<UnauthorizedListener>();

export function getAccessToken(): string | null {
  return currentAccessToken;
}

export function setAccessToken(token: string | null): void {
  currentAccessToken = token;
}

export function clearAccessToken(): void {
  currentAccessToken = null;
}

export function subscribeUnauthorized(listener: UnauthorizedListener): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

export function notifyUnauthorized(): void {
  for (const listener of unauthorizedListeners) {
    listener();
  }
}

export function resetAuthSessionStore(): void {
  currentAccessToken = null;
  unauthorizedListeners.clear();
}
