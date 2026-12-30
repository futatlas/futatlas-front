import { z } from 'zod';

const DEFAULT_API_BASE_URL = 'http://localhost:3000/api/v1';

const envSchema = z.object({
  VITE_API_BASE_URL: z
    .url()
    .default(DEFAULT_API_BASE_URL)
    .transform((url) => url.replace(/\/+$/, '')),
});

export type AppEnv = z.infer<typeof envSchema>;

export interface RawEnv {
  readonly VITE_API_BASE_URL?: string | undefined;
}

export function parseEnv(rawEnv: RawEnv): AppEnv {
  const normalizedInput = {
    VITE_API_BASE_URL: rawEnv.VITE_API_BASE_URL?.trim() || undefined,
  };

  const result = envSchema.safeParse(normalizedInput);

  if (!result.success) {
    const formattedIssues = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');

    throw new Error(`Invalid frontend environment variables: ${formattedIssues}`);
  }

  return result.data;
}

export const env: AppEnv = parseEnv({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
});
