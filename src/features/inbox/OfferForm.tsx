import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert } from '@/components/app/alert';
import { Field } from '@/components/app/field';
import { rules } from '@ws/config/marketplace-rules';
import { formatCurrency, kobo } from '@ws/lib/money';
import { inputMinor, unsafeMessage } from '@ws/features/negotiation/model';
import { SafetyWarning } from './SafetyWarning';

type Props = {
  price: number;
  qty: number;
  busy: boolean;
  error: string;
  onOffer: (amountMinor: number, note: string) => void;
};

export function OfferForm({ price, qty, busy, error, onOffer }: Props) {
  const id = useId();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [acknowledge, setAcknowledge] = useState(false);
  const risky = unsafeMessage(note);
  const naira = (percent: number) => Math.floor((price * percent) / 100 / rules.money.minorPerMajor);

  const footer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (error) footer.current?.scrollIntoView({ block: 'nearest' });
  }, [error]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onOffer(inputMinor(amount), note.trim());
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-stack-sm">
      <h2 className="type-heading-4">Make an offer</h2>
      <p className="type-body-sm text-fg-muted">Asking {formatCurrency(kobo(price))}{qty > 1 ? ` for ${qty}` : ''}.</p>
      <Field label="Your offer (NGN)" htmlFor={`${id}-amount`}>
        <Input
          id={`${id}-amount`}
          type="number"
          inputMode="numeric"
          required
          step="1"
          min={Math.ceil((price * rules.offers.floorPercent) / 100 / rules.money.minorPerMajor)}
          max={price / rules.money.minorPerMajor}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
      </Field>
      <div className="flex flex-wrap gap-stack-xs" role="group" aria-label="Suggested offers">
        {rules.offers.quickPercent.map((percent) => (
          <Chip key={percent} type="button" onClick={() => setAmount(String(naira(percent)))}>
            {formatCurrency(kobo(naira(percent) * rules.money.minorPerMajor))}
          </Chip>
        ))}
      </div>
      <Field label="Note (optional)" htmlFor={`${id}-note`}>
        <Textarea id={`${id}-note`} rows={3} maxLength={rules.messaging.maxChars} value={note} onChange={(e) => { setNote(e.target.value); setAcknowledge(false); }} />
      </Field>
      {risky && <SafetyWarning checked={acknowledge} onChange={setAcknowledge} />}
      <p className="type-caption text-fg-muted">Your offer goes to the seller as a message. They can accept, counter or reply in the conversation, where you also agree delivery.</p>
      <div ref={footer} className="flex scroll-mb-stack-md flex-col gap-stack-sm">
        {error && <Alert>{error}</Alert>}
        <Button type="submit" disabled={busy || (risky && !acknowledge)}>{busy ? 'Sending offer…' : 'Send offer'}</Button>
      </div>
    </form>
  );
}
