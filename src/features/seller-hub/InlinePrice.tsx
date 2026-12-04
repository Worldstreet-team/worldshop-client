import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/** The price is a button; Enter or leaving the box saves, Escape cancels. Whole naira. */
export function InlinePrice({ label, value, onSave }: { label: string; value: number; onSave: (value: number) => void }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');
  const shown = `₦${value.toLocaleString('en-NG')}`;

  if (!editing) {
    return (
      <Button type="button" variant="ghost" size="sm" className="-ml-control-x-sm tabular-nums" aria-label={`${label}: ${shown}. Edit`} onClick={() => { setText(String(value)); setEditing(true); }}>
        {shown}
      </Button>
    );
  }
  const save = () => {
    setEditing(false);
    const digits = text.replace(/[^\d]/g, '');
    if (digits && Number(digits) > 0 && Number(digits) !== value) onSave(Number(digits));
  };
  return (
    <Input
      className="w-32"
      aria-label={label}
      inputMode="numeric"
      autoFocus
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); save(); }
        if (e.key === 'Escape') setEditing(false);
      }}
    />
  );
}
