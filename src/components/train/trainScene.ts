import * as THREE from 'three';
import { createBoard } from './board';

/**
 * "Last Stop, 2028", opening scene: a painted platform in two layers, with live
 * rain, lamp glow, steam and puddle ripples. Scrolling walks the student to the
 * open door and takes the camera in after them.
 *
 * All positions are in the painting's own pixels (2000 x 1125, y downwards).
 */

export interface TrainScene {
  /** 0 = on the platform, 1 = walking to the door, 2 = inside the compartment, 3 to 10 = project stations, 11 = arrival */
  render: (travel: number) => void;
  point: (x: number, y: number) => void;
  /** Where the departure board is on screen, in CSS pixels; null when it is not showing */
  boardBox: () => { left: number; top: number; width: number; height: number } | null;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

const WIDTH = 2000;
const HEIGHT = 1125;
const DOOR = { x: 1455, y: 575 };
const CROP = { x: 690, y: 570, width: 200, height: 555 };
/** Where the student's shoes touch the platform, at the start and at the door */
const START = { x: 790, y: 1000 };
const BOARD = { x: 1405, y: 868 };
const HORIZON = 590;
/** walk.webp: one loop of the walk, 6 frames to a row, feet 6px above each cell's base */
const SHEET = { frames: 18, columns: 6, rows: 3, width: 200, height: 336, ground: 6 };
/** Makes the sheet's figure the same height as the painted one */
const SIZE = 1.18;
/** How many full strides it takes to reach the door */
const LOOPS = 3;
/** The compartment window, the lamp beside it, and the table the camera drifts towards */
const PANE = { left: 1183, right: 1748, top: 345, bottom: 655 };
const LAMP = { x: 1170, y: 385 };
const TABLE = { x: 1310, y: 640 };
/** The face of the station's departure board, and its lamps */
const FACE = { x: 1303, y: 423, width: 462, height: 288 };
const STATION_LAMPS = [[982, 234, 140], [1783, 236, 130], [713, 498, 62], [609, 551, 36]];
/** Arrival: off the train and along the platform towards the sunrise */
const ALIGHT = { x: 1385, y: 892 };
const ONWARD = { x: 790, y: 735 };
const SUNRISE = { x: 590, y: 540, horizon: 560 };
/** Where the rails of the sunrise platform meet in the distance */
const VANISH = { x: 575, y: 600 };
/**
 * The train is the painted nearest carriage, followed by the painted middle one repeated down the track
 * (each between two columns of the painting). Positions along the track are measured as
 * 1 / distance on screen from the vanishing point, which grows evenly with real distance.
 */
const CARRIAGE = { top: 200, bottom: 1100 };
const SEGMENTS = [
  { from: 1590, to: 2000, index: 0 },
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(index => ({ from: 942, to: 1590, index })),
];
/** Nearer than this is off the right of the picture */
const NEAREST = 1 / 1700;
/** How far the whole train travels to be out of sight */
const RUN = 0.018;
/** Seconds to pull in, and to pull out */
const PULL_IN = 3.2;
const PULL_OUT = 2.6;

// x, y, radius of every lit lamp; the last is the light from the open door
const LAMPS = [
  [1492, 292, 120], [1782, 238, 135], [656, 492, 60], [719, 492, 60], [593, 546, 34],
  [625, 546, 34], [108, 452, 75], [280, 541, 34], [1455, 560, 230],
];
const STEAM = [[190, 850], [1300, 735], [1830, 745], [1045, 430]];
const PUDDLES = [[600, 1012], [860, 1040], [990, 990], [1240, 1055], [1080, 905], [720, 1090], [1330, 1010], [900, 860]];

const soft = (inner: string) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
};

