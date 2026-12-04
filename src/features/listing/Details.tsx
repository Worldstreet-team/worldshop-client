import { useEffect, useRef, useState } from 'react';
import { Copy, Flag, InfoCircle, Location, Shield, Verify } from 'reicon-react';
import { Link } from 'react-router-dom';
import { Dialog } from '@/components/app/dialog';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { LocationDialog } from '@/features/home/LocationRow';
import { rules } from '@ws/config/marketplace-rules';
import { setLocation } from '@ws/features/location/actions';
import type { Anchor } from '@ws/lib/areas';
import { CONDITION_LABELS } from '@ws/lib/condition';
import { ESCROW, escrowLine } from '@ws/lib/copy/escrow';
import { CONDITION_DEFINITIONS, DELIVERY_METHOD_LABELS, PAYMENT_METHODS, returnsCopy, safetyTips } from '@ws/lib/copy/listing';
import type { Condition, DeliveryOption, ListingRevision, ListingWithSeller } from '@ws/lib/data/types';
import { arrivalRange, formatDateRange } from '@ws/lib/delivery';
import { timeAgo } from '@ws/lib/format';
import { formatCurrency } from '@ws/lib/money';

type Props = { listing: ListingWithSeller; anchor: Anchor; total?: string; now: number; returnTo: string };

const reaches = (o: DeliveryOption, sameCity: boolean) => o.coverage === 'nationwide' || sameCity;
const capitalise = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

function Summary({ title, summary }: { title: string; summary: string }) {
  return (
    <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-stack-md">
      <span>{title}</span>
      <span className="type-body-sm font-normal text-fg-muted">{summary}</span>
    </span>
  );
}

