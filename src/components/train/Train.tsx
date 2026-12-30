import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CHAPTERS as ALL } from '../story/journey';
import type { TrainScene } from './trainScene';
import '../room/room.css';
import './train.css';
import Diagrams from './Diagrams';
import { TOOLKIT } from './toolkit';
import { DETAILS } from './details';

/** The stops of the train story, in order */
const CHAPTERS = ['intro', 'arrival', 'footing', 'huddle', 'news', 'raahat', 'setu', 'rezolve', 'crafty', 'ideapad', 'today', 'horizon'].map(id => ALL.find(chapter => chapter.id === id)!);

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

export function Train() {
  const reduced = !!useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [current, setCurrent] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const still = reduced || failed;
  const [ready, setReady] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  // The stop whose details are open; moving to another stop closes them by itself
  const [openAt, setOpenAt] = useState<number | null>(null);
  const open = openAt === current;
  const detail = DETAILS[CHAPTERS[current]?.id];
  // A short grace before closing, so a wandering pointer does not make the card flicker
  const closing = useRef(0);
  const hover = (stop: number | null) => {
    window.clearTimeout(closing.current);
    if (stop === null) closing.current = window.setTimeout(() => setOpenAt(null), 280);
    else setOpenAt(stop);
  };

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const sections = Array.from(main.querySelectorAll<HTMLElement>('.room-scene'));
    const diagrams = Array.from(main.parentElement!.querySelectorAll<HTMLElement>('.train-arch'));
    const captions = Array.from(main.querySelectorAll<HTMLElement>('.room-caption'));
    const onScroll = () => setCurrent(Math.round(position(sections)));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const canvas = canvasRef.current;
    let scene: TrainScene | undefined;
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
      // The words travel with the story: out as you leave a stop, in as you reach the next
      // rides run from one project stop to the next
      const leg = Math.floor(smooth);
      const part = smooth - leg;
      const riding = leg >= 3 && leg <= 9;
      const ramp = (from: number, to: number) => Math.min(1, Math.max(0, (part - from) / (to - from)));
      diagrams.forEach((diagram, index) => {
        const open = leg - 3 === index ? ramp(0.25, 0.31) * (1 - ramp(0.69, 0.75)) : 0;
        diagram.style.setProperty('--open', open.toFixed(3));
        diagram.style.setProperty('--drawn-to', ramp(0.29, 0.6).toFixed(3));
        diagram.style.visibility = open > 0 ? 'visible' : 'hidden';
      });
      captions.forEach((caption, index) => {
        const offset = Math.max(-1, Math.min(1, smooth - index));
        // on a ride the words clear out before the diagram arrives
        // the tool list also clears as soon as you move on, so the student gets off in full view
        const alighting = caption.closest('#today') !== null && offset > 0;
        const shown = 1 - Math.min(1, Math.max(0, (Math.abs(offset) - (alighting ? 0.02 : 0.06)) / (alighting ? 0.07 : riding ? 0.2 : 0.36)));
        caption.style.setProperty('--offset', offset.toFixed(4));
        caption.style.setProperty('--shown', shown.toFixed(4));
        caption.style.pointerEvents = shown > 0.6 ? 'auto' : 'none';
      });
      const spot = boardRef.current;
      if (spot) {
        const box = scene?.boardBox();
        spot.style.visibility = box ? 'visible' : 'hidden';
        if (box) Object.assign(spot.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
      }
      frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      if (canvas) scene?.resize(canvas.clientWidth, canvas.clientHeight);
    };
    const move = (event: PointerEvent) =>
      scene?.point((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2);
    // Back to centre when the pointer leaves, or a finger lifts
    const leave = () => scene?.point(0, 0);

    if (!still && canvas) {
      window.addEventListener('resize', resize);
      window.addEventListener('pointermove', move);
      document.documentElement.addEventListener('pointerleave', leave);
      // The words show at once; the 3D world loads behind them
      import('./trainScene')
        .then(({ createTrainScene }) => createTrainScene(canvas))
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
    <div className={still ? 'room train room-still' : 'room train'}>
      <header className="room-header">
        <a href="#intro" className="room-name">
          Animesh Mudit
        </a>
        <a href="mailto:mudit.animesh05@gmail.com">Contact</a>
      </header>

      {still && <img className="train-still" src="/train/platform.webp" alt="" />}
      {!still && <canvas ref={canvasRef} className="room-canvas" aria-hidden="true" />}
      {!still && !ready && <p className="room-loading">Waiting for the train…</p>}

      {!still && detail && (
        <div
          ref={boardRef}
          className="train-board"
          onPointerEnter={event => event.pointerType === 'mouse' && hover(current)}
          onPointerLeave={event => event.pointerType === 'mouse' && hover(null)}
          onKeyDown={event => event.key === 'Escape' && setOpenAt(null)}
        >
          <button
            type="button"
            aria-expanded={open}
            // a mouse has already opened it by hovering, so a click must not snap it shut
            onClick={event => setOpenAt(open && (event.detail === 0 || !window.matchMedia('(hover: hover)').matches) ? null : current)}
          >
            <span>More about this stop</span>
          </button>
          <div className={open ? 'train-details is-open' : 'train-details'} inert={!open}>
            <ul>
              {detail.points.map((point, index) => (
                <li key={point} style={{ transitionDelay: open ? `${90 + index * 70}ms` : '0ms' }}>
                  {point}
                </li>
              ))}
            </ul>
            <p>{detail.stack}</p>
          </div>
        </div>
      )}

      {!still && <Diagrams />}

      <main ref={mainRef} id="main-content">
        {CHAPTERS.map((chapter, index) => {
          const Heading = index === 0 ? 'h1' : 'h2';
          return (
            <section key={chapter.id} id={chapter.id} className="room-scene">
              <div
                className={still || current === index ? 'room-caption is-active' : 'room-caption'}
                // tabbing to a link brings its stop with it
                onFocus={event => current !== index && event.currentTarget.parentElement?.scrollIntoView()}
              >
                <p className="room-when">{chapter.when}</p>
                <Heading>{chapter.title}</Heading>
                {chapter.id === 'today' ? (
                  <dl className="train-toolkit">
                    {TOOLKIT.map(([group, tools]) => (
                      <div key={group}>
                        <dt>{group}</dt>
                        <dd>{tools}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p>{chapter.body}</p>
                )}
                {chapter.id === 'today' ? (
                  <p className="room-note">IBM RAG and Agentic AI certificate. {chapter.note}</p>
                ) : (
                  chapter.note && <p className="room-note">{chapter.note}</p>
                )}
                {still && DETAILS[chapter.id] && <p className="room-note">{DETAILS[chapter.id].points.join(' ')}</p>}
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
