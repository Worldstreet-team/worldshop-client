import { useState } from 'react';
import { MapPinIcon } from '@worldstreet/icons';
import { Dialog } from '@/components/app/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { areasByCity, nearestArea, type Anchor } from '@ws/lib/areas';
import { RADII, radiusLabel, radiusParam, type Radius } from '@ws/lib/search/radius';

type Props = {
  anchor: Anchor;
  /** True when the anchor is the IP guess, not the buyer's choice. */
  inferred: boolean;
  radius: Radius;
  /** Where to come back to after choosing. */
  returnTo: string;
  action: (formData: FormData) => void | Promise<void>;
};

/** "Showing items from everywhere · Change", or "near Lekki · within 25 km". Never a blocking prompt. */
export function LocationRow(props: Props) {
  const { anchor, inferred, radius } = props;
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-x-stack-sm gap-y-1">
      <p className="flex items-center gap-icon-gap type-body-sm text-fg-secondary">
        <MapPinIcon aria-hidden className="size-icon-sm shrink-0" />
        {radius === null ? (
          <span>Showing items from everywhere</span>
        ) : (
          <span>
            Showing items near <strong className="font-semibold text-fg">{anchor.label}</strong> · within {radius} km
            {/* IP location is often far off on mobile networks, so say it's a guess. */}
            {inferred && <span className="text-fg-muted"> · Based on your connection. Not right?</span>}
          </span>
        )}
      </p>
      <Button type="button" variant="link" size="sm" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Change<span className="sr-only"> location</span>
      </Button>
      {open && <LocationDialog {...props} onClose={() => setOpen(false)} />}
    </div>
  );
}

type DialogProps = Pick<Props, 'anchor' | 'returnTo' | 'action'> & {
  /** Without one (the listing page) there's no distance to choose, only the area. */
  radius?: Radius;
  onClose: () => void;
};

export function LocationDialog({ anchor, radius, returnTo, action, onClose }: DialogProps) {
  const [area, setArea] = useState<string>(anchor.id);
  const [distance, setDistance] = useState(radius === undefined ? '' : radiusParam(radius));
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState('');
  const [locating, setLocating] = useState(false);

  const submit = async (formData: FormData) => {
    setPending(true);
    try {
      await action(formData);
    } finally {
      onClose();
    }
  };

  // Asked only when tapped; the position is mapped to a named area and never sent.
  const locate = () => {
    setLocating(true);
    setStatus('Finding your area…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nearest = nearestArea({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setArea(nearest.id);
        setStatus(`Set to ${nearest.label}. Apply to use it.`);
        setLocating(false);
      },
      () => {
        setStatus("Couldn't get your location. Choose an area instead.");
        setLocating(false);
      },
      { maximumAge: 600_000, timeout: 10_000 },
    );
  };

  return (
    <Dialog title="Choose your location" onClose={onClose}>
      <form action={submit} className="flex flex-col gap-stack-lg">
        <p className="type-body-sm text-fg-muted">We work out delivery to this area, and show items near it when you pick a distance.</p>
        <input type="hidden" name="return" value={returnTo} />
        <input type="hidden" name="area" value={area} />
        {distance && <input type="hidden" name="radius" value={distance} />}
        <div className="flex flex-col items-start gap-stack-xs">
          <Label htmlFor="ship-to-area">Area</Label>
          <Select value={area} onValueChange={setArea}>
            <SelectTrigger id="ship-to-area" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {areasByCity().map(([city, areas]) => (
                <SelectGroup key={city}>
                  <SelectLabel>{city}</SelectLabel>
                  {areas.map((a) => <SelectItem key={a.id} value={a.id}>{a.label === city ? `${city} (all areas)` : a.label}</SelectItem>)}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
          {'geolocation' in navigator && (
            <Button type="button" variant="ghost" size="sm" onClick={locate} aria-busy={locating || undefined}>
              <MapPinIcon />
              Use my location
            </Button>
          )}
          <p role="status" className="type-caption text-fg-muted">{status}</p>
        </div>
        {radius !== undefined && (
          <div className="flex flex-col gap-stack-xs">
            <p id="ship-to-distance" className="type-label">Distance</p>
            <ToggleGroup type="single" value={distance} onValueChange={(v) => v && setDistance(v)} aria-labelledby="ship-to-distance" className="flex-wrap justify-start">
              {RADII.map((r) => <ToggleGroupItem key={radiusParam(r)} value={radiusParam(r)}>{radiusLabel(r)}</ToggleGroupItem>)}
            </ToggleGroup>
          </div>
        )}
        <div className="flex justify-end gap-stack-sm">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={pending}>{pending ? 'Applying…' : 'Apply'}</Button>
        </div>
      </form>
    </Dialog>
  );
}
