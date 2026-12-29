import { Fragment, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, CheckIcon, CheckCheckIcon, SendIcon } from '@worldstreet/icons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Textarea } from '@/components/ui/textarea';
import { Alert } from '@/components/app/alert';
import { Skeleton } from '@/components/app/skeleton';
import { cn } from '@/lib/utils';
import { useKeyboardFrame } from '@/shared/hooks/useKeyboardFrame';
import { rules } from '@ws/config/marketplace-rules';
import type { DealListing } from '@ws/features/negotiation/data';
import { unsafeMessage, type Message, type Role } from '@ws/features/negotiation/model';
import { useDraft } from '@ws/features/negotiation/store';
import { listingHref } from '@ws/features/negotiation/live';
import { formatCurrency, kobo } from '@ws/lib/money';
import { SafetyWarning } from './SafetyWarning';
import { clock, dayKey, dayLabel } from './time';

const QUICK = ['Is this still available?', 'Can you deliver to my area?', 'Could you share more photos?'];

type Props = {
  listing: DealListing;
  messages: Message[];
  role: Role;
  who: { name: string; logo?: string; status?: string };
  backHref: string;
  loading: boolean;
  closed: boolean;
  sending: boolean;
  error: string;
  onSend: (body: string, done: () => void) => void;
  details: ReactNode;
};

const hasEarlierPage = () => ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0;

