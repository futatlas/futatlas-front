import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('mounts application providers and renders the universes directory route', async () => {
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Universes' })).toBeInTheDocument();
  });
});
