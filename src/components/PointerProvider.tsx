import React, { useEffect, useMemo } from 'react';
import { useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { PointerContext, useViewportMatch, type PointerState } from '../utils/motion';

export const PointerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const reduced = !!useReducedMotion();
  const finePointer = useViewportMatch('(pointer: fine)');
  const isCompact = useViewportMatch('(max-width: 900px)');

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  useEffect(() => {
    if (reduced || !finePointer || isCompact) {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const onMove = (e: MouseEvent) => {
      rawX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawY.set((e.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [reduced, finePointer, isCompact, rawX, rawY]);

  const mouseX = useSpring(rawX, { stiffness: 55, damping: 20, mass: 0.55 });
  const mouseY = useSpring(rawY, { stiffness: 55, damping: 20, mass: 0.55 });

  const value = useMemo<PointerState>(
    () => ({ mouseX, mouseY, finePointer: finePointer && !isCompact, reduced }),
    [mouseX, mouseY, finePointer, isCompact, reduced]
  );

  return <PointerContext.Provider value={value}>{children}</PointerContext.Provider>;
};
