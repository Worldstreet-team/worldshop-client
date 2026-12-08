import { useState } from 'react';
import { MapPinIcon } from '@worldstreet/icons';
import { Dialog } from '@/components/app/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LocationSwitcher } from '@/components/ui/location-switcher';
import { useLocationChoice } from './useLocationChoice';
import { areasByCity, nearestArea, type Anchor } from '@ws/lib/areas';
import { t } from '@/shared/i18n';

/** Where results come from, in the phone header. Wider screens have it in the region switcher. */
export function LocationControl() {
  const choice = useLocationChoice();
  if (!choice) return null;
  return <LocationSwitcher experience="website" {...choice} />;
}

type DialogProps = {
  anchor: Anchor;
  /** Where to come back to after choosing. */
  returnTo: string;
  action: (formData: FormData) => void | Promise<void>;
  onClose: () => void;
};

/** The listing page's "deliver to" choice: an area only, with no distance. */
export function LocationDialog({ anchor, returnTo, action, onClose }: DialogProps) {
  const [area, setArea] = useState<string>(anchor.id);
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
    setStatus(t('Finding your area…'));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nearest = nearestArea({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setArea(nearest.id);
        setStatus(t('Set to {place}. Apply to use it.', { place: nearest.label }));
        setLocating(false);
      },
      () => {
        setStatus(t('Couldn’t get your location. Choose an area instead.'));
        setLocating(false);
      },
      { maximumAge: 600_000, timeout: 10_000 },
    );
  };

  return (
    <Dialog title={t('Choose your location')} onClose={onClose}>
      <form action={submit} className="flex flex-col gap-stack-lg">
        <p className="type-body-sm text-fg-muted">{t('We work out delivery to this area, and show items near it when you pick a distance.')}</p>
        <input type="hidden" name="return" value={returnTo} />
        <input type="hidden" name="area" value={area} />
        <div className="flex flex-col items-start gap-stack-xs">
          <Label htmlFor="ship-to-area">{t('Area')}</Label>
          <Select value={area} onValueChange={setArea}>
            <SelectTrigger id="ship-to-area" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {areasByCity().map(([city, areas]) => (
                <SelectGroup key={city}>
                  <SelectLabel>{city}</SelectLabel>
                  {areas.map((a) => <SelectItem key={a.id} value={a.id}>{a.label === city ? t('{city} (all areas)', { city }) : a.label}</SelectItem>)}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
          {'geolocation' in navigator && (
            <Button type="button" variant="ghost" size="sm" onClick={locate} aria-busy={locating || undefined}>
              <MapPinIcon />
              {t('Use my location')}
            </Button>
          )}
          <p role="status" className="type-caption text-fg-muted">{status}</p>
        </div>
        <div className="flex justify-end gap-stack-sm">
          <Button type="button" variant="ghost" onClick={onClose}>{t('Cancel')}</Button>
          <Button type="submit" disabled={pending}>{pending ? t('Applying…') : t('Apply')}</Button>
        </div>
      </form>
    </Dialog>
  );
}
