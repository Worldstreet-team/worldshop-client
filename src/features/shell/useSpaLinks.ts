import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Design system patterns render plain <a href>, which would reload the app. This
 * hands same-origin clicks to the router. /auth is left alone: those leave the app.
 */
export function useSpaLinks() {
  const navigate = useNavigate();
  return (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest('a');
    const href = link?.getAttribute('href');
    if (!href?.startsWith('/') || href.startsWith('/auth') || link?.target === '_blank') return;
    event.preventDefault();
    navigate(href);
  };
}
