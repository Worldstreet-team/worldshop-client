import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { DirectoryFilters } from '@/shared/hooks/useDirectoryFilters';
import { useLocations, useStatesOf } from '@/shared/hooks/useLocations';
import { getStateDisplayName } from '@/shared/utils/locations';

/** The one filter a directory has: where. It decides whether a buyer can reach the place at all. */
export function LocationFilters({ filters, noun }: { filters: DirectoryFilters; noun: string }) {
  const { country, state, countryName, tokens, setCountry, setState } = filters;
  const { countries } = useLocations();
  const { states, loading } = useStatesOf(country);

  return (
    <div className="flex flex-col gap-stack-sm">
      <div className="flex flex-wrap gap-stack-sm">
        <Select value={country || 'all'} onValueChange={(v) => setCountry(v === 'all' ? '' : v)}>
          <SelectTrigger aria-label={`Filter ${noun} by country`} className="min-w-48 max-sm:w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All countries</SelectItem>
            {countries.map((c) => <SelectItem key={c.code} value={c.code}>{c.flag} {c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        {country && states.length > 0 && (
          <Select value={state || 'all'} onValueChange={(v) => setState(v === 'all' ? '' : v)}>
            <SelectTrigger aria-label={`Filter ${noun} by state or region`} className="min-w-48 max-sm:w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All of {countryName}</SelectItem>
              {states.map((s) => <SelectItem key={s} value={s}>{getStateDisplayName(s)}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        {/* A few territories have no subdivisions in the dataset: type one. */}
        {country && !loading && states.length === 0 && (
          <Input aria-label={`Filter ${noun} by region or province`} placeholder="Region or province" maxLength={60} value={state} onChange={(e) => setState(e.target.value)} className="max-w-64" />
        )}
      </div>
      {tokens.length > 0 && (
        <div className="flex flex-wrap gap-stack-xs">
          {tokens.map((t) => <Chip key={t.key} onRemove={t.clear} removeLabel={`Remove filter ${t.label}`}>{t.label}</Chip>)}
        </div>
      )}
    </div>
  );
}
