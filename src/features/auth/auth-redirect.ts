interface RedirectLocaleState {
  readonly from?: {
    readonly pathname?: string;
    readonly search?: string;
  };
}

export function getPostAuthRedirectPath(locationState: unknown, fallback = '/'): string {
  if (typeof locationState !== 'object' || locationState === null) {
    return fallback;
  }

  const { from } = locationState as RedirectLocaleState;
  const pathname = from?.pathname;

  if (!pathname || !pathname.startsWith('/') || pathname.startsWith('//')) {
    return fallback;
  }

  const search = typeof from?.search === 'string' ? from.search : '';
  return `${pathname}${search}`;
}
