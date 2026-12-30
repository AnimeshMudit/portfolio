import { useEffect } from 'react';
import { useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import { Journey } from './components/story/Journey';
import { Room } from './components/room/Room';
import { Train } from './components/train/Train';

/** The night train is the site; ?v=room and ?v=road keep the earlier designs for comparison */
const VERSION = new URLSearchParams(window.location.search).get('v');

export function App() {
  const reduced = !!useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ duration: 1.2, autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, [reduced]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      {VERSION === 'room' ? <Room /> : VERSION === 'road' ? <Journey /> : <Train />}
    </>
  );
}

export default App;
