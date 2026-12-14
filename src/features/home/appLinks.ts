export const APP_LINKS = {
  ios: import.meta.env.VITE_APP_STORE_URL as string | undefined,
  android: import.meta.env.VITE_PLAY_STORE_URL as string | undefined,
};

export const hasApp = Boolean(APP_LINKS.ios || APP_LINKS.android);
