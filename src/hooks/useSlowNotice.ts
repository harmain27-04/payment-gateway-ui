import { useEffect, useState } from 'react';

// True once `active` has stayed on for `delayMs`. Used to tell people a slow request is still alive.
export function useSlowNotice(active: boolean, delayMs: number): boolean {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setSlow(true), delayMs);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [active, delayMs]);
  return active && slow;
}
