import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLocations, useStatesOf } from '@/shared/hooks/useLocations';
import { getStateDisplayName } from '@/shared/utils/locations';
import { Skeleton } from './skeleton';

type Props = { id: string; value: string; onChange: (value: string) => void; invalid?: boolean };

export function CountryField({ id, value, onChange, invalid }: Props) {
  const { countries } = useLocations();
  return (
    <Select value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger id={id} aria-invalid={invalid} className="w-full">
        <SelectValue placeholder="Select your country" />
      </SelectTrigger>
      <SelectContent>
        {countries.map((c) => <SelectItem key={c.code} value={c.code}>{c.flag} {c.name}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

export function StateField({ id, country, value, onChange, invalid }: Props & { country: string }) {
  const { states, loading } = useStatesOf(country);
  if (country && !loading && !states.length) {
    return <Input id={id} aria-invalid={invalid} maxLength={60} placeholder="Region or province" value={value} onChange={(e) => onChange(e.target.value)} />;
  }
  if (loading) return <div role="status" aria-label="Loading states"><Skeleton className="h-control-md w-full" /></div>;
  return (
    <Select value={value} onValueChange={(v) => v && onChange(v)} disabled={!country}>
      <SelectTrigger id={id} aria-invalid={invalid} className="w-full">
        <SelectValue placeholder={country ? 'Select a state' : 'Choose a country first'} />
      </SelectTrigger>
      <SelectContent>
        {states.map((s) => <SelectItem key={s} value={s}>{getStateDisplayName(s)}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
