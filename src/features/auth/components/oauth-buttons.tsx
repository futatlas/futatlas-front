import { api } from '@app/api';

export interface OAuthButtonsProps {
  readonly actionLabel?: string;
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.18-.02-2.14-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

const BASE_OAUTH_BUTTON_CLASSES =
  'flex h-11 w-full items-center overflow-hidden rounded-md text-sm font-semibold text-white shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas';

const ICON_SLOT_CLASSES =
  'flex h-full w-11 shrink-0 items-center justify-center border-r border-white/20';

const LABEL_SLOT_CLASSES = 'flex-1 px-4 text-center whitespace-nowrap';

export function OAuthButtons({ actionLabel = 'Continue with' }: OAuthButtonsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative flex items-center py-1">
        <div className="grow border-t border-border-subtle" />
        <span className="mx-3 shrink-0 text-xs uppercase tracking-wider text-fg-muted">or</span>
        <div className="grow border-t border-border-subtle" />
      </div>

      <div className="flex flex-col gap-2.5">
        <a
          href={api.iam.getOAuthStartUrl('google')}
          className={`${BASE_OAUTH_BUTTON_CLASSES} bg-[#db4437] hover:bg-[#c53929]`}
        >
          <span className={ICON_SLOT_CLASSES}>
            <GoogleIcon />
          </span>
          <span className={LABEL_SLOT_CLASSES}>{actionLabel} Google</span>
        </a>

        <a
          href={api.iam.getOAuthStartUrl('github')}
          className={`${BASE_OAUTH_BUTTON_CLASSES} border border-white/10 bg-[#24292f] hover:bg-[#1b1f23]`}
        >
          <span className={ICON_SLOT_CLASSES}>
            <GitHubIcon />
          </span>
          <span className={LABEL_SLOT_CLASSES}>{actionLabel} GitHub</span>
        </a>
      </div>
    </div>
  );
}
