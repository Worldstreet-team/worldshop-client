/** What is left on the old page styles: the mall console. Shop settings and reviews are
 *  old too, but switch the old styles on for themselves (LegacyPanel).
 *  See docs/redesign-order.md. */
export const isMigrated = (pathname: string) => !/^\/mall(\/|$)/.test(pathname) || /^\/mall\/register\/?$/.test(pathname);