export function Thread({ listing, messages, role, who, backHref, loading, closed, sending, error, onSend, details }: Props) {
  const navigate = useNavigate();
  const [draft, setDraft] = useDraft(`${role}:${listing.id}`);
  const [acknowledge, setAcknowledge] = useState(false);
  const [now] = useState(Date.now);
  const risky = unsafeMessage(draft);
  const log = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLElement>(null);
  const keyboard = useKeyboardFrame(thread);

  const pinned = useRef(true);
  useEffect(() => {
    const el = log.current;
    if (!el) return;
    const ro = new ResizeObserver(() => { if (pinned.current) el.scrollTop = el.scrollHeight; });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    pinned.current = true;
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages.length]);
  useLayoutEffect(() => {
    const settle = () => {
      const el = log.current;
      if (!el) return;
      const end = el.scrollHeight - el.clientHeight;
      if (pinned.current || el.scrollTop > end) el.scrollTop = end;
    };
    settle();
    const timers = [100, 300, 600].map((ms) => window.setTimeout(settle, ms));
    return () => timers.forEach(window.clearTimeout);
  }, [keyboard?.height]);

  const goBack = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !hasEarlierPage()) return;
    e.preventDefault();
    navigate(-1);
  };

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const body = draft.trim();
    if (!body || sending || (risky && !acknowledge)) return;
    onSend(body, () => { setDraft(''); setAcknowledge(false); });
  };

  return (
    <section
      ref={thread}
      aria-label={`Conversation with ${who.name}`}
      style={keyboard ? { top: keyboard.top, height: keyboard.height } : undefined}
      className={cn('flex min-h-0 min-w-0 flex-col gap-stack-sm', keyboard && 'fixed inset-x-0 z-overlay bg-canvas px-gutter pt-stack-xs pb-stack-sm')}
    >
      <header className={cn('flex shrink-0 items-center gap-stack-sm', keyboard && 'touch-none')}>
        <Button asChild variant="ghost" size="icon" className="md:hidden">
          <Link to={backHref} aria-label="Back" onClick={goBack}><ArrowLeftIcon /></Link>
        </Button>
        <Avatar>
          {who.logo && <AvatarImage src={who.logo} alt="" />}
          <AvatarFallback>{who.name.slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h2 className="truncate type-label">{who.name}</h2>
          {who.status && <p className="truncate type-caption text-fg-muted">{who.status}</p>}
        </div>
        {details}
      </header>

      <Link data-chat-listing to={listingHref(listing)} className={cn('flex shrink-0 items-center gap-stack-sm rounded-control bg-surface-hover p-stack-xs hover:bg-surface-strong', keyboard && 'touch-none', keyboard?.short && 'hidden')}>
        {listing.photo && <img src={listing.photo.url} alt="" className="size-control-lg shrink-0 rounded-sm object-cover" />}
        <span className="min-w-0">
          <span className="block truncate type-label-sm">{listing.title}</span>
          <span className="block type-caption text-fg-muted">
            {listing.price_minor > 0 ? `${formatCurrency(kobo(listing.price_minor))} asking` : 'Contact for price'} · View listing
          </span>
        </span>
      </Link>

      <div
        ref={log}
        role="log"
        aria-label="Messages"
        aria-relevant="additions"
        onScroll={(e) => { const l = e.currentTarget; pinned.current = l.scrollHeight - l.scrollTop - l.clientHeight < 24; }}
        className="relative flex min-h-0 flex-1 flex-col gap-stack-xs overflow-y-auto overscroll-contain"
      >
        <p className="text-center type-caption text-fg-muted">Keep the chat on WorldStore, so there&apos;s a record. WorldStore doesn&apos;t handle payment: see the item before you pay.</p>
        {loading && <><Skeleton className="h-10 w-2/3" /><Skeleton className="h-10 w-1/2 self-end" /></>}
        {!loading && !messages.length && <p className="py-card text-center type-body-sm text-fg-muted">Ask about the item, agree the details, and keep everything in one place.</p>}
        {messages.map((m, i) => {
          const newDay = i === 0 || dayKey.format(messages[i - 1].at) !== dayKey.format(m.at);
          const own = m.role === role;
          return (
            <Fragment key={m.id}>
              {newDay && <p className="py-stack-xs text-center type-caption text-fg-muted">{dayLabel(m.at, now)}</p>}
              <article className={cn('flex max-w-[85%] flex-col gap-1', own ? 'items-end self-end' : 'items-start self-start')}>
                <span className="sr-only">{own ? 'You' : m.role === 'buyer' ? 'Buyer' : 'Seller'}: </span>
                <p className={cn('rounded-panel px-control-x py-2 type-body-sm break-words whitespace-pre-wrap', own ? 'bg-brand-solid text-brand-on-solid' : 'bg-surface-hover')}>{m.body}</p>
                <span className="flex items-center gap-1 type-caption text-fg-muted">
                  <time dateTime={new Date(m.at).toISOString()}>{clock.format(m.at)}</time>
                  {own && (m.read
                    ? <CheckCheckIcon label="Read" className="size-glyph-xs" />
                    : <CheckIcon label="Sent" className="size-glyph-xs" />)}
                </span>
              </article>
            </Fragment>
          );
        })}
      </div>

      {closed ? (
        <Alert tone="info">This conversation has been closed by WorldStore.</Alert>
      ) : (
        <form onSubmit={submit} className={cn('flex shrink-0 flex-col gap-stack-xs', keyboard && 'touch-none')}>
          {error && <Alert>{error}</Alert>}
          {!loading && !messages.length && (
            <div className="flex gap-stack-xs overflow-x-auto" role="group" aria-label="Suggested questions">
              {QUICK.map((text) => <Chip key={text} type="button" className="shrink-0" onClick={() => setDraft(text)}>{text}</Chip>)}
            </div>
          )}
          {risky && <SafetyWarning checked={acknowledge} onChange={setAcknowledge} />}
          <div className="flex items-end gap-stack-xs">
            <Textarea
              aria-label="Message"
              placeholder="Write a message…"
              rows={1}
              maxLength={rules.messaging.maxChars}
              value={draft}
              className="max-h-32 min-h-control-md resize-none"
              onChange={(e) => { setDraft(e.target.value); setAcknowledge(false); }}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e); }}
            />
            <Button type="submit" size="icon" aria-label="Send message" disabled={sending || !draft.trim() || (risky && !acknowledge)}><SendIcon /></Button>
          </div>
        </form>
      )}
    </section>
  );
}
