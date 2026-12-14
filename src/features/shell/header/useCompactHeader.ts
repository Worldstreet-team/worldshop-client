import { useEffect, useRef, useState } from 'react';

const ENTER_ROOM = 240;
const STAY_ROOM = 120;

export function useCompactHeader() {
  const sentinel = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      setCompact((was) => !entry.isIntersecting && room > (was ? STAY_ROOM : ENTER_ROOM));
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return { sentinel, compact };
}
