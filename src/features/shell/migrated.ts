/** Every screen has moved. This and OldShell go with the old design system (redesign-order #20). */
export const isMigrated = (pathname: string) => !/^\/mall(\/|$)/.test(pathname) || /^\/mall\/register\/?$/.test(pathname);
