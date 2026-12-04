/** What is left on the old page styles: the mall console.
 *  See docs/redesign-order.md. */
export const isMigrated = (pathname: string) => !/^\/mall(\/|$)/.test(pathname) || /^\/mall\/register\/?$/.test(pathname);
