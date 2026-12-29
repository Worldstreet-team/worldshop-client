import { LoaderIcon } from '@worldstreet/icons';
import { t } from '@/shared/i18n';

export function Preloader({ label = t('Loading') }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="flex min-h-svh flex-col items-center justify-center gap-stack-md bg-canvas px-gutter text-fg">
      <div className="flex flex-col items-center gap-stack-sm">
        <img src="/worldstore-mark.svg" alt="" className="size-16" />
        <span className="type-heading-4">WorldStore</span>
      </div>
      <LoaderIcon className="size-6 animate-spin text-fg-muted" />
    </div>
  );
}
