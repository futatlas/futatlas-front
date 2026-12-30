import {
  clearAccessToken,
  getAccessToken,
  notifyUnauthorized,
  setAccessToken,
} from '@/features/auth/auth-session-store';
import { createFutAtlasClient, type FutAtlasClient } from '@futatlas/libs/client';
import { env } from './env';

export const API_BASE_URL = env.VITE_API_BASE_URL;

let inFlightRefresh: Promise<string | null> | null = null;

interface ConfiguredApiClient {
  readonly client: FutAtlasClient;
  readonly refreshAccessToken: () => Promise<string | null>;
}

export function createConfiguredApiClient(baseURL: string = API_BASE_URL): ConfiguredApiClient {
  const refreshAccessToken = (): Promise<string | null> => {
    if (inFlightRefresh !== null) {
      return inFlightRefresh;
    }

    inFlightRefresh = client.iam
      .refresh()
      .then((tokens) => {
        setAccessToken(tokens.accessToken);
        return tokens.accessToken;
      })
      .catch(() => {
        clearAccessToken();
        return null;
      })
      .finally(() => {
        inFlightRefresh = null;
      });

    return inFlightRefresh;
  };

  const client = createFutAtlasClient({
    baseURL,
    withCredentials: true,
    getAccessToken,
    onRefreshToken: refreshAccessToken,
    onUnauthorized: () => {
      clearAccessToken();
      notifyUnauthorized();
    },
  });

  return { client, refreshAccessToken };
}

const configuredApi = createConfiguredApiClient();

export const api: FutAtlasClient = configuredApi.client;
export const refreshAccessToken = configuredApi.refreshAccessToken;
