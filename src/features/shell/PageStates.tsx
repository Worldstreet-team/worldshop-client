import { Skeleton } from '@/components/app/skeleton';
import { Button } from '@/components/ui/button';
import { t } from '@/shared/i18n';

export function ResultsLoading() {
  return (
    <div role="status" aria-label={t('Loading results')} className="flex flex-col gap-stack-lg">
      <Skeleton className="h-5 w-64" />
      <Skeleton className="h-8 w-80 max-w-full" />
      <div className="grid grid-cols-2 gap-stack-grid md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-square h-auto" />)}
      </div>
    </div>
  );
}

export function PageError({ what }: { what: string }) {
  return (
    <div role="alert" className="mx-auto flex w-full max-w-page flex-col items-start gap-stack-sm px-gutter py-section">
      <h1 className="type-heading-2">{t('Couldn’t load {what}', { what })}</h1>
      <p className="type-body text-fg-muted">{t('Check your connection and try again.')}</p>
      <Button type="button" onClick={() => window.location.reload()}>{t('Try again')}</Button>
    </div>
  );
}
