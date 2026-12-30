import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CHAPTERS } from './journey';
import type { InkScene } from './inkScene';
import './story.css';

/** Which chapter the reader is at, with a fraction of the way to the next one */
function position(sections: HTMLElement[]): number {
  const y = window.scrollY;
  for (let i = sections.length - 2; i >= 0; i--) {
    const from = sections[i].offsetTop;
    if (y >= from) return i + Math.min(1, (y - from) / (sections[i + 1].offsetTop - from));
  }
  return 0;
}

export function Journey() {
  const reduced = !!useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [current, setCurrent] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const still = reduced || failed;

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const sections = Array.from(main.querySelectorAll<HTMLElement>('.chapter'));
    const onScroll = () => setCurrent(Math.round(position(sections)));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const canvas = canvasRef.current;
    let scene: InkScene | undefined;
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
      import('./inkScene')
        .then(({ createInkScene }) => {
          if (cancelled) return;
          scene = createInkScene(canvas);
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
    <>
      <header className="journey-header">
        <a href="#intro" className="journey-name">
          Animesh Mudit
        </a>
        <a href="#horizon" className="rect-cta-outline">
          <span>CONTACT</span>
        </a>
      </header>

      {!still && <canvas ref={canvasRef} className="journey-canvas" aria-hidden="true" />}

      <main ref={mainRef} id="main-content" className={still ? 'journey journey-still' : 'journey'}>
        {CHAPTERS.map((chapter, index) => {
          const Heading = index === 0 ? 'h1' : 'h2';
          return (
            <section key={chapter.id} id={chapter.id} className="chapter">
              <article className={still || current === index ? 'chapter-card is-active' : 'chapter-card'}>
                <span className="mono-tag">{chapter.when}</span>
                <Heading>{chapter.title}</Heading>
                <p>{chapter.body}</p>
                {chapter.note && <p className="chapter-note">{chapter.note}</p>}
                {chapter.links && (
                  <div className="chapter-links">
                    {chapter.links.map(link => (
                      <a
                        key={link.label}
                        href={link.href}
                        className="rect-cta-outline"
                        {...(!link.href.startsWith('mailto:') && { target: '_blank', rel: 'noopener noreferrer' })}
                      >
                        <span>{link.label}</span>
                      </a>
                    ))}
                  </div>
                )}
              </article>
            </section>
          );
        })}
      </main>

      <nav className="journey-rail" aria-label="Timeline">
        {CHAPTERS.map((chapter, index) => (
          <a key={chapter.id} href={`#${chapter.id}`} aria-current={current === index ? 'step' : undefined}>
            {chapter.mark}
          </a>
        ))}
      </nav>
    </>
  );
}
