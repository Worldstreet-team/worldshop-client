import { Link } from 'react-router-dom';
import { CardIcon, CommentIcon, InfoIcon, PackageIcon, ShieldCheckIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { rules } from '@ws/config/marketplace-rules';
import { ESCROW } from '@ws/lib/copy/escrow';

/** A help topic that is linked to but not written yet. */
export function HelpPlaceholder({ title }: { title: string }) {
  return (
    <EmptyState level="h1" icon={<InfoIcon />} title={title} action={<Button asChild variant="secondary"><Link to="/">Back to shopping</Link></Button>}>
      This help page is being written. Coming in Phase 6 of the build, with orders and escrow.
    </EmptyState>
  );
}

const STEPS = [
  { Icon: CardIcon, title: 'Pay', body: "Review the seller's payment request, including item price, quantity and delivery, then pay through WorldStore." },
  { Icon: ShieldCheckIcon, title: 'We hold it', body: ESCROW.orderHeld },
  { Icon: PackageIcon, title: 'Receive and check it', body: 'Use the delivery PIN only when the item is in your hands. Your order shows the time left to inspect it and report a problem.' },
  { Icon: CommentIcon, title: 'We pay the seller', body: 'Confirm everything is fine, or wait for the inspection window to end. Reporting a problem first freezes the affected payment.' },
];

const WINDOWS = [
  { term: 'During inspection', detail: 'Report damage, missing parts, a wrong item or something not as described.' },
  { term: `Within ${rules.protection.anyIssueDays} days`, detail: 'Report a hidden defect after release; recovery may come from the seller or buyer-protection process.' },
  { term: `Within ${rules.protection.counterfeitSafetyDays} days`, detail: 'Report counterfeit or safety problems with supporting evidence.' },
];

export function EscrowHelp() {
  return (
    <article className="mx-auto flex w-full max-w-2xl flex-col gap-section">
      <header className="flex flex-col gap-stack-xs">
        <p className="type-label-sm text-brand-text">Buyer protection</p>
        <h1 className="type-heading-1">How escrow protects you</h1>
        <p className="text-fg-secondary">{ESCROW.claim}</p>
      </header>

      <ol className="flex flex-col gap-stack-lg">
        {STEPS.map(({ Icon, title, body }, i) => (
          <li key={title} className="flex gap-stack-md">
            <span className="grid size-control-lg shrink-0 place-items-center rounded-pill bg-surface-hover">
              <Icon aria-hidden className="size-icon-sm" />
            </span>
            <div>
              <h2 className="type-heading-4">{i + 1}. {title}</h2>
              <p className="text-fg-secondary">{body}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="flex flex-col gap-stack-sm">
        <h2 className="type-heading-3">What if something goes wrong?</h2>
        <p className="text-fg-secondary">Report the problem from your order before the inspection window ends. The affected payment stays frozen while the seller responds and the case is reviewed.</p>
        <p className="text-fg-secondary">{ESCROW.offPlatform}</p>
      </section>

      <section className="flex flex-col gap-stack-sm">
        <h2 className="type-heading-3">Protection windows</h2>
        <dl className="flex flex-col gap-stack-md">
          {WINDOWS.map((w) => (
            <div key={w.term} className="grid gap-1 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-stack-md">
              <dt className="type-label">{w.term}</dt>
              <dd className="type-body-sm text-fg-secondary">{w.detail}</dd>
            </div>
          ))}
        </dl>
        <p className="type-body-sm text-fg-muted">{ESCROW.payout}</p>
      </section>
    </article>
  );
}
