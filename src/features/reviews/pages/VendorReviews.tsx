import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeftIcon, StarIcon } from '@worldstreet/icons';
import { Skeleton } from '@/components/app/skeleton';
import { Stat, Stats } from '@/components/app/stat';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Rating } from '@/components/ui/rating';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { listingPath } from '@ws/lib/data/repo';
import {
  marketplaceReviewService,
  type MarketplaceReview,
  type ReviewSummary,
} from '@/features/reviews/api';
import ReportButton from '@/features/reports/components/ReportButton';
import { useUIStore } from '@/shared/store/uiStore';
import { toApiError } from '@/shared/lib/api';

/**
 * The vendor's view of reviews on their store.
 *
 * Its real job is the right of reply. A vendor here has no refund, no
 * resolution and no way to make anything right — a public response is their
 * only answer to an unfair review, so replying is the primary action rather
 * than a buried one.
 *
 * Unanswered reviews come first by default, because that is the work.
 */

const errMessage = (err: unknown, fallback: string) => {
  const e = toApiError(err, fallback);
  const fieldError = e.errors && Object.values(e.errors)[0];
  return fieldError || e.message;
};

const initialsOf = (name: string) =>
  name.split(/\s+/).map((w) => w.charAt(0)).join('').slice(0, 2).toUpperCase();

