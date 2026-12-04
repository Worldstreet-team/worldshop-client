import { Input } from '@/components/ui/input';
import { Field } from '@/components/app/field';
import { CountryField, StateField } from '@/components/app/place-selects';
import type { Editor, Errors } from '../model';

export function LocationStep({ ed, errors }: { ed: Editor; errors: Errors }) {
  return (
    <div className="flex flex-col gap-stack-lg">
      <p className="text-fg-secondary">Where buyers collect the item or meet you. Nothing ships through WorldStore, so this is what a buyer near you searches by. Only the city and state are shown.</p>
      <div className="grid gap-stack-md sm:grid-cols-2">
        <Field label="Country" htmlFor="country" error={errors.country}>
          <CountryField id="country" invalid={!!errors.country} value={ed.country} onChange={(v) => { ed.setCountry(v); ed.setState(''); }} />
        </Field>
        <Field label="State or region" htmlFor="state" error={errors.state}>
          <StateField id="state" invalid={!!errors.state} country={ed.country} value={ed.state} onChange={ed.setState} />
        </Field>
        <Field label="City or area (optional)" htmlFor="city" error={errors.city}>
          <Input id="city" value={ed.city} maxLength={60} onChange={(e) => ed.setCity(e.target.value)} placeholder="e.g. Ikeja" autoComplete="address-level2" />
        </Field>
      </div>
    </div>
  );
}
