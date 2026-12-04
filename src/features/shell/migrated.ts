/** What is left on the old page styles: the seller screens, the mall console and the
 *  sell wizard. Everything else is on the WorldStreet design system.
 *  See docs/redesign-order.md. */
export const isMigrated = (pathname: string) => !/^\/(vendor|mall|sell)(\/|$)/.test(pathname) || /^\/(vendor|mall)\/register\/?$/.test(pathname);
