import { createContext, useContext, useEffect, useState } from 'react';
import type { MotionValue } from 'framer-motion';

export function useViewportMatch(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const onChange = () => setMatches(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

export interface PointerState {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  finePointer: boolean;
  reduced: boolean;
}

export const PointerContext = createContext<PointerState | null>(null);

export function usePointer(): PointerState {
  const ctx = useContext(PointerContext);
  if (!ctx) throw new Error('usePointer must be used inside PointerProvider');
  return ctx;
}