// Assembled by hand: en-GB and en-NG abbreviate September as "Sept".
const MONTH = new Intl.DateTimeFormat('en-US', { month: 'short' });
const formatDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTH.format(d)} ${d.getFullYear()}`;
};

export default function VendorReviews() {
  const [reviews, setReviews] = useState<MarketplaceReview[]>([]);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  // The dashboard links here with ?unreplied=1 when it reports a backlog, so
  // arriving from that alert lands on the filtered view rather than page one of
  // everything.
  const [searchParams] = useSearchParams();
  const [unrepliedOnly, setUnrepliedOnly] = useState(searchParams.get('unreplied') === '1');
  const [loading, setLoading] = useState(true);

  // Which review is being replied to, and the draft for it.
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const addToast = useUIStore((s) => s.addToast);
  usePageTitle('Reviews · Seller Hub');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await marketplaceReviewService.mineAsVendor({ page, limit: 10, unrepliedOnly });
      setReviews(res.data);
      setSummary(res.meta);
      setTotal(res.pagination.total);
      setTotalPages(res.pagination.totalPages);
    } catch (err: unknown) {
      addToast({ type: 'error', message: errMessage(err, 'Could not load your reviews') });
    } finally {
      setLoading(false);
    }
  }, [page, unrepliedOnly, addToast]);

  useEffect(() => {
    load();
  }, [load]);

  const startReply = (review: MarketplaceReview) => {
    setReplyingTo(review.id);
    setDraft(review.vendorReply ?? '');
  };

  const submitReply = async (reviewId: string) => {
    const reply = draft.trim();
    if (reply.length < 2) return;

    setSaving(true);
    try {
      const res = await marketplaceReviewService.reply(reviewId, reply);
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? res.data : r)));
      setReplyingTo(null);
      setDraft('');
      addToast({ type: 'success', message: 'Your reply is now public' });
    } catch (err: unknown) {
      addToast({ type: 'error', message: errMessage(err, 'Could not post your reply') });
    } finally {
      setSaving(false);
    }
  };

  const removeReply = async (reviewId: string) => {
    if (!window.confirm('Remove your reply? The review itself stays.')) return;
    try {
      const res = await marketplaceReviewService.removeReply(reviewId);
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? res.data : r)));
      addToast({ type: 'success', message: 'Reply removed' });
    } catch (err: unknown) {
      addToast({ type: 'error', message: errMessage(err, 'Could not remove your reply') });
    }
  };

  const unrepliedCount = reviews.filter((r) => !r.vendorReply).length;

  return (
    <div className="flex max-w-3xl flex-col gap-stack-lg">
      <header>
        <h1 className="type-heading-1">Reviews</h1>
        <p className="type-body-sm text-fg-muted">
          Buyers can only review you after messaging you, and reviews show as verified once you have replied to that message.
        </p>
      </header>

      {summary && total > 0 && (
        <section aria-label="Review summary">
          <Stats>
            <Stat label="Average rating" value={summary.averageRating.toFixed(1)} note="Out of 5" />
            <Stat label="Total reviews" value={summary.reviewCount} />
            <Stat label="5-star" value={summary.distribution['5'] ?? 0} />
            <Stat label="1-star" value={summary.distribution['1'] ?? 0} />
          </Stats>
        </section>
      )}

      {/* Stays up when the filter is empty, or there would be no way back to All. */}
      {(total > 0 || unrepliedOnly) && (
        <ToggleGroup
          type="single"
          aria-label="Which reviews"
          className="self-start"
          value={unrepliedOnly ? 'unreplied' : 'all'}
          onValueChange={(v) => {
            if (!v) return;
            setUnrepliedOnly(v === 'unreplied');
            setPage(1);
          }}
        >
          <ToggleGroupItem value="all">All</ToggleGroupItem>
          <ToggleGroupItem value="unreplied">
            Needs a reply
            {!unrepliedOnly && unrepliedCount > 0 && <span className="tabular-nums text-fg-muted">{unrepliedCount}</span>}
          </ToggleGroupItem>
        </ToggleGroup>
      )}

      {loading ? (
        <div role="status" aria-label="Loading reviews" className="flex flex-col gap-stack-md">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<StarIcon />}
          title={unrepliedOnly ? 'Nothing waiting' : 'No reviews yet'}
          action={!unrepliedOnly && <Button asChild><Link to="/inbox?as=seller">Go to messages</Link></Button>}
        >
          {unrepliedOnly
            ? 'You have replied to every review.'
            : 'They come from buyers who have messaged you, so answering your messages is what leads to reviews.'}
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-section">
          {reviews.map((r) => (
            <li key={r.id}>
              <article className="flex flex-col gap-stack-sm">
                <header className="flex gap-stack-sm">
                  <Avatar aria-hidden><AvatarFallback>{initialsOf(r.userName)}</AvatarFallback></Avatar>
                  <div className="flex min-w-0 flex-col gap-stack-xs">
                    <p className="flex flex-wrap items-center gap-stack-xs type-label">
                      {r.userName}
                      {r.isVerified && <Badge variant="success">Contacted you</Badge>}
                      {r.status === 'FLAGGED' && <Badge variant="warning">Reported, under review</Badge>}
                    </p>
                    <div className="flex flex-wrap items-center gap-stack-xs type-caption text-fg-muted">
                      <Rating rating={r.rating} size="sm" />
                      <time dateTime={r.createdAt.slice(0, 10)}>{formatDate(r.createdAt)}</time>
                      {r.product && (
                        <span>· on <Link to={listingPath(r.product)} className="underline">{r.product.name}</Link></span>
                      )}
                    </div>
                  </div>
                </header>

                {r.title && <h2 className="type-label">{r.title}</h2>}
                <p className="type-body-sm break-words whitespace-pre-wrap">{r.comment}</p>

                {/* ── The reply ── */}
                {replyingTo === r.id ? (
                  <div className="flex flex-col gap-stack-sm">
                    <Textarea
                      rows={3}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      maxLength={1000}
                      autoFocus
                      aria-label={`Reply to ${r.userName}`}
                      placeholder="Answer publicly. Buyers read this alongside the review, so a calm, factual reply reads better than a defensive one."
                    />
                    <div className="flex gap-stack-sm">
                      <Button type="button" size="sm" disabled={saving || draft.trim().length < 2} onClick={() => submitReply(r.id)}>
                        {saving ? 'Posting…' : r.vendorReply ? 'Update reply' : 'Post reply'}
                      </Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => { setReplyingTo(null); setDraft(''); }}>Cancel</Button>
                    </div>
                  </div>
                ) : r.vendorReply ? (
                  <div className="flex flex-col gap-stack-xs rounded-panel bg-surface-hover p-card-sm">
                    <p className="type-caption text-fg-muted">
                      Your reply{r.vendorRepliedAt && ` · ${formatDate(r.vendorRepliedAt)}`}
                    </p>
                    <p className="type-body-sm break-words whitespace-pre-wrap">{r.vendorReply}</p>
                    <div className="flex flex-wrap gap-stack-sm">
                      <Button type="button" variant="secondary" size="sm" onClick={() => startReply(r)}>Edit reply</Button>
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeReply(r.id)}>Remove reply</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-stack-md">
                    <Button type="button" size="sm" onClick={() => startReply(r)}>Reply publicly</Button>
                    {/* The seller is usually the one who spots a fake review, so
                        this is deliberately available to them here. */}
                    <ReportButton targetType="REVIEW" targetId={r.id} targetName={`Review by ${r.userName}`} label="Report this review" />
                  </div>
                )}
              </article>
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav aria-label="Review pages" className="flex items-center justify-center gap-stack-md">
          <Button type="button" variant="secondary" size="icon-sm" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            <ChevronLeftIcon aria-hidden />
          </Button>
          <span className="type-body-sm text-fg-muted tabular-nums">
            Page {page} of {totalPages} · {total} review{total === 1 ? '' : 's'}
          </span>
          <Button type="button" variant="secondary" size="icon-sm" aria-label="Next page" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            <ChevronLeftIcon aria-hidden className="rotate-180" />
          </Button>
        </nav>
      )}
    </div>
  );
}