/** Delivery, returns and payments. Delivery starts open: buyers check it first. */
export function Terms({ listing, anchor, total, now, returnTo }: Props) {
  const [changing, setChanging] = useState(false);
  const sameCity = anchor.city === listing.location.city;
  const options = [...listing.delivery].sort((a, b) => Number(reaches(b, sameCity)) - Number(reaches(a, sameCity)) || a.fee_minor - b.fee_minor);
  const door = options.filter((o) => reaches(o, sameCity) && o.method !== 'meet_up');
  const arranged = options.length === 0;
  const goods = listing.category.kind === 'goods';
  const returns = goods ? returnsCopy(listing.return_days) : null;

  return (
    <>
      <Accordion type="multiple" defaultValue={['delivery']}>
        <AccordionItem value="delivery">
          <AccordionTrigger>
            <Summary title="Delivery" summary={arranged ? 'Arranged with the seller' : door.length === 0 ? 'Pickup only' : `Arrives ${formatDateRange(arrivalRange(door[0], now))}`} />
          </AccordionTrigger>
          <AccordionContent className="flex flex-col gap-stack-sm">
            <p className="flex items-center gap-icon-gap text-fg">
              <Location aria-hidden className="size-icon-sm shrink-0" />
              <span>To <strong>{anchor.label}</strong></span>
              <Button type="button" variant="link" size="sm" aria-haspopup="dialog" onClick={() => setChanging(true)}>
                Change<span className="sr-only"> delivery location</span>
              </Button>
            </p>
            {arranged && <p>This seller hasn&apos;t listed delivery options. Agree delivery, or a meet-up somewhere public, when you message them.</p>}
            <ul className="flex flex-col gap-stack-sm">
              {options.map((o) => {
                const ok = reaches(o, sameCity);
                return (
                  <li key={o.method} className="flex flex-col">
                    <span className="flex justify-between gap-stack-md text-fg">
                      <span>{DELIVERY_METHOD_LABELS[o.method]}</span>
                      <span className="tabular-nums">{!ok ? 'Not available' : o.fee_minor === 0 ? 'Free' : formatCurrency(o.fee_minor)}</span>
                    </span>
                    <span>
                      {!ok ? `Only within ${listing.location.city}`
                        : o.method === 'meet_up' ? 'Agree a time and a public place with the seller'
                          : `${o.method === 'pickup_station' ? 'Ready to collect' : 'Arrives'} ${formatDateRange(arrivalRange(o, now))}`}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p>{!arranged && <>Sent within {rules.orders.handlingDays} business days of payment. </>}Item is in {listing.location.area}, {listing.location.city}.</p>
            {total && <p className="type-label text-fg tabular-nums">{total}</p>}
          </AccordionContent>
        </AccordionItem>
        {returns && (
          <AccordionItem value="returns">
            <AccordionTrigger><Summary title="Returns" summary={returns.title} /></AccordionTrigger>
            <AccordionContent>
              <ul className="flex list-disc flex-col gap-1 pl-5">
                {returns.lines.map((line) => <li key={line}>{line}</li>)}
              </ul>
            </AccordionContent>
          </AccordionItem>
        )}
        {goods && (
          <AccordionItem value="payments">
            <AccordionTrigger><Summary title="Payments" summary={PAYMENT_METHODS.map((m) => m.label).join(', ')} /></AccordionTrigger>
            <AccordionContent>
              <ul className="flex flex-col gap-stack-xs">
                {PAYMENT_METHODS.map((m) => (
                  <li key={m.id}><strong className="text-fg">{m.label}</strong> {m.detail}</li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
      {changing && <LocationDialog anchor={anchor} returnTo={returnTo} action={setLocation} onClose={() => setChanging(false)} />}
    </>
  );
}

export function Protection({ listing, onReport }: { listing: ListingWithSeller; onReport: () => void }) {
  const goods = listing.category.kind === 'goods';
  const rows = [
    { icon: <Shield />, text: <>{escrowLine(listing.category)}{goods && <> {ESCROW.afterRelease}</>}</> },
    ...(listing.seller.verified ? [{ icon: <Verify />, text: <>{listing.seller.shop_name} has verified their ID with WorldStore.</> }] : []),
    { icon: <InfoCircle />, text: <>{ESCROW.offPlatform}</> },
  ];
  return (
    <section aria-labelledby="protect-title" className="flex flex-col gap-stack-sm">
      <h2 id="protect-title" className="type-section">{ESCROW.protectionTitle}</h2>
      <ul className="flex flex-col gap-stack-sm type-body-sm">
        {rows.map((row, i) => (
          <li key={i} className="flex items-start gap-icon-gap">
            <span aria-hidden className="mt-0.5 shrink-0 text-fg-muted [&_svg]:size-icon-sm">{row.icon}</span>
            <span>{row.text}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-stack-md">
        <Button asChild variant="link" size="sm"><Link to={ESCROW.learnMoreHref}>How escrow works</Link></Button>
        <Button type="button" variant="ghost" size="sm" aria-haspopup="dialog" onClick={onReport}>
          <Flag />
          Report this listing
        </Button>
      </div>
    </section>
  );
}

function Row({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-3 items-baseline gap-stack-sm">
      <dt className="text-fg-muted">{term}</dt>
      <dd className="col-span-2">{children}</dd>
    </div>
  );
}

export function About({ listing, now }: { listing: ListingWithSeller; now: number }) {
  const [allRows, setAllRows] = useState(false);
  const [grades, setGrades] = useState(false);
  const [history, setHistory] = useState(false);
  const condition = listing.category.kind !== 'property' ? listing.condition : undefined;
  const specs = [
    ...(condition
      ? [{
          key: 'Condition',
          value: (
            <span className="inline-flex items-center gap-1">
              {CONDITION_LABELS[condition]}
              <Button type="button" variant="ghost" size="icon-sm" aria-haspopup="dialog" aria-label={`What ${CONDITION_LABELS[condition]} means`} onClick={() => setGrades(true)}>
                <InfoCircle />
              </Button>
            </span>
          ),
        }]
      : []),
    ...listing.attributes.map((a) => ({ key: a.key, value: <>{a.value}</> })),
    { key: 'Category', value: <Link to={`/search?cat=${listing.category.id}`} className="text-brand-text hover:underline">{listing.category.name}</Link> },
  ];
  const shown = allRows ? specs : specs.slice(0, rules.listing.specificsShown);
  const revisions = listing.revisions ?? [];

  return (
    <section aria-labelledby="about-title" className="flex flex-col gap-stack-lg">
      <h2 id="about-title" className="type-section">About this item</h2>

      <dl className="flex flex-col gap-stack-xs type-body-sm">
        {shown.map((s) => <Row key={s.key} term={s.key}>{s.value}</Row>)}
      </dl>
      {specs.length > rules.listing.specificsShown && (
        <Button type="button" variant="link" size="sm" className="self-start" aria-expanded={allRows} onClick={() => setAllRows((v) => !v)}>
          {allRows ? 'Show fewer' : `Show all ${specs.length}`}
        </Button>
      )}

      {listing.seller_notes && (
        <figure className="flex flex-col gap-1">
          <figcaption className="type-label">Seller notes</figcaption>
          <blockquote className="type-body">{listing.seller_notes}</blockquote>
          <p className="type-caption text-fg-muted">From {listing.seller.shop_name}</p>
        </figure>
      )}

      <Description text={listing.description} />

      <dl className="flex flex-col gap-stack-xs type-body-sm">
        <Row term="Item number"><CopyNumber value={listing.id} /></Row>
        {revisions.length > 0 && (
          <Row term="Last updated">
            {capitalise(timeAgo(revisions.at(-1)!.at, now).long)}{' '}
            <Button type="button" variant="link" size="sm" aria-haspopup="dialog" onClick={() => setHistory(true)}>View history ({revisions.length})</Button>
          </Row>
        )}
        <Row term="Listed"><time dateTime={listing.created_at}>{capitalise(timeAgo(listing.created_at, now).long)}</time></Row>
      </dl>

      {grades && condition && (
        <Dialog title={`Condition: ${CONDITION_LABELS[condition]}`} onClose={() => setGrades(false)}>
          <p className="type-body">{CONDITION_DEFINITIONS[condition]}</p>
          <dl className="flex flex-col gap-stack-sm type-body-sm">
            {(Object.keys(CONDITION_LABELS) as Condition[]).map((c) => (
              <div key={c}>
                <dt className="type-label">{CONDITION_LABELS[c]}</dt>
                <dd className="text-fg-muted">{CONDITION_DEFINITIONS[c]}</dd>
              </div>
            ))}
          </dl>
        </Dialog>
      )}
      {history && <Revisions revisions={revisions} listedAt={listing.created_at} onClose={() => setHistory(false)} />}
    </section>
  );
}

/** The seller's text as plain paragraphs, clamped with "Read more" when it's long. */
function Description({ text }: { text: string }) {
  const body = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  useEffect(() => {
    const el = body.current;
    if (el && !open) setLong(el.scrollHeight > el.clientHeight + 1);
  }, [open, text]);

  return (
    <div className="flex flex-col gap-stack-xs">
      <h3 className="type-label">Item description from the seller</h3>
      <div ref={body} id="listing-description" className={open ? 'type-body whitespace-pre-line' : 'type-body line-clamp-12 whitespace-pre-line'}>
        {paragraphs.join('\n\n')}
      </div>
      {long && (
        <Button type="button" variant="link" size="sm" className="self-start" aria-expanded={open} aria-controls="listing-description" onClick={() => setOpen((v) => !v)}>
          {open ? 'Show less' : 'Read more'}
        </Button>
      )}
    </div>
  );
}

/** What buyers quote to support. */
function CopyNumber({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <span className="inline-flex items-center gap-1">
      <span className="tabular-nums">{value}</span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Copy item number"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
          } catch {
            // No clipboard permission: the number is on screen to copy by hand.
          }
        }}
      >
        <Copy />
      </Button>
      <span role="status" className="type-caption text-fg-muted">{copied ? 'Copied' : ''}</span>
    </span>
  );
}

const when = new Intl.DateTimeFormat('en-NG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: rules.time.zone });

function describe(r: ListingRevision) {
  switch (r.change) {
    case 'price':
      return `Price ${r.to_minor < r.from_minor ? 'lowered' : 'raised'} from ${formatCurrency(r.from_minor)} to ${formatCurrency(r.to_minor)}`;
    case 'description':
      return 'Description edited';
    case 'photos':
      return 'Photos changed';
    case 'quantity':
      return 'Quantity changed';
  }
}

/** Edits to a live listing are public, which cuts down bait-and-switch disputes. Newest first. */
function Revisions({ revisions, listedAt, onClose }: { revisions: readonly ListingRevision[]; listedAt: string; onClose: () => void }) {
  const rows = [...revisions].reverse().map((r) => ({ at: r.at, text: describe(r) }));
  return (
    <Dialog title="Revision history" onClose={onClose}>
      <p className="type-body-sm text-fg-muted">Changes the seller made after listing. Every edit to a live listing is shown here.</p>
      <ol className="flex flex-col gap-stack-sm type-body-sm">
        {[...rows, { at: listedAt, text: 'Listed' }].map((r) => (
          <li key={r.at + r.text} className="flex flex-col">
            <time dateTime={r.at} className="type-caption text-fg-muted">{when.format(new Date(r.at))}</time>
            <span>{r.text}</span>
          </li>
        ))}
      </ol>
    </Dialog>
  );
}

export function SafetyTips({ listing }: { listing: ListingWithSeller }) {
  return (
    <section id="safety" aria-labelledby="safety-title" className="flex flex-col items-start gap-stack-sm">
      <h2 id="safety-title" className="type-section">Stay safe</h2>
      <ol className="flex list-decimal flex-col gap-1 pl-5 type-body-sm">
        {safetyTips(listing.category.kind).map((tip) => <li key={tip}>{tip}</li>)}
      </ol>
      <Button asChild variant="link" size="sm"><Link to="/help/safety">More safety tips</Link></Button>
    </section>
  );
}
