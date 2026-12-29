import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('mounts application providers and renders the initial route', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'FutAtlas' })).toBeInTheDocument();
  });
});
