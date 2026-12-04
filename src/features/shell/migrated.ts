/** Routes already on the WorldStreet design system; the rest keep the old page styles.
 *  See docs/redesign-order.md. */
const MIGRATED = ['/', '/search', '/saved', '/compare', '/categories', '/stores', '/malls'];
const MIGRATED_UNDER = ['/listing/', '/seller/', '/malls/'];

export const isMigrated = (pathname: string) => MIGRATED.includes(pathname) || MIGRATED_UNDER.some((p) => pathname.startsWith(p));
