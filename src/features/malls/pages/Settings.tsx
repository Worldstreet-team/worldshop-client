import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CopyIcon } from '@worldstreet/icons';
import { Alert } from '@/components/app/alert';
import { Skeleton } from '@/components/app/skeleton';
import { Button } from '@/components/ui/button';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { mallService, type MyMall } from '@/features/malls/api';
import StoreProfileForm from '@/features/malls/components/StoreProfileForm';
import { useUIStore } from '@/shared/store/uiStore';
import { toApiError } from '@/shared/lib/api';

/**
 * Mall profile settings. The server has always accepted PATCH /malls/me;
 * until now nothing in the UI called it, so a mall's name, branding, contact
 * details and location were fixed at creation.
 *
 * The subscription is not here — it lives on the dashboard, same split as the
 * personal store.
 */
export default function MallSettings() {
  const addToast = useUIStore((s) => s.addToast);

  const [mall, setMall] = useState<MyMall | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  usePageTitle('Mall Settings');

  useEffect(() => {
    let cancelled = false;

    mallService
      .getMyMall()
      .then((res) => {
        if (!cancelled) setMall(res.data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(toApiError(err, 'Could not load your mall').message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const publicUrl = mall ? `${window.location.origin}/malls/${mall.slug}` : '';

  const copyUrl = () => {
    if (!publicUrl) return;
    navigator.clipboard.writeText(publicUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (loading) {
    return (
      <div className="flex max-w-3xl flex-col gap-stack-lg">
        <h1 className="type-heading-1">Mall Settings</h1>
        <div role="status" aria-label="Loading your mall"><Skeleton className="h-96" /></div>
      </div>
    );
  }

  if (!mall) {
    return (
      <div className="flex max-w-3xl flex-col gap-stack-lg">
        <h1 className="type-heading-1">Mall Settings</h1>
        <Alert tone="error">{error ?? 'Could not load your mall.'}</Alert>
      </div>
    );
  }

  return (
    <div className="flex max-w-3xl flex-col gap-section">
      <header>
        <h1 className="type-heading-1">Mall Settings</h1>
        <p className="type-body-sm text-fg-muted">
          Everything here is what buyers see on your mall page. Your subscription is managed from the{' '}
          <Link to="/mall" className="text-brand-text underline">dashboard</Link>.
        </p>
      </header>

        <section className="flex flex-col gap-stack-sm">
          <h2 className="type-heading-3">Mall link</h2>
          <code className="type-body-sm break-all">{publicUrl}</code>
          <div className="flex flex-wrap items-center gap-stack-sm">
            <Button type="button" variant="secondary" size="sm" onClick={copyUrl}>
              <CopyIcon aria-hidden />
              {copied ? 'Copied' : 'Copy'}
            </Button>
            {mall.isPubliclyVisible ? (
              <Button asChild variant="ghost" size="sm"><Link to={`/malls/${mall.slug}`}>View public page</Link></Button>
            ) : (
              <span className="type-caption text-warning-text">Not visible to buyers yet — activate from the dashboard.</span>
            )}
          </div>
        </section>
        <StoreProfileForm
          noun="Mall"
          publicPathPrefix="/malls"
          initial={mall}
          uploadImage={(file) => mallService.uploadBranding(file).then((res) => res.data[0])}
          onSave={async (payload) => {
            const res = await mallService.updateMall(payload);
            setMall(res.data);
            addToast({ type: 'success', message: 'Mall profile saved' });
          }}
        />
    </div>
  );
}
