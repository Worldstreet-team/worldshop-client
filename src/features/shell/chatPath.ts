const CHAT_PATHS = ['/inbox', '/offers'];

export const isChatPath = (pathname: string) => CHAT_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
