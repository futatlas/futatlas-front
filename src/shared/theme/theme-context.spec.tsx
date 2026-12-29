import { render } from '@testing-library/react';
import { useTheme } from './theme-context';

function OrphanThemeConsumer() {
  useTheme();
  return null;
}

describe('useTheme', () => {
  it('throws an error when used outside ThemeProvider', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<OrphanThemeConsumer />)).toThrow(
      'useTheme must be used within a ThemeProvider',
    );

    consoleErrorSpy.mockRestore();
  });
});
