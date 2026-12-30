import { api } from '@app/api';
import { Button } from '@shared/ui/button';

export interface OAuthButtonsProps {
  readonly actionLabel?: string;
}

export function OAuthButtons({ actionLabel = 'Continue with' }: OAuthButtonsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="relative flex items-center py-1">
        <div className="grow border-t border-border-subtle" />
        <span className="mx-3 shrink-0 text-xs uppercase tracking-wider text-fg-muted">or</span>
        <div className="grow border-t border-border-subtle" />
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button asChild variant="secondary">
          <a href={api.iam.getOAuthStartUrl('google')}>{actionLabel} Google</a>
        </Button>

        <Button asChild variant="secondary">
          <a href={api.iam.getOAuthStartUrl('github')}>{actionLabel} GitHub</a>
        </Button>
      </div>
    </div>
  );
}
