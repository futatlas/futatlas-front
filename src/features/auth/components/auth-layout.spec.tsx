import { screen } from '@testing-library/react';
import { renderWithProviders } from '@test/render-with-providers';
import { AuthLayout } from './auth-layout';

describe('AuthLayout', () => {
  it('renders brand link, heading, description, body, and footer', () => {
    renderWithProviders(
      <AuthLayout
        title="Sign in"
        description="Access your football universes"
        footer={<span>Need an account?</span>}
      >
        <div>Form slot</div>
      </AuthLayout>,
    );

    expect(screen.getByRole('link', { name: 'FutAtlas' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByText('Access your football universes')).toBeInTheDocument();
    expect(screen.getByText('Form slot')).toBeInTheDocument();
    expect(screen.getByText('Need an account?')).toBeInTheDocument();
  });
});
