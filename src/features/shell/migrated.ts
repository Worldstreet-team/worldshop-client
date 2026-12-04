/** What is left on the old page styles: the Seller Hub and the mall console. Everything else is on the WorldStreet design system.
 *  See docs/redesign-order.md. */
export const isMigrated = (pathname: string) => !/^\/(vendor|mall)(\/|$)/.test(pathname) || /^\/(vendor|mall)\/register\/?$/.test(pathname);
