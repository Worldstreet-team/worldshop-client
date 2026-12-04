import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Editor } from '../model';

type Attr = Editor['productAttrs'][number];
type Props = { id: string; attr: Attr; value: string; onChange: (value: string) => void; invalid?: boolean };

/** The control a category's attribute asks for: its list of options, or free text. */
export function AttributeInput({ id, attr, value, onChange, invalid }: Props) {
  if (attr.type === 'SELECT' && attr.options.length) {
    return (
      // Radix reports "" while it syncs a value set from outside; that is not a choice.
      <Select value={value} onValueChange={(v) => v && onChange(v === '__none' ? '' : v)}>
        <SelectTrigger id={id} aria-invalid={invalid} className="w-full"><SelectValue placeholder="Choose" /></SelectTrigger>
        <SelectContent>
          {!attr.isRequired && <SelectItem value="__none">Not set</SelectItem>}
          {attr.options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>
    );
  }
  return <Input id={id} aria-invalid={invalid} inputMode={attr.type === 'NUMBER' ? 'decimal' : undefined} value={value} onChange={(e) => onChange(e.target.value.slice(0, 80))} autoComplete="off" />;
}
