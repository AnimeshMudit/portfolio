import * as THREE from 'three';

/** A split-flap departure board, drawn onto a canvas that sits over the painted one */

/** Name (up to two lines of 12 letters) and date for each project stop, in story order */
const STOPS: [string[], string][] = [
  [['THE', 'HUDDLE'], 'SEPT 2025'],
  [['NEWS', 'AGGREGATOR'], 'JAN 2026'],
  [['RAAHAT'], 'MAR 2026'],
  [['SETU'], 'APR 2026'],
  [['REZOLVE'], 'JUN 2026'],
  [['CRAFTY MIND', 'STUDIO'], 'JUL 2026'],
  [['IDEAPAD', 'CONTROL'], 'DEC 2026'],
  [['TOOLKIT'], 'TODAY'],
  [['THANK', 'YOU'], ''],
];

const COLUMNS = 12;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const WIDTH = 924;
const HEIGHT = 576;

const centred = (text: string) => text.padStart(Math.floor((COLUMNS + text.length) / 2)).padEnd(COLUMNS);

export function createBoard() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  let stop = -1;
  let since = 0;
  let settled = false;

  const row = (text: string, top: number, height: number, ink: string, elapsed: number, order: number) => {
    const cell = WIDTH / COLUMNS;
    context.font = `bold ${Math.round(height * 0.68)}px ui-monospace, "DejaVu Sans Mono", monospace`;
    [...text].forEach((letter, i) => {
      // each flap keeps turning for a moment, left to right, before it lands
      const turning = letter !== ' ' && elapsed < 0.25 + i * 0.045 + order * 0.12;
      const shown = turning ? LETTERS[Math.floor(elapsed * 30 + i * 7 + order * 5) % LETTERS.length] : letter;
      const x = i * cell + 3;
      context.fillStyle = '#17181c';
      context.fillRect(x, top, cell - 6, height);
      context.fillStyle = ink;
      context.fillText(shown, x + (cell - 6) / 2, top + height / 2 + 2);
      context.fillStyle = 'rgba(0,0,0,0.55)'; // the hinge
      context.fillRect(x, top + height / 2 - 1, cell - 6, 3);
    });
  };

  return {
    texture,
    /** index of the project stop to show; time in seconds */
    show(index: number, time: number) {
      const next = THREE.MathUtils.clamp(index, 0, STOPS.length - 1);
      if (next !== stop) {
        stop = next;
        since = time;
        settled = false;
      }
      if (settled) return;
      const elapsed = time - since;
      settled = elapsed > 1.4;
      const [name, date] = STOPS[stop];
      context.clearRect(0, 0, WIDTH, HEIGHT);
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      // the last card is the goodbye
      row(centred(stop === STOPS.length - 1 ? 'LAST STOP' : 'NOW ARRIVING'), 26, 82, '#9fb4cc', 9, 0);
      row(centred(name[0]), 168, 128, '#ffd58a', elapsed, 0);
      row(centred(name[1] ?? ''), 312, 128, '#ffd58a', elapsed, 1);
      row(centred(date), 478, 76, '#f4ece2', elapsed, 2);
      texture.needsUpdate = true;
    },
    dispose: () => texture.dispose(),
  };
}
