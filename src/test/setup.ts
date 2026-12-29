import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { mswServer } from './msw/server';

beforeAll(() => {
  mswServer.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  cleanup();
  mswServer.resetHandlers();
  window.localStorage.clear();
});

afterAll(() => {
  mswServer.close();
});
