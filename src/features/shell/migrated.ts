/** What is left on the old page styles: opening a shop or a mall, the seller screens and
 *  the sell wizard. Everything else is on the WorldStreet design system.
 *  See docs/redesign-order.md. */
export const isMigrated = (pathname: string) => !/^\/(vendor|mall|sell)(\/|$)/.test(pathname);
