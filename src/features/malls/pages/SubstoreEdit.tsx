import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeftIcon, CopyIcon } from '@worldstreet/icons';
import { Alert } from '@/components/app/alert';
import { Skeleton } from '@/components/app/skeleton';
import { Button } from '@/components/ui/button';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { mallService, type Substore } from '@/features/malls/api';
import StoreProfileForm from '@/features/malls/components/StoreProfileForm';
import { useUIStore } from '@/shared/store/uiStore';
import { toApiError } from '@/shared/lib/api';

/**
 * Substore profile settings. PATCH /malls/me/substores/:id has always
 * existed; nothing called it, so a substore was fixed at whatever the
 * lightweight create form captured (name, state, city, description).
 *
 * State is optional here, unlike a mall: a substore with no state of its own
 * inherits its mall's location.
 */
export default function SubstoreEdit() {
  const { substoreId } = useParams<{ substoreId: string }>();
  const addToast = useUIStore((s) => s.addToast);

  const [substore, setSubstore] = useState<Substore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  usePageTitle('Store Settings · Mall');

  useEffect(() => {
    if (!substoreId) return;
    let cancelled = false;

    mallService
      .getSubstore(substoreId)
      .then((res) => {
        if (!cancelled) setSubstore(res.data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(toApiError(err, 'Could not load this store').message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [substoreId]);

  const publicUrl = substore ? `${window.location.origin}/stores/${substore.slug}` : '';

  const copyUrl = () => {
    if (!publicUrl) return;
    navigator.clipboard.writeText(publicUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const backLink = (
    <Button asChild variant="ghost" size="sm" className="self-start">
      <Link to="/mall/stores"><ArrowLeftIcon aria-hidden />Stores</Link>
    </Button>
  );

  if (loading || !substore) {
    return (
      <div className="flex max-w-3xl flex-col gap-stack-lg">
        {backLink}
        <h1 className="type-heading-1">Store Settings</h1>
        {loading ? (
          <div role="status" aria-label="Loading this store"><Skeleton className="h-96" /></div>
        ) : (
          <Alert tone="error">{error ?? 'Could not load this store.'}</Alert>
        )}
      </div>
    );
  }

  return (
    <div className="flex max-w-3xl flex-col gap-section">
      <header className="flex flex-col gap-stack-xs">
        {backLink}
        <h1 className="type-heading-1">{substore.name}</h1>
        <p className="type-body-sm text-fg-muted">
          This store's public profile. Its listings are managed{' '}
          <Link to={`/mall/stores/${substore.id}/products`} className="text-brand-text underline">separately</Link>.
        </p>
      </header>

        <section className="flex flex-col gap-stack-sm">
          <h2 className="type-heading-3">Store link</h2>
          <code className="type-body-sm break-all">{publicUrl}</code>
          <div className="flex flex-wrap items-center gap-stack-sm">
            <Button type="button" variant="secondary" size="sm" onClick={copyUrl}>
              <CopyIcon aria-hidden />
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button asChild variant="ghost" size="sm"><Link to={`/stores/${substore.slug}`}>View public page</Link></Button>
          </div>
        </section>
        <StoreProfileForm
          key={substore.id}
          noun="Store"
          publicPathPrefix="/stores"
          initial={substore}
          requireState={false}
          uploadImage={(file) => mallService.uploadBranding(file).then((res) => res.data[0])}
          onSave={async (payload) => {
            const res = await mallService.updateSubstore(substore.id, payload);
            setSubstore(res.data);
            addToast({ type: 'success', message: 'Store saved' });
          }}
        />
    </div>
  );
}
