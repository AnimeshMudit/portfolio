import * as THREE from 'three';
import { createBoard } from './board';
import { createCoaches } from './coaches';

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
/** The goodbye: the walk away down the station platform, and where the sun comes up */
/**
 * Getting off, the entrance in reverse: out of the light of the nearest open door, down onto the
 * platform, then across to where the walk turns away
 */
const EXIT = { x: 1895, y: 850 };
const STEP_DOWN = { x: 1780, y: 935 };
const PLATFORM = { x: 900, y: 872 };
/** Where the platform and rails meet in the distance */
const VANISH = { x: 575 };
const SUNRISE = { x: 560, y: 570, horizon: 600 };
/** Metres the train runs: pulling out, and drawing in from behind the camera */
const DEPART = 80;
const ARRIVE = 172;
/** However hard you scroll, the train never goes faster than this (metres a second) */
const TOP_SPEED = 42;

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
  const [platform, student, compartment, sheet, station, carriageNight, stationFront] = await Promise.all(
    ['/train/platform.webp', '/train/student.webp', '/train/compartment.webp', '/train/walk.webp', '/train/station-empty.webp', '/train/carriage-night.webp', '/train/station-front.webp'].map(url => loader.loadAsync(url))
  );

  const renderer = new THREE.WebGLRenderer({ canvas });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.autoClear = false; // each frame is built up in layers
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
  // the train runs between the platform painting and everything that stands in front of it
  const calling = createCoaches(carriageNight, [0.36, 0.43, 0.54], 5);
  const haltFront = new THREE.Scene();
  const haltBack = halt.children[0];
  place(WIDTH, HEIGHT, WIDTH / 2, HEIGHT / 2, { map: stationFront }, 0.8);
  place(FACE.width, FACE.height, FACE.x, FACE.y, { map: board.texture }, 1);
  const lamps = STATION_LAMPS.map(([x, y, r]) =>
    place(r * 2, r * 2, x, y, { map: warm, blending: THREE.AdditiveBlending, opacity: 0.3 }, 2)
  );
  const fog = [[190, 830], [1310, 700]].flatMap(([x, y], source) =>
    Array.from({ length: 4 }, (_, i) => ({ ...place(150, 150, x, y, { map: mist, opacity: 0 }, 3), x, y, phase: i / 4 + source * 0.2 }))
  );
  const dusk = place(WIDTH * 2, HEIGHT * 2, WIDTH / 2, HEIGHT / 2, { color: 0x0d0a0c }, 4);
  haltFront.add(...halt.children.filter(child => child !== haltBack));

  // ---- journey's end: the sun comes up on this same platform, and the student walks away ----
  const uniforms = { rise: { value: 0 }, sun: { value: new THREE.Vector2(SUNRISE.x / WIDTH, 1 - SUNRISE.y / HEIGHT) } };
  /** The painting itself, relit: untouched at night, warming outwards from the horizon */
  const relit = (map: THREE.Texture, sky: number) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: { ...uniforms, map: { value: map }, sky: { value: sky } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform sampler2D map;
        uniform float rise;
        uniform float sky;
        uniform vec2 sun;
        varying vec2 vUv;
        void main() {
          vec4 paint = texture2D(map, vUv);
          float lum = dot(paint.rgb, vec3(0.3, 0.59, 0.11));
          vec2 away = (vUv - sun) * vec2(1.78, 1.0);
          float lit = smoothstep(0.0, 1.0, clamp(rise * 2.0 - length(away) * 0.6, 0.0, 1.0));
          vec3 day = pow(paint.rgb, vec3(0.82)) * vec3(1.42, 1.18, 0.98) + vec3(0.05, 0.02, 0.0);
          // open sky: above the horizon and paler than the trees and timber
          float open = sky * smoothstep(sun.y - 0.03, sun.y + 0.08, vUv.y) * smoothstep(0.2, 0.36, lum);
          float height = clamp((vUv.y - sun.y) / (1.0 - sun.y), 0.0, 1.0);
          vec3 heaven = mix(vec3(1.0, 0.76, 0.46), vec3(0.95, 0.64, 0.6), smoothstep(0.0, 0.4, height));
          heaven = mix(heaven, vec3(0.6, 0.71, 0.9), smoothstep(0.35, 0.95, height));
          day = mix(day, heaven * (0.62 + lum * 0.95), open);
          vec3 colour = mix(paint.rgb, day, lit);
          float near = dot(away, away);
          float behind = smoothstep(0.2, 0.36, lum) * sky;
          colour += rise * behind * (vec3(1.0, 0.72, 0.36) * exp(-near * 26.0) * 0.55 + vec3(1.0, 0.93, 0.75) * exp(-near * 700.0));
          gl_FragColor = vec4(colour, paint.a);
        }`,
    });
  for (const [mesh, map, sky] of [[haltBack, station, 1], [haltFront.children[0], stationFront, 0]] as const) {
    const painted = mesh as THREE.Mesh<THREE.PlaneGeometry, THREE.Material>;
    painted.material.dispose();
    painted.material = relit(map, sky);
  }
  const doorLight = place(620, 620, EXIT.x, EXIT.y - 190, { map: warm, blending: THREE.AdditiveBlending, opacity: 0 }, 0.7);
  haltFront.add(doorLight.mesh);
  // The walking frames, mirrored so the student heads away towards the light
  const leaving = [1, -0.8].map(mirror => {
    const figure = place(SHEET.width * SIZE, SHEET.height * SIZE, 0, 0, { map: sheet, color: 0xc9cce0, side: THREE.DoubleSide }, 0.75);
    figure.mesh.geometry.translate(0, (SHEET.height / 2 - SHEET.ground) * SIZE, 0);
    haltFront.add(figure.mesh);
    return { ...figure, mirror };
  });

  const pointer = new THREE.Vector2();
  const eased = new THREE.Vector2();
  let aspect = 16 / 9;
  let screen = { width: 0, height: 0 };
  let travelled = 0;
  let stationAlong = NaN;
  let sunrise = 10;
  let elapsed = 0;
  let previous = 0;
  /** Follows where the scroll says the train should be, smoothly and no faster than a train */
  const follow = (at: number, to: number) => {
    if (Number.isNaN(at)) return to;
    const most = TOP_SPEED * elapsed;
    return at + THREE.MathUtils.clamp((to - at) * (1 - Math.exp(-elapsed / 0.3)), -most, most);
  };
  const night = new THREE.Color().setRGB(1, 1, 1);
  const morningLight = new THREE.Color().setRGB(1.45, 1.15, 0.92);
  const figureNight = new THREE.Color(0xc9cce0);
  const figureMorning = new THREE.Color(0xf2ddd0);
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

  /** The painted background, the 3D train, then whatever stands in front of it */
  const layers = (back: THREE.Scene, train: ReturnType<typeof createCoaches>, fore: THREE.Scene, along: number, tint: THREE.Color, opacity: number) => {
    renderer.clear();
    renderer.render(back, camera);
    train.render(renderer, camera, along, tint, opacity);
    renderer.clearDepth();
    renderer.render(fore, camera);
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
    renderer.clear();
    renderer.render(inside, camera);
  };

  const renderStation = (t: number, seconds: number) => {
    // Between two stops the train pulls out, the ride is seen from inside, then it draws into the next platform
    const between = t > 3 && t < 10;
    const part = between ? t - Math.floor(t) : 0;
    if (between && part > 0.27 && part < 0.73) {
      // the cabin stays dim behind the project's diagram
      const shade = Math.max(0.5, 1 - step(part, 0.27, 0.32), step(part, 0.68, 0.73));
      // out of sight: wait on the side the train will next be seen from
      stationAlong = part < 0.5 ? DEPART : -ARRIVE;
      return renderInside(2, seconds, { shade, distance: t * 3 });
    }
    // Every metre of the train's run is tied to the scroll: away from this stop, then into the next
    const pulling = step(part, 0.03, 0.27);
    const drawing = THREE.MathUtils.clamp((part - 0.72) / 0.26, 0, 1);
    const target = !between
      ? t < 3 ? -ARRIVE * (1 - step(t, 2.55, 3)) : 0
      : part < 0.5
        ? DEPART * pulling * pulling
        : -ARRIVE * (1 - drawing) ** 2; // brakes as it comes in
    stationAlong = follow(stationAlong, target);
    const full = Math.min(HEIGHT, WIDTH / aspect);
    const tall = aspect < 1;
    // On a phone the board hides the track, so the view turns to watch the train go and come
    const watching = !tall ? 0 : !between ? (t < 3 ? 1 - step(t, 2.85, 3) : 0) : part < 0.5 ? step(part, 0, 0.1) : 1 - step(part, 0.87, 1);
    // The goodbye: the board says thank you, then the student walks off as the day breaks
    const rise = clamp((t - 10.2) / 0.75, 0, 1);
    // Out of the doorway's light, across behind the post and bench, then away until the page ends
    const out = clamp((t - 10.08) / 0.12, 0, 1);
    const across = clamp((t - 10.2) / 0.28, 0, 1);
    const going = clamp((t - 10.48) / 0.52, 0, 1);
    /** A figure's size at a given depth on the platform */
    const sized = (y: number) => (y - SUNRISE.horizon) / (START.y - HORIZON + 30);
    let feetX = lerp(EXIT.x, STEP_DOWN.x, out);
    let feetY = lerp(EXIT.y, STEP_DOWN.y, out);
    if (across > 0) {
      feetX = lerp(STEP_DOWN.x, PLATFORM.x, across);
      feetY = lerp(STEP_DOWN.y, PLATFORM.y, across);
    }
    let scale = sized(feetY);
    if (going > 0) {
      const drop = lerp(PLATFORM.y - SUNRISE.horizon, 35, going);
      feetX = VANISH.x + drop * lerp((PLATFORM.x - VANISH.x) / (PLATFORM.y - SUNRISE.horizon), 0.9, going);
      feetY = SUNRISE.horizon + drop;
      scale = sized(feetY);
    }
    // the camera closes on the door as it did going in, and draws back as the student leaves
    const close = step(t, 10, 10.12) * (1 - step(t, 10.24, 10.5));
    doorLight.material.opacity = 0.75 * step(t, 10.02, 10.1) * (1 - step(t, 10.18, 10.32));
    uniforms.rise.value = rise;
    light.lerpColors(night, morningLight, rise);
    // on a phone the board comes first, then the view goes with the student
    const following = tall ? step(t, 10, 10.1) : 0;
    frame(
      tall ? lerp(lerp(FACE.x, 900, watching), feetX + 40, following) : lerp(1080, 1640, close),
      tall ? HEIGHT / 2 : lerp(560, 720, close),
      full * (tall ? 1 : 0.94) * lerp(1, 0.62, close)
    );
    board.show(t > 10.15 ? 8 : Math.min(7, Math.round(t) - 3), seconds);

    const stride = out * 0.7 + across * 4 + going * 5;
    const frameNumber = Math.floor(stride * SHEET.frames) % SHEET.frames;
    sheet.offset.set(
      (frameNumber % SHEET.columns) / SHEET.columns,
      1 - (Math.floor(frameNumber / SHEET.columns) + 1) / SHEET.rows
    );
    for (const { mesh, material, mirror } of leaving) {
      mesh.position.set(feetX, Y(feetY), 0);
      mesh.scale.set(-scale, scale * mirror, 1);
      material.color.lerpColors(figureNight, figureMorning, rise);
      // gone into the light only as the scroll ends
      material.opacity = step(t, 10.08, 10.18) * (1 - step(going, 0.9, 1)) * (mirror > 0 ? 1 : 0.22 * out);
    }
    lamps.forEach((lamp, i) => {
      lamp.material.opacity = (0.3 + Math.sin(seconds * 2.3 + i * 4) * 0.04 + Math.sin(seconds * 13 + i) * 0.014) * (1 - rise * 0.85);
    });
    for (const { mesh, material, x, y, phase } of fog) {
      const life = (seconds * 0.09 + phase) % 1;
      mesh.position.set(x + life * 80, Y(y) + life * 90, 0);
      mesh.scale.setScalar(0.4 + life);
      material.opacity = Math.sin(life * Math.PI) * 0.14;
    }
    const fade = between ? (part < 0.5 ? step(part, 0.2, 0.27) : 1 - step(part, 0.73, 0.8)) : 0;
    dusk.material.opacity = Math.max(1 - step(t, 2.5, 2.75), fade);
    layers(halt, calling, haltFront, stationAlong, light, 1);
  };

  return {
    point(x, y) {
      pointer.set(x, y);
    },
    boardBox() {
      const part = travelled % 1;
      const moving = travelled > 3 && travelled < 10 && part > 0.2 && part < 0.8;
      if (travelled < 2.75 || travelled > 10.1 || moving) return null;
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
      const asked = clamp(travel, 0, 11);
      const seconds = performance.now() / 1000;
      eased.lerp(pointer, 0.05);
      elapsed = Math.min(0.1, Math.max(0, seconds - previous));
      previous = seconds;
      // However hard you scroll, the sun takes its time: the last chapter plays at its own top speed
      sunrise = asked < 10 ? 10 : sunrise + clamp(asked - sunrise, -0.6 * elapsed, 0.16 * elapsed);
      const t = asked < 10 ? asked : sunrise;
      travelled = t;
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

      renderer.clear();
      renderer.render(scene, camera);
    },
    resize(width, height) {
      renderer.setSize(width, height, false);
      screen = { width, height };
      aspect = width / height;
    },
    dispose() {
      [scene, inside, halt, haltFront].forEach(root => root.traverse(child => {
        if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
          child.geometry.dispose();
          (child.material as THREE.Material).dispose();
        }
      }));
      [platform, student, compartment, sheet, station, carriageNight, stationFront, warm, mist].forEach(texture => texture.dispose());
      calling.dispose();
      board.dispose();
      renderer.dispose();
    },
  };
}
