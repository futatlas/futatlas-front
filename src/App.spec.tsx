import { screen } from '@testing-library/react';
import { renderWithProviders } from '@test/render-with-providers';
import { App } from './App';

describe('App', () => {
  it('renders the application shell', () => {
    renderWithProviders(<App />);

    expect(screen.getByRole('main')).toHaveTextContent('FutAtlas');
  });
});
