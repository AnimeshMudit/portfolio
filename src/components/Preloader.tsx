import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * Subtle top-left wireframe/grid box reveal that dissolves smoothly into the
 * full-bleed sumi-e hero without blocking scroll or reduced-motion users.
 */
export const Preloader: React.FC = () => {
  const reduced = !!useReducedMotion();
  const [visible, setVisible] = useState(() => !reduced);

  useEffect(() => {
    if (reduced) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(false), 300);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="preloader-overlay"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } }}
        >
          <motion.div
            className="preloader-box"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
          >
            <div className="preloader-meta">
              <span>AM // 00</span>
              <span>KANPUR · IN</span>
            </div>
            <div className="preloader-meta">
              <span>SUMI-E ARCHIVE</span>
              <span>INIT</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
