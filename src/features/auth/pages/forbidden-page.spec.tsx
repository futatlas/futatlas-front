import { screen } from '@testing-library/react';
import { renderWithProviders } from '@test/render-with-providers';
import { ForbiddenPage } from './forbidden-page';

describe('ForbiddenPage', () => {
  it('renders an access denied message and link back home', () => {
    renderWithProviders(<ForbiddenPage />);

    expect(screen.getByRole('heading', { name: 'Access denied' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });
});
