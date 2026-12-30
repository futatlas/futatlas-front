import { env, parseEnv } from './env';

describe('env', () => {
  it('falls back to the default local API URL when VITE_API_BASE_URL is omitted or blank', () => {
    expect(parseEnv({})).toEqual({
      VITE_API_BASE_URL: 'http://localhost:3000/api/v1',
    });

    expect(parseEnv({ VITE_API_BASE_URL: '   ' })).toEqual({
      VITE_API_BASE_URL: 'http://localhost:3000/api/v1',
    });
  });

  it('accepts a valid URL and trims whitespace and trailing slashes', () => {
    expect(
      parseEnv({
        VITE_API_BASE_URL: '  https://api.futatlas.dev/api/v1///  ',
      }),
    ).toEqual({
      VITE_API_BASE_URL: 'https://api.futatlas.dev/api/v1',
    });
  });

  it('throws a descriptive error when VITE_API_BASE_URL is invalid', () => {
    expect(() => parseEnv({ VITE_API_BASE_URL: 'not-a-valid-url' })).toThrow(
      /Invalid frontend environment variables: VITE_API_BASE_URL/,
    );
  });

  it('exposes the parsed runtime environment singleton', () => {
    expect(env.VITE_API_BASE_URL).toMatch(/^https?:\/\//);
  });
});
