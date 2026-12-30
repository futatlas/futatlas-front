import { render } from '@testing-library/react';
import { useAuth } from './auth-context';

function OrphanAuthConsumer() {
  useAuth();
  return null;
}

describe('useAuth', () => {
  it('throws an error when used outside AuthProvider', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<OrphanAuthConsumer />)).toThrow(
      'useAuth must be used within an AuthProvider',
    );

    consoleErrorSpy.mockRestore();
  });
});
