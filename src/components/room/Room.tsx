import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CHAPTERS as ALL } from '../story/journey';
import type { RoomScene } from './roomScene';
import './room.css';

const CHAPTERS = ALL.filter(chapter => chapter.id !== 'childhood' && chapter.id !== 'first-build');

/** Which chapter the reader is at, with a fraction of the way to the next one */
function position(sections: HTMLElement[]): number {
  const y = window.scrollY;
  for (let i = sections.length - 2; i >= 0; i--) {
    const from = sections[i].offsetTop;
    if (y >= from) return i + Math.min(1, (y - from) / (sections[i + 1].offsetTop - from));
  }
  return 0;
}

const NAMES: Record<string, string> = {
  GITHUB: 'GitHub', LINKEDIN: 'LinkedIn', RESUME: 'Resume', CODE: 'Code', 'LIVE SITE': 'Live site', 'EMAIL ME': 'Email me',
};

export function Room() {
  const reduced = !!useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [current, setCurrent] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const still = reduced || failed;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const sections = Array.from(main.querySelectorAll<HTMLElement>('.room-scene'));
    const onScroll = () => setCurrent(Math.round(position(sections)));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const canvas = canvasRef.current;
    let scene: RoomScene | undefined;
    let frame = 0;
    let cancelled = false;
    let smooth = position(sections);
    let last = performance.now();

    const draw = (now: number) => {
      // Ease by elapsed time, so slow devices do not lag further behind
      const blend = 1 - Math.exp(-Math.max(0, now - last) / 180);
      last = now;
      smooth += (position(sections) - smooth) * blend;
      scene?.render(smooth);
      frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      if (canvas) scene?.resize(canvas.clientWidth, canvas.clientHeight);
    };
    const move = (event: PointerEvent) =>
      scene?.point((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2);
    const leave = () => scene?.point(9, 9);

    if (!still && canvas) {
      window.addEventListener('resize', resize);
      window.addEventListener('pointermove', move);
      document.documentElement.addEventListener('pointerleave', leave);
      // The words show at once; the 3D world loads behind them
      import('./roomScene')
        .then(({ createRoomScene }) => createRoomScene(canvas))
        .then(created => {
          if (cancelled) return created.dispose();
          scene = created;
          setReady(true);
          resize();
          frame = requestAnimationFrame(draw);
        })
        .catch(() => setFailed(true));
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      scene?.dispose();
    };
  }, [still]);

  return (
    <div className={still ? 'room room-still' : 'room'}>
      <header className="room-header">
        <a href="#intro" className="room-name">
          Animesh Mudit
        </a>
        <a href="#horizon">Contact</a>
      </header>

      {!still && <canvas ref={canvasRef} className="room-canvas" aria-hidden="true" />}
      {!still && !ready && <p className="room-loading">Lighting the room…</p>}

      <main ref={mainRef} id="main-content">
        {CHAPTERS.map((chapter, index) => {
          const Heading = index === 0 ? 'h1' : 'h2';
          return (
            <section key={chapter.id} id={chapter.id} className="room-scene">
              <div className={still || current === index ? 'room-caption is-active' : 'room-caption'}>
                <p className="room-when">{chapter.when}</p>
                <Heading>{chapter.title}</Heading>
                <p>{chapter.body}</p>
                {chapter.note && <p className="room-note">{chapter.note}</p>}
                {chapter.links && (
                  <p className="room-links">
                    {chapter.links.map(link => (
                      <a
                        key={link.label}
                        href={link.href}
                        {...(!link.href.startsWith('mailto:') && { target: '_blank', rel: 'noopener noreferrer' })}
                      >
                        {NAMES[link.label] ?? link.label}
                      </a>
                    ))}
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </main>
    </div>
  );
}
