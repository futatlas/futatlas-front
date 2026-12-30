import { render, screen } from '@testing-library/react';
import { API_BASE_URL } from '@app/api';
import { OAuthButtons } from './oauth-buttons';

describe('OAuthButtons', () => {
  it('renders Google and GitHub OAuth links pointing to the IAM OAuth start endpoints', () => {
    render(<OAuthButtons />);

    expect(screen.getByRole('link', { name: 'Continue with Google' })).toHaveAttribute(
      'href',
      `${API_BASE_URL}/auth/oauth/google`,
    );
    expect(screen.getByRole('link', { name: 'Continue with GitHub' })).toHaveAttribute(
      'href',
      `${API_BASE_URL}/auth/oauth/github`,
    );
  });
});
