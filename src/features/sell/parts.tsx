import { useId, type ReactNode } from 'react';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';

/** A titled group of controls, with the problem that belongs to the group as a whole. */
export function Group({ title, hint, error, children }: { title: string; hint?: ReactNode; error?: string; children: ReactNode }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-stack-sm">
      <legend className="mb-stack-xs type-heading-4">{title}</legend>
      {hint && <p className="type-body-sm text-fg-muted">{hint}</p>}
      {children}
      {error && <p role="alert" className="type-caption text-error-text">{error}</p>}
    </fieldset>
  );
}

type Choice = { value: string; label: string; help: string };

/** One of a few options, each saying what it means. */
export function Choices({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: Choice[] }) {
  const id = useId();
  return (
    <RadioGroup aria-label={label} value={value} onValueChange={onChange}>
      {options.map((o) => (
        <div key={o.value} className="flex items-start gap-stack-sm">
          <RadioGroupItem id={`${id}-${o.value}`} value={o.value} />
          <Label htmlFor={`${id}-${o.value}`} className="flex flex-col items-start gap-0">
            <span className="type-label">{o.label}</span>
            <span className="type-caption text-fg-muted">{o.help}</span>
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
}

export function Toggle({ label, help, checked, onChange }: { label: string; help: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-stack-md">
      <Label htmlFor={id} className="flex flex-col items-start gap-0">
        <span className="type-label">{label}</span>
        <span className="type-caption text-fg-muted">{help}</span>
      </Label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
