import { useId } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

/** Shown when a message looks like it moves the deal off WorldStore; sending needs a tick. */
export function SafetyWarning({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <div role="status" className="flex flex-col gap-stack-xs rounded-control bg-warning-bg-subtle p-card-sm type-body-sm text-warning-text">
      <p>This message may move your conversation or payment outside WorldStore.</p>
      <div className="flex items-center gap-stack-xs">
        <Checkbox id={id} checked={checked} onCheckedChange={(v) => onChange(v === true)} />
        <Label htmlFor={id}>I understand; send this message anyway</Label>
      </div>
    </div>
  );
}