export async function createTrainScene(canvas: HTMLCanvasElement): Promise<TrainScene> {
  const loader = new THREE.TextureLoader();
  const [platform, student, compartment, sheet, station, stationTrain, stationFront, dawn, dawnTrain, dawnFront] = await Promise.all(
    ['/train/platform.webp', '/train/student.webp', '/train/compartment.webp', '/train/walk.webp', '/train/station-empty.webp', '/train/station-train.webp', '/train/station-front.webp', '/train/dawn-empty.webp', '/train/dawn-train.webp', '/train/dawn-front.webp'].map(url => loader.loadAsync(url))
  );

  const renderer = new THREE.WebGLRenderer({ canvas });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // show the painting's colours untouched
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);
  const Y = (y: number) => HEIGHT - y;

  const plane = (w: number, h: number, material: THREE.Material, order: number) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.renderOrder = order;
    scene.add(mesh);
    return mesh;
  };
  const basic = (options: THREE.MeshBasicMaterialParameters) =>
    new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, ...options });

  plane(WIDTH, HEIGHT, basic({ map: platform }), 0).position.set(WIDTH / 2, HEIGHT / 2, 0);

  // The student is anchored at the feet, so scaling keeps them on the ground
  const walkerMaterial = basic({ map: student });
  const walker = plane(CROP.width, CROP.height, walkerMaterial, 3);
  walker.geometry.translate(CROP.x + CROP.width / 2 - START.x, START.y - (CROP.y + CROP.height / 2), 0);

  // The painted student stands until you scroll; then the walking frames take over
  sheet.repeat.set(1 / SHEET.columns, 1 / SHEET.rows);
  const stepper = (mirror: number, opacity: number) => {
    const material = basic({ map: sheet, opacity, color: 0xc9cce0, side: THREE.DoubleSide });
    const mesh = plane(SHEET.width * SIZE, SHEET.height * SIZE, material, 3);
    mesh.geometry.translate(0, (SHEET.height / 2 - SHEET.ground) * SIZE, 0);
    mesh.userData = { mirror, opacity };
    return mesh;
  };
  const steppers = [stepper(1, 1), stepper(-0.8, 0.2)]; // the figure and its wet reflection

  const warm = soft('rgba(255,196,110,0.9)');
  const glows = LAMPS.map(([x, y, r], i) => {
    const glow = plane(r * 2, r * 2, basic({ map: warm, blending: THREE.AdditiveBlending, opacity: 0.35 }), i === 8 ? 8 : 4); // the doorway's light stays above the closing veil
    glow.position.set(x, Y(y), 0);
    return glow;
  });

  const mist = soft('rgba(205,215,235,0.8)');
  const puffs = STEAM.flatMap(([x, y], source) =>
    Array.from({ length: 5 }, (_, i) => {
      const puff = plane(150, 150, basic({ map: mist, opacity: 0 }), 5);
      return { puff, x, y, phase: i / 5 + source * 0.13 };
    })
  );

  const ripples = PUDDLES.map(([x, y], i) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.88, 1, 40),
      basic({ color: 0xcfe0ff, opacity: 0 })
    );
    ring.position.set(x, Y(y), 0);
    ring.renderOrder = 1;
    scene.add(ring);
    return { ring, phase: (i * 0.37) % 1 };
  });

  // Rain: short slanted strokes falling at two depths
  const DROPS = 1100;
  const drops = Array.from({ length: DROPS }, (_, i) => ({
    x: (i * 733.7) % (WIDTH + 200),
    y: (i * 397.3) % HEIGHT,
    near: i % 4 === 0,
  }));
  const positions = new Float32Array(DROPS * 6);
  const rainGeometry = new THREE.BufferGeometry();
  rainGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const rain = new THREE.LineSegments(
    rainGeometry,
    new THREE.LineBasicMaterial({ color: 0xcddcff, transparent: true, opacity: 0.28, depthTest: false })
  );
  rain.renderOrder = 6;
  rain.frustumCulled = false;
  scene.add(rain);

  // Warm light that takes over as the camera goes through the door
  const veilMaterial = basic({ color: 0x0d0a0c, opacity: 0 });
  const veil = plane(WIDTH * 2, HEIGHT * 2, veilMaterial, 7);
  veil.position.set(WIDTH / 2, HEIGHT / 2, 0);

  // ---- inside the compartment ----
  const inside = new THREE.Scene();
  const add = (w: number, h: number, x: number, y: number, options: THREE.MeshBasicMaterialParameters, order: number) => {
    const material = basic(options);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.position.set(x, Y(y), 0);
    mesh.renderOrder = order;
    inside.add(mesh);
    return { mesh, material };
  };
  add(WIDTH, HEIGHT, WIDTH / 2, HEIGHT / 2, { map: compartment }, 0);
  const lamp = add(520, 520, LAMP.x, LAMP.y, { map: warm, blending: THREE.AdditiveBlending, opacity: 0.3 }, 2);
  // Lights in the countryside sliding past the window
  const passing = Array.from({ length: 5 }, (_, i) => ({
    ...add(46, 46, 0, 0, { map: warm, blending: THREE.AdditiveBlending }, 1),
    phase: i * 0.23,
    height: 470 + ((i * 53) % 110),
    speed: 0.16 + (i % 3) * 0.05,
  }));
  const STREAKS = 70;
  const streakPositions = new Float32Array(STREAKS * 6);
  const streakGeometry = new THREE.BufferGeometry();
  streakGeometry.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3));
  const streaks = new THREE.LineSegments(
    streakGeometry,
    new THREE.LineBasicMaterial({ color: 0xcddcff, transparent: true, opacity: 0.3, depthTest: false })
  );
  streaks.renderOrder = 3;
  streaks.frustumCulled = false;
  inside.add(streaks);
  const shade = add(WIDTH * 2, HEIGHT * 2, WIDTH / 2, HEIGHT / 2, { color: 0x0d0a0c }, 4);

  /** A train of whole carriages, which travels down the track in true perspective */
  const makeTrain = (into: THREE.Scene, map: THREE.Texture, order: number) => {
    const COLUMNS = 40;
    const ROWS = 16;
    const span = (from: number, to: number) => 1 / (from - VANISH.x) - 1 / (to - VANISH.x);
    const material = basic({ map, vertexColors: true });
    // Farthest first, so nearer carriages are drawn over farther ones
    const carriages = [...SEGMENTS].reverse().map(({ from, to, index }, i) => {
      const geometry = new THREE.PlaneGeometry(1, 1, COLUMNS, ROWS);
      geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geometry.attributes.position.count * 4).fill(1), 4));
      const mesh = new THREE.Mesh(geometry, material);
      mesh.renderOrder = order + i * 0.001;
      mesh.frustumCulled = false;
      into.add(mesh);
      return { near: 1 / (to - VANISH.x), length: span(from, to), behind: index * span(from, to), mesh, geometry };
    });
    let placed = NaN;
    /** `at` is 0 with the train at the platform, 1 while still far off, -1 once it has left past us */
    const move = (at: number, opacity: number) => {
      material.opacity = opacity;
      const shift = Math.sign(at) * RUN * at * at;
      if (shift === placed) return;
      placed = shift;
      for (const { near, length, behind, mesh, geometry } of carriages) {
        const offset = behind + shift;
        const closest = Math.max(near + offset, NEAREST);
        const farthest = near + length + offset;
        mesh.visible = farthest > closest;
        if (!mesh.visible) continue;
        const points = geometry.attributes.position as THREE.BufferAttribute;
        const coords = geometry.attributes.uv as THREE.BufferAttribute;
        const colors = geometry.attributes.color as THREE.BufferAttribute;
        for (let row = 0, i = 0; row <= ROWS; row++) {
          const y = lerp(CARRIAGE.top, CARRIAGE.bottom, row / ROWS);
          for (let column = 0; column <= COLUMNS; column++, i++) {
            // evenly across the screen, so the nearer end is as smooth as the far one
            const u = lerp(1 / farthest, 1 / closest, column / COLUMNS);
            const painted = 1 / (1 / u - offset);
            points.setXY(i, VANISH.x + u, Y(VANISH.y + ((y - VANISH.y) * u) / painted));
            coords.setXY(i, (VANISH.x + painted) / WIDTH, 1 - y / HEIGHT);
            // the far end is lost in the mist
            colors.setW(i, step(u, 45, 150));
          }
        }
        points.needsUpdate = coords.needsUpdate = colors.needsUpdate = true;
      }
    };
    return { material, move };
  };

  /** Where each train is: 1 far off, 0 standing, -1 gone. They move by themselves, never half-way. */
  const service = { station: 1, dawn: 0 };
  let elapsed = 0;
  let previous = 0;
  const drive = (at: number, to: number) =>
    to > at ? Math.min(to, at + elapsed / PULL_IN) : Math.max(to, at - elapsed / (to < 0 ? PULL_OUT : PULL_IN));

  // ---- the station where each project arrives ----
  const halt = new THREE.Scene();
  const board = createBoard();
  const place = (w: number, h: number, x: number, y: number, options: THREE.MeshBasicMaterialParameters, order: number) => {
    const material = basic(options);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.position.set(x, Y(y), 0);
    mesh.renderOrder = order;
    halt.add(mesh);
    return { mesh, material };
  };
  place(WIDTH, HEIGHT, WIDTH / 2, HEIGHT / 2, { map: station }, 0);
  const calling = makeTrain(halt, stationTrain, 0.5);
  place(WIDTH, HEIGHT, WIDTH / 2, HEIGHT / 2, { map: stationFront }, 0.8);
  place(FACE.width, FACE.height, FACE.x, FACE.y, { map: board.texture }, 1);
  const lamps = STATION_LAMPS.map(([x, y, r]) =>
    place(r * 2, r * 2, x, y, { map: warm, blending: THREE.AdditiveBlending, opacity: 0.3 }, 2)
  );
  const fog = [[190, 830], [1310, 700]].flatMap(([x, y], source) =>
    Array.from({ length: 4 }, (_, i) => ({ ...place(150, 150, x, y, { map: mist, opacity: 0 }, 3), x, y, phase: i / 4 + source * 0.2 }))
  );
  const dusk = place(WIDTH * 2, HEIGHT * 2, WIDTH / 2, HEIGHT / 2, { color: 0x0d0a0c }, 4);

  // ---- journey's end: sunrise ----
  const morning = new THREE.Scene();
  const put = (w: number, h: number, x: number, y: number, options: THREE.MeshBasicMaterialParameters, order: number) => {
    const material = basic(options);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.position.set(x, Y(y), 0);
    mesh.renderOrder = order;
    morning.add(mesh);
    return { mesh, material };
  };
  put(WIDTH, HEIGHT, WIDTH / 2, HEIGHT / 2, { map: dawn }, 0);
  const sun = put(760, 760, SUNRISE.x, SUNRISE.y, { map: warm, blending: THREE.AdditiveBlending, opacity: 0 }, 1);
  const sky = morning.children[0] as THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  // The walking frames, mirrored so the student heads towards the light
  const arriving = [1, -0.8].map(mirror => {
    const figure = put(SHEET.width * SIZE, SHEET.height * SIZE, 0, 0, { map: sheet, color: 0xf2ddd0, side: THREE.DoubleSide }, 3);
    figure.mesh.geometry.translate(0, (SHEET.height / 2 - SHEET.ground) * SIZE, 0);
    return { ...figure, mirror };
  });
  // The train is its own layer, so it can pull out along the rails; the post and canopy stay in front
  const train = makeTrain(morning, dawnTrain, 2);
  const front = put(WIDTH, HEIGHT, WIDTH / 2, HEIGHT / 2, { map: dawnFront }, 2.5);

  const haze = [[1300, 735], [1830, 745]].flatMap(([x, y], source) =>
    Array.from({ length: 4 }, (_, i) => ({ ...put(150, 150, x, y, { map: mist, opacity: 0 }, 2.2), x, y, phase: i / 4 + source * 0.2 }))
  );

  const pointer = new THREE.Vector2();
  const eased = new THREE.Vector2();
  let aspect = 16 / 9;
  let screen = { width: 0, height: 0 };
  let travelled = 0;
  const night = new THREE.Color().setRGB(0.24, 0.3, 0.5);
  const blush = new THREE.Color().setRGB(0.9, 0.68, 0.66);
  const day = new THREE.Color().setRGB(1, 1, 1);
  const light = new THREE.Color();
  const { lerp, smoothstep: step, clamp } = THREE.MathUtils;

  /** Points the camera at (x, y), showing `view` pixels of the painting's height */
  const frame = (focusX: number, focusY: number, view: number) => {
    const across = view * aspect;
    const x = clamp(focusX + eased.x * 14, across / 2, WIDTH - across / 2);
    const y = clamp(focusY - eased.y * 10, view / 2, HEIGHT - view / 2);
    camera.left = x - across / 2;
    camera.right = x + across / 2;
    camera.top = Y(y) + view / 2;
    camera.bottom = Y(y) - view / 2;
    camera.updateProjectionMatrix();
  };

  /** `ride` is set between two stops: how dark the fade is, and how far along the journey */
  const renderInside = (t: number, seconds: number, ride?: { shade: number; distance: number }) => {
    const full = Math.min(HEIGHT, WIDTH / aspect);
    const settle = step(t, 1.8, 2);
    const tall = aspect < 1;
    // The train's sway, felt as a slight drift of the whole carriage
    frame(
      (tall ? TABLE.x + 90 : WIDTH / 2) + Math.sin(seconds * 1.1) * 3,
      HEIGHT / 2 + Math.sin(seconds * 2.7) * 2,
      full * lerp(0.9, 0.98, settle)
    );
    lamp.material.opacity = 0.28 + Math.sin(seconds * 2.1) * 0.03 + Math.sin(seconds * 17) * 0.012;
    for (const light of passing) {
      // Between stops the lights outside rush past with the scroll
      const life = (seconds * light.speed + light.phase + (ride?.distance ?? 0) * (1 + light.speed * 4)) % 1;
      light.mesh.position.set(lerp(PANE.right - 20, PANE.left + 20, life), Y(light.height), 0);
      light.material.opacity = Math.sin(life * Math.PI) * 0.8;
    }
    for (let i = 0; i < STREAKS; i++) {
      const height = PANE.bottom - PANE.top - 30;
      const fallen = ((i * 97.3 + seconds * (260 + (i % 5) * 60)) % height) + PANE.top;
      const x = PANE.left + 30 + ((i * 211.7) % (PANE.right - PANE.left - 40));
      streakPositions.set([x, Y(fallen), 0, x - 9, Y(fallen + 24), 0], i * 6);
    }
    streakGeometry.attributes.position.needsUpdate = true;
    shade.material.opacity = ride ? ride.shade : Math.max(1 - settle, step(t, 2.3, 2.5));
    renderer.render(inside, camera);
  };

  const renderStation = (t: number, seconds: number) => {
    // Between two stops the train pulls out, the ride is seen from inside, then it draws into the next platform
    const between = t > 3 && t < 10;
    const part = between ? t - Math.floor(t) : 0;
    if (between && part > 0.34 && part < 0.66) {
      // off stage: line the train up for the side it will next be seen from
      service.station = part < 0.5 ? -1 : 1;
      const shade = Math.max(1 - step(part, 0.34, 0.42), step(part, 0.58, 0.66));
      return renderInside(2, seconds, { shade, distance: t * 3 });
    }
    // The train leaves as you move on, and pulls in at the next stop
    const leaving = between && part > 0.1 && part < 0.5;
    service.station = drive(service.station, leaving ? -1 : 0);
    calling.move(service.station, 1);
    const full = Math.min(HEIGHT, WIDTH / aspect);
    const tall = aspect < 1;
    frame(tall ? FACE.x : 1080, tall ? HEIGHT / 2 : 560, full * (tall ? 1 : 0.94));
    board.show(Math.round(t) - 3, seconds);
    lamps.forEach((lamp, i) => {
      lamp.material.opacity = 0.3 + Math.sin(seconds * 2.3 + i * 4) * 0.04 + Math.sin(seconds * 13 + i) * 0.014;
    });
    for (const { mesh, material, x, y, phase } of fog) {
      const life = (seconds * 0.09 + phase) % 1;
      mesh.position.set(x + life * 80, Y(y) + life * 90, 0);
      mesh.scale.setScalar(0.4 + life);
      material.opacity = Math.sin(life * Math.PI) * 0.14;
    }
    const fade = between ? (part < 0.5 ? step(part, 0.2, 0.34) : 1 - step(part, 0.66, 0.8)) : 0;
    dusk.material.opacity = Math.max(1 - step(t, 2.5, 2.75), fade);
    renderer.render(halt, camera);
  };

  const renderArrival = (t: number, seconds: number) => {
    const full = Math.min(HEIGHT, WIDTH / aspect);
    const tall = aspect < 1;
    // The station night dissolves into the same sky, then the sun comes up as you scroll
    const fade = step(t, 10.3, 10.45);
    const rise = THREE.MathUtils.clamp((t - 10.45) / 0.53, 0, 1);
    if (rise < 0.5) light.lerpColors(night, blush, rise * 2);
    else light.lerpColors(blush, day, rise * 2 - 1);
    sky.material.color.copy(light);
    sky.material.opacity = fade;
    const walk = step(t, 10.55, 11);
    // Once the student is off, the train pulls out
    service.dawn = drive(service.dawn, t > 10.72 ? -1 : 0);
    const gone = -service.dawn;
    train.material.color.copy(light);
    train.move(service.dawn, fade);
    front.material.color.copy(light);
    front.material.opacity = fade;
    const feetX = lerp(ALIGHT.x, ONWARD.x, walk);
    const feetY = lerp(ALIGHT.y, ONWARD.y, walk);
    const scale = (feetY - SUNRISE.horizon) / (START.y - HORIZON + 30);
    frame(
      lerp(tall ? FACE.x : 1080, tall ? feetX - 40 : WIDTH / 2, rise),
      lerp(tall ? HEIGHT / 2 : 560, HEIGHT / 2, rise),
      full * (tall ? 1 : lerp(0.94, 0.97, rise))
    );

    // Stops on a frame with both feet down
    const frameNumber = walk > 0.995 ? 7 : Math.floor(walk * LOOPS * SHEET.frames) % SHEET.frames;
    sheet.offset.set(
      (frameNumber % SHEET.columns) / SHEET.columns,
      1 - (Math.floor(frameNumber / SHEET.columns) + 1) / SHEET.rows
    );
    for (const { mesh, material, mirror } of arriving) {
      mesh.position.set(feetX, Y(feetY), 0);
      mesh.scale.set(-scale, scale * mirror, 1);
      material.color.copy(light);
      material.opacity = step(t, 10.45, 10.55) * (mirror > 0 ? 1 : 0.22);
    }
    sun.mesh.position.y = Y(lerp(690, SUNRISE.y - 25, rise));
    sun.mesh.scale.setScalar(lerp(0.45, 1.15, rise));
    sun.material.opacity = fade * (rise * 0.42 + Math.sin(seconds * 0.7) * 0.03 * rise);
    for (const { mesh, material, x, y, phase } of haze) {
      const life = (seconds * 0.09 + phase) % 1;
      mesh.position.set(x + life * 80, Y(y) + life * 90, 0);
      mesh.scale.setScalar(0.4 + life);
      material.opacity = Math.sin(life * Math.PI) * 0.14 * fade * (1 - step(gone, 0, 0.35));
    }
    if (fade < 1) {
      renderer.render(halt, camera);
      renderer.autoClear = false;
      renderer.render(morning, camera);
      renderer.autoClear = true;
    } else {
      renderer.render(morning, camera);
    }
  };

  return {
    point(x, y) {
      pointer.set(x, y);
    },
    boardBox() {
      const part = travelled % 1;
      const moving = travelled > 3 && travelled < 10 && part > 0.2 && part < 0.8;
      if (travelled < 2.75 || travelled > 10.3 || moving) return null;
      const across = camera.right - camera.left;
      const down = camera.top - camera.bottom;
      return {
        left: ((FACE.x - FACE.width / 2 - camera.left) / across) * screen.width,
        top: ((camera.top - Y(FACE.y - FACE.height / 2)) / down) * screen.height,
        width: (FACE.width / across) * screen.width,
        height: (FACE.height / down) * screen.height,
      };
    },
    render(travel) {
      const t = clamp(travel, 0, 11);
      const seconds = performance.now() / 1000;
      eased.lerp(pointer, 0.05);
      travelled = t;
      elapsed = Math.min(0.1, Math.max(0, seconds - previous));
      previous = seconds;
      if (t < 2.5) service.station = 1;
      if (t < 10.3) service.dawn = 0;
      if (t >= 10.3) return renderArrival(t, seconds);
      if (t >= 2.5) return renderStation(t, seconds);
      if (t >= 1.8) return renderInside(t, seconds);

      // Walk: feet move along the platform and the figure shrinks with distance
      const walk = step(t, 0.15, 1.35);
      // On phones the caption covers the bottom, so the walk starts further up the platform
      const startY = aspect < 1 ? 885 : START.y;
      const feetX = lerp(START.x, BOARD.x, walk);
      const feetY = lerp(startY, BOARD.y, walk);
      walker.position.set(feetX + eased.x * 6, Y(feetY), 0);
      walker.scale.setScalar((feetY - HORIZON) / (START.y - HORIZON));
      const here = 1 - step(t, 1.3, 1.6);
      const moving = walk > 0.002;
      walkerMaterial.opacity = moving ? 0 : here;

      // Legs move only as you scroll: the frame follows the distance covered
      const frameNumber = Math.floor(walk * LOOPS * SHEET.frames) % SHEET.frames;
      sheet.offset.set(
        (frameNumber % SHEET.columns) / SHEET.columns,
        1 - (Math.floor(frameNumber / SHEET.columns) + 1) / SHEET.rows
      );
      for (const figure of steppers) {
        const scale = walker.scale.x;
        figure.position.copy(walker.position);
        figure.scale.set(scale, scale * figure.userData.mirror, 1);
        (figure.material as THREE.MeshBasicMaterial).opacity = moving ? here * figure.userData.opacity : 0;
      }

      // Camera: cover the screen, then close in on the door
      const full = Math.min(HEIGHT, WIDTH / aspect);
      const view = lerp(lerp(full * 0.98, full * 0.8, step(t, 0.1, 1.1)), full * 0.34, step(t, 1.2, 1.95));
      const tall = aspect < 1;
      const focusX = lerp(lerp(tall ? START.x + 40 : WIDTH / 2, tall ? BOARD.x - 40 : 1180, step(t, 0.1, 1.1)), DOOR.x, step(t, 1.2, 1.9));
      const focusY = lerp(lerp(HEIGHT / 2, 650, step(t, 0.1, 1.1)), DOOR.y, step(t, 1.2, 1.9));
      frame(focusX, focusY, view);

      glows.forEach((glow, i) => {
        const flicker = 0.34 + Math.sin(seconds * 2.3 + i * 4) * 0.04 + Math.sin(seconds * 13 + i) * 0.015;
        (glow.material as THREE.MeshBasicMaterial).opacity = i === 8 ? 0.22 + step(t, 1.2, 1.8) * 0.75 : flicker;
      });
      for (const { puff, x: px, y: py, phase } of puffs) {
        const life = (seconds * 0.11 + phase) % 1;
        puff.position.set(px + life * 70, Y(py) + life * 120, 0);
        puff.scale.setScalar(0.4 + life);
        (puff.material as THREE.MeshBasicMaterial).opacity = Math.sin(life * Math.PI) * 0.16;
      }
      for (const { ring, phase } of ripples) {
        const life = (seconds * 0.8 + phase) % 1;
        ring.scale.set(4 + life * 30, (4 + life * 30) * 0.28, 1);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - life) * 0.3;
      }
      drops.forEach((drop, i) => {
        const speed = drop.near ? 1500 : 950;
        const length = drop.near ? 46 : 26;
        const fallen = (drop.y + seconds * speed) % (HEIGHT + 60);
        const dx = drop.x - fallen * 0.16;
        positions.set([dx, Y(fallen), 0, dx - length * 0.16, Y(fallen + length), 0], i * 6);
      });
      rainGeometry.attributes.position.needsUpdate = true;
      veilMaterial.opacity = step(t, 1.55, 1.8);

      renderer.render(scene, camera);
    },
    resize(width, height) {
      renderer.setSize(width, height, false);
      screen = { width, height };
      aspect = width / height;
    },
    dispose() {
      [scene, inside, halt, morning].forEach(root => root.traverse(child => {
        if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
          child.geometry.dispose();
          (child.material as THREE.Material).dispose();
        }
      }));
      [platform, student, compartment, sheet, station, stationTrain, stationFront, dawn, dawnTrain, dawnFront, warm, mist].forEach(texture => texture.dispose());
      board.dispose();
      renderer.dispose();
    },
  };
}
