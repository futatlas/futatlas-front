import { render } from '@testing-library/react';
import { useActiveUniverse } from './active-universe-context';

function OrphanUniverseConsumer() {
  useActiveUniverse();
  return null;
}

describe('useActiveUniverse', () => {
  it('throws an error when used outside ActiveUniverseProvider', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<OrphanUniverseConsumer />)).toThrow(
      'useActiveUniverse must be used within an ActiveUniverseProvider',
    );

    consoleErrorSpy.mockRestore();
  });
});
