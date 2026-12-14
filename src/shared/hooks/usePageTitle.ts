import { useEffect } from 'react';

const SITE = 'WorldStore';

export function usePageTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : `${SITE}: Buy, sell and discover products worldwide`;
    return () => {
      document.title = `${SITE}: Buy, sell and discover products worldwide`;
    };
  }, [title]);
}
