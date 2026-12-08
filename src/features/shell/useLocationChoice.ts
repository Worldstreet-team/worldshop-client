import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { rules } from '@ws/config/marketplace-rules';
import { getAnchor } from '@ws/features/location/server';
import { setLocation } from '@ws/features/location/actions';
import { AREAS, nearestArea } from '@ws/lib/areas';
import { haversineKm } from '@ws/lib/geo';
import { parseRadius, radiusParam } from '@ws/lib/search/radius';
import { t } from '@/shared/i18n';

// every area a buyer can anchor to is in Nigeria for now
const COUNTRY = 'NG';
const PLACES = [{ code: COUNTRY, name: t('Nigeria'), areas: AREAS.map((a) => a.label) }];
/** How far from a picked area results reach; the search filters offer the other distances. */
const AREA_RADIUS = rules.location.radiiKm.at(-1)!;
/** A device further than this from every area is somewhere we don't serve. */
const SERVED_KM = 150;

const detect = () =>
  new Promise<{ country: string; area?: string }>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // only the nearest area's name is kept; the position is never sent
        const point = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const nearest = nearestArea(point);
        resolve(haversineKm(point, nearest) > SERVED_KM ? { country: '' } : { country: COUNTRY, area: nearest.label });
      },
      reject,
      { maximumAge: 600_000, timeout: 10_000 },
    );
  });

/** What a location switcher needs. Null away from the pages whose results it changes. */
export function useLocationChoice() {
  const { pathname, search, key } = useLocation();
  const [chosen, setChosen] = useState<Awaited<ReturnType<typeof getAnchor>> | null>(null);
  // the area is a cookie, so it is read again after each navigation, including the one that saves it
  useEffect(() => {
    void getAnchor().then(setChosen);
  }, [key]);

  if (!chosen || (pathname !== '/' && pathname !== '/search')) return null;
  const { anchor, inferred } = chosen;
  const radius = parseRadius(new URLSearchParams(search).get('radius') ?? undefined);

  return {
    locations: PLACES,
    value: radius === null ? { country: COUNTRY } : { country: COUNTRY, area: anchor.label },
    onValueChange: ({ area }: { area?: string }) => {
      const form = new FormData();
      form.set('area', AREAS.find((a) => a.label === area)?.id ?? anchor.id);
      form.set('radius', radiusParam(area ? (radius ?? AREA_RADIUS) : null));
      form.set('return', pathname + search);
      void setLocation(form);
    },
    onDetect: 'geolocation' in navigator ? detect : undefined,
    note: [
      t('Choosing an area shows items within {km} km of it.', { km: radius ?? AREA_RADIUS }),
      // IP location is often far off on mobile networks, so say it's a guess.
      inferred && radius !== null ? t('{place} is a guess based on your connection.', { place: anchor.label }) : '',
    ].join(' '),
  };
}
