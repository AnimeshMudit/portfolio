import * as THREE from 'three';

/**
 * Procedural ink-wash world for the scroll story: a gate, then one stop per chapter of the journey.
 * The geometry is built in code; a Blender .glb can replace any group later.
 */

const PAPER = 0xf5f5f5;
const INK = 0x111111;
const SAKURA = new THREE.Color(0xe9989d);
const UNLIT = new THREE.Color(0xd8d8d8);

/** Chapters in the order of journey.ts; the gate sits at depth 0 */
const AT = {
  intro: 0, childhood: 1, firstBuild: 2, gate: 3, footing: 4, huddle: 5, news: 6,
  raahat: 7, setu: 8, rezolve: 9, crafty: 10, ideapad: 11, today: 12, horizon: 13,
};
const depth = (index: number) => (AT.gate - index) * 28;

/** Sky colour at each chapter: lamplight, misty dawn, clear day, evening, then sunrise */
const SKY = [
  0xf4ece4, 0xf2e7da, 0xf1ebe6, 0xf1e3e1, 0xf1eded, 0xf3eeee, 0xf5f5f5, 0xf5f5f5,
  0xf4f2ee, 0xf3eee6, 0xf2e6d8, 0xd9d3da, 0xb9b4c4, 0xf6d0c4,
].map(color => new THREE.Color(color));

export interface InkScene {
  /** travel is the chapter index, with fractions between chapters */
  render: (travel: number) => void;
  /** pointer position, -1 to 1 on both axes */
  point: (x: number, y: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

export function createInkScene(canvas: HTMLCanvasElement): InkScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAPER);
  scene.fog = new THREE.Fog(PAPER, 14, 60);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 160);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x777777, 2.2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.1);
  sun.position.set(-6, 10, 4);
  scene.add(sun);

  const inkLine = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.55 });
  const wash = (color: number) => new THREE.MeshLambertMaterial({ color, flatShading: true });
  const dark = wash(0x2a2a2a);
  const mid = wash(0x8d8d8d);
  const pale = wash(0xcfcfcf);

  /** A solid with its edges drawn in ink. */
  function shape(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = scene,
    outline = true
  ) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    if (outline) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 20), inkLine));
    parent.add(mesh);
    return mesh;
  }

  // Ground and stepping stones
  const ground = shape(new THREE.PlaneGeometry(220, 520), wash(0xe6e6e6), 0, 0, -120, scene, false);
  ground.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 264; i++) {
    const z = 94 - i * 1.45;
    const stone = shape(
      new THREE.CylinderGeometry(0.55, 0.62, 0.12, 7),
      pale,
      Math.sin(i * 0.9) * 0.45 - (z < -12 ? 0.6 : 0),
      0.06,
      z
    );
    stone.rotation.y = i * 1.7;
  }

  // Gate
  const gate = new THREE.Group();
  for (const side of [-1, 1]) {
    shape(new THREE.CylinderGeometry(0.22, 0.28, 4.6, 8), dark, side * 2.1, 2.3, 0, gate);
  }
  shape(new THREE.BoxGeometry(6.4, 0.34, 0.7), dark, 0, 4.75, 0, gate);
  shape(new THREE.BoxGeometry(5.2, 0.24, 0.45), dark, 0, 3.85, 0, gate);
  shape(new THREE.BoxGeometry(0.4, 0.7, 0.3), dark, 0, 4.3, 0, gate);
  scene.add(gate);

  // Mountains and pines, placed deterministically so every visit looks the same
  const peaks: [number, number, number, number][] = [
    [-33, 6, 12, 13], [32, 30, 13, 12], [-34, -52, 13, 14], [31, -46, 12, 11], [-36, -96, 15, 18], [34, -104, 14, 16],
    [-30, -150, 14, 13], [32, -156, 13, 12], [-33, -200, 13, 15], [35, -215, 15, 13], [-34, -252, 14, 17],
    [-22, -318, 18, 22], [22, -320, 17, 19],
  ];
  for (const [x, z, radius, height] of peaks) {
    shape(new THREE.ConeGeometry(radius, height, 7), mid, x, height / 2 - 0.4, z, scene, false);
  }
  for (let i = 0; i < 290; i++) {
    const side = i % 2 ? 1 : -1;
    const x = side * (8.5 + ((i * 37) % 13));
    const z = 96 - ((i * 53) % 379);
    const height = 1.6 + ((i * 29) % 17) / 10;
    shape(new THREE.ConeGeometry(height * 0.32, height, 6), i % 3 ? mid : dark, x, height / 2, z, scene, false);
  }

  // Rezolve: a watchtower with one lantern per agent
  const tower = new THREE.Group();
  tower.position.set(2.6, 0, depth(AT.rezolve));
  for (let level = 0; level < 4; level++) {
    const width = 3 - level * 0.4;
    shape(new THREE.BoxGeometry(width, 1.45, width), pale, 0, 0.75 + level * 1.75, 0, tower);
    const roof = shape(new THREE.ConeGeometry(width * 0.95, 0.5, 4), dark, 0, 1.72 + level * 1.75, 0, tower);
    roof.rotation.y = Math.PI / 4;
  }
  scene.add(tower);

  const lanterns = [0, 1, 2, 3].map(i => {
    const material = new THREE.MeshBasicMaterial({ color: UNLIT.clone(), fog: false });
    const x = -2.4 + i * 1.15;
    const y = 2 + i * 0.55;
    shape(new THREE.CylinderGeometry(0.03, 0.03, y, 5), dark, x, y / 2, depth(AT.rezolve) + 3.5, scene, false);
    shape(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 8), material, x, y + 0.3, depth(AT.rezolve) + 3.5);
    return material;
  });

  // Each later stop sits to the right of the path, leaving the left side for its card
  const stop = (z: number) => {
    const group = new THREE.Group();
    group.position.set(2.6, 0, z);
    scene.add(group);
    return group;
  };
  const rose = new THREE.MeshLambertMaterial({ color: SAKURA, flatShading: true });
  const glow = () => new THREE.MeshBasicMaterial({ color: UNLIT.clone(), fog: false });
  const ease = THREE.MathUtils.smoothstep;

  // RAAHAT: a quiet garden with a pond, a blossom tree and one watchful lamp
  const garden = stop(depth(AT.raahat));
  shape(new THREE.CylinderGeometry(3.4, 3.4, 0.08, 40), wash(0xbdbdbd), 0, 0.05, 0, garden);
  const ripples = [0.7, 1.5, 2.3].map(radius => {
    const ring = shape(new THREE.TorusGeometry(radius, 0.025, 6, 64), dark, 0, 0.12, 0, garden, false);
    ring.rotation.x = Math.PI / 2;
    return ring;
  });
  shape(new THREE.CylinderGeometry(0.16, 0.3, 3.2, 6), dark, 2.6, 1.6, -2.4, garden);
  for (let i = 0; i < 14; i++) {
    const angle = i * 2.4;
    const reach = 0.35 + (i % 4) * 0.36;
    shape(
      new THREE.IcosahedronGeometry(0.62 - (i % 3) * 0.1, 0),
      rose,
      2.6 + Math.cos(angle) * reach,
      3.3 + (i % 5) * 0.24,
      -2.4 + Math.sin(angle) * reach,
      garden
    );
  }
  for (const [x, z, size] of [[-3, -1.6, 0.6], [-3.4, -0.5, 0.35], [3.2, 1.4, 0.45]]) {
    shape(new THREE.DodecahedronGeometry(size), mid, x, size * 0.6, z, garden);
  }
  shape(new THREE.CylinderGeometry(0.12, 0.18, 1.4, 6), dark, -1.9, 0.7, 1.8, garden);
  const lamp = glow();
  shape(new THREE.BoxGeometry(0.55, 0.5, 0.55), lamp, -1.9, 1.65, 1.8, garden);
  shape(new THREE.ConeGeometry(0.55, 0.35, 4), dark, -1.9, 2.1, 1.8, garden).rotation.y = Math.PI / 4;

  // SETU: a valley of houses; the route draws from the nearest volunteer to the report
  const valley = stop(depth(AT.setu));
  for (const [x, z] of [[-1.9, -2.8], [0.2, -3.6], [2.4, -2.8], [3.6, -0.4], [2.9, 2.2], [1.3, -2.3]]) {
    shape(new THREE.BoxGeometry(0.9, 0.7, 0.9), pale, x, 0.35, z, valley);
    shape(new THREE.ConeGeometry(0.8, 0.6, 4), dark, x, 1, z, valley).rotation.y = Math.PI / 4;
  }
  const report = shape(new THREE.OctahedronGeometry(0.42), dark, 1.5, 1.5, -0.6, valley);
  const nearest = glow();
  const volunteers: [number, number, THREE.Material][] = [
    [-1.6, 0.9, nearest], [3, 1, mid], [-2.4, -1.4, mid],
  ];
  for (const [x, z, material] of volunteers) {
    shape(new THREE.CylinderGeometry(0.18, 0.26, 0.8, 8), material, x, 0.4, z, valley);
    shape(new THREE.SphereGeometry(0.24, 12, 8), material, x, 1.05, z, valley, false);
  }
  const route = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.6, 0.2, 0.9),
      new THREE.Vector3(-0.7, 0.2, -0.3),
      new THREE.Vector3(0.6, 0.2, 0.3),
      new THREE.Vector3(1.5, 0.2, -0.6),
    ]),
    60, 0.09, 6
  );
  shape(route, new THREE.MeshBasicMaterial({ color: SAKURA }), 0, 0, 0, valley, false);
  const routeLength = route.index!.count;

  // Crafty Mind Studio: a market stall whose goods hop onto the counter
  const stall = stop(depth(AT.crafty));
  for (const x of [-2.2, 2.2]) {
    for (const z of [-1, 1]) shape(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 6), dark, x, 1.6, z, stall);
  }
  for (let i = 0; i < 8; i++) {
    shape(new THREE.BoxGeometry(0.62, 0.14, 2.9), i % 2 ? pale : rose, -2.17 + i * 0.62, 3.3, 0, stall);
  }
  shape(new THREE.BoxGeometry(4.6, 1.1, 1.6), mid, 0, 0.55, 0.4, stall);
  const goods = [
    new THREE.BoxGeometry(0.55, 0.55, 0.55),
    new THREE.TorusGeometry(0.28, 0.12, 8, 18),
    new THREE.IcosahedronGeometry(0.34, 0),
    new THREE.CylinderGeometry(0.22, 0.32, 0.6, 8),
    new THREE.ConeGeometry(0.34, 0.6, 6),
  ].map((geometry, i) => shape(geometry, i % 2 ? rose : pale, -1.7 + i * 0.85, 1.45, 0.6, stall));

  // IdeaPad Control: a workbench, an open laptop with live graphs, and a gear
  const workshop = stop(depth(AT.ideapad));
  shape(new THREE.BoxGeometry(5, 0.22, 2.4), mid, 0, 1.1, 0, workshop);
  for (const x of [-2.2, 2.2]) {
    for (const z of [-0.9, 0.9]) shape(new THREE.BoxGeometry(0.18, 1, 0.18), dark, x, 0.5, z, workshop);
  }
  shape(new THREE.BoxGeometry(2.8, 0.12, 1.6), dark, 0, 1.27, 0.2, workshop);
  shape(new THREE.BoxGeometry(2.8, 1.8, 0.1), dark, 0, 2.2, -0.65, workshop);
  shape(new THREE.PlaneGeometry(2.55, 1.55), new THREE.MeshBasicMaterial({ color: PAPER }), 0, 2.2, -0.59, workshop);
  const bars = [0.5, 0.9, 0.65, 1.15, 0.8, 1].map((height, i) => {
    const geometry = new THREE.BoxGeometry(0.22, height, 0.04).translate(0, height / 2, 0);
    return shape(geometry, rose, -0.95 + i * 0.38, 1.52, -0.55, workshop);
  });
  const gear = new THREE.Group();
  gear.position.set(2.9, 3.2, -0.8);
  workshop.add(gear);
  shape(new THREE.TorusGeometry(0.62, 0.17, 8, 28), dark, 0, 0, 0, gear);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    shape(new THREE.BoxGeometry(0.26, 0.3, 0.26), dark, Math.cos(angle) * 0.85, Math.sin(angle) * 0.85, 0, gear)
      .rotation.z = angle;
  }

  const person = (parent: THREE.Object3D, x: number, z: number, size: number, material: THREE.Material) => {
    const figure = new THREE.Group();
    figure.position.set(x, 0, z);
    figure.scale.setScalar(size);
    parent.add(figure);
    shape(new THREE.CylinderGeometry(0.22, 0.36, 1.1, 8), material, 0, 0.55, 0, figure);
    shape(new THREE.SphereGeometry(0.3, 12, 8), material, 0, 1.45, 0, figure, false);
    return figure;
  };

  // Childhood: father and child at an opened-up computer, parts slotting into place
  const home = stop(depth(AT.childhood));
  shape(new THREE.BoxGeometry(4, 0.2, 2.2), mid, 0, 1, 0, home);
  for (const x of [-1.8, 1.8]) shape(new THREE.BoxGeometry(0.2, 0.9, 1.8), dark, x, 0.45, 0, home);
  shape(new THREE.BoxGeometry(2.4, 1.9, 0.16), dark, 0, 2.05, -0.5, home);
  shape(new THREE.BoxGeometry(2.1, 1.65, 0.06), pale, 0, 2.05, -0.39, home);
  const parts = [
    { geometry: new THREE.BoxGeometry(0.14, 1.1, 0.12), x: 0.45, y: 2.15 },
    { geometry: new THREE.BoxGeometry(0.14, 1.1, 0.12), x: 0.75, y: 2.15 },
    { geometry: new THREE.BoxGeometry(0.62, 0.62, 0.14), x: -0.4, y: 2.25 },
  ].map(part => ({ ...part, mesh: shape(part.geometry, rose, part.x, part.y, -0.3, home) }));
  person(home, -2.6, 0.9, 1.45, mid);
  person(home, 1.5, 1.8, 0.9, rose);

  // First build: a tower and monitor that come alive on arrival
  const build = stop(depth(AT.firstBuild));
  shape(new THREE.BoxGeometry(4.4, 0.2, 2), mid, 0, 1, 0, build);
  for (const x of [-2, 2]) shape(new THREE.BoxGeometry(0.2, 0.9, 1.6), dark, x, 0.45, 0, build);
  shape(new THREE.BoxGeometry(0.9, 1.9, 1.3), dark, 1.4, 2.05, 0, build);
  const power = glow();
  shape(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 16), power, 1.4, 2.7, 0.68, build).rotation.x = Math.PI / 2;
  shape(new THREE.BoxGeometry(2.3, 1.5, 0.12), dark, -0.6, 2.25, -0.2, build);
  shape(new THREE.BoxGeometry(0.2, 0.5, 0.2), dark, -0.6, 1.3, -0.2, build);
  const screen = glow();
  shape(new THREE.PlaneGeometry(2.06, 1.26), screen, -0.6, 2.25, -0.13, build);

  // Finding my feet: one person, loose articles, and project blocks that stack into steps
  const footing = stop(depth(AT.footing));
  person(footing, -1.8, 0.6, 1.2, rose);
  const articles = [0, 1, 2, 3].map(i =>
    shape(new THREE.BoxGeometry(0.85, 1.05, 0.05), pale, -2.2 + i * 0.65, 2.7 + (i % 2) * 0.55, -1, footing)
  );
  const steps = [1, 2, 3, 4].map(height => {
    const geometry = new THREE.BoxGeometry(0.85, height * 0.55, 1).translate(0, (height * 0.55) / 2, 0);
    return shape(geometry, height === 4 ? rose : mid, -0.7 + height * 0.9, 0, 0.2, footing);
  });

  // The Huddle: people gathered round a table under one roof
  const huddle = stop(depth(AT.huddle));
  shape(new THREE.CylinderGeometry(1.3, 1.3, 0.16, 20), mid, 0, 0.9, 0, huddle);
  shape(new THREE.CylinderGeometry(0.2, 0.3, 0.85, 8), dark, 0, 0.42, 0, huddle);
  const members = [0, 1, 2, 3].map(i => {
    const angle = (i / 4) * Math.PI * 2 + 0.5;
    return person(huddle, Math.cos(angle) * 2, Math.sin(angle) * 2, 1, i ? pale : rose);
  });
  for (const x of [-2.7, 2.7]) shape(new THREE.CylinderGeometry(0.1, 0.1, 3.4, 6), dark, x, 1.7, -1.8, huddle);
  shape(new THREE.ConeGeometry(3.6, 1.1, 4), dark, 0, 3.9, -1.2, huddle).rotation.y = Math.PI / 4;

  // News Aggregator: loose pages flying in and stacking on a desk
  const news = stop(depth(AT.news));
  shape(new THREE.BoxGeometry(2.6, 1, 1.6), mid, 0, 0.5, 0, news);
  const pages = Array.from({ length: 9 }, (_, i) =>
    shape(new THREE.BoxGeometry(1.5, 0.07, 1.05), i === 8 ? rose : pale, 0, 1.05 + i * 0.09, 0, news)
  );

  // Today: one stone for each part of the toolkit, circling a lamp
  const today = stop(depth(AT.today));
  const toolkit = new THREE.Group();
  toolkit.position.y = 2.6;
  today.add(toolkit);
  const tools = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const angle = (i / 7) * Math.PI * 2;
    return shape(
      new THREE.DodecahedronGeometry(0.42), i % 2 ? rose : pale,
      Math.cos(angle) * 2.3, Math.sin(angle) * 1.5, 0, toolkit
    );
  });
  const heart = glow();
  shape(new THREE.OctahedronGeometry(0.7), heart, 0, 0, 0, toolkit);

  // 2028: a last gate with the sun coming up behind it
  const horizon = stop(depth(AT.horizon));
  for (const x of [-1.7, 1.7]) shape(new THREE.CylinderGeometry(0.18, 0.24, 3.8, 8), dark, x, 1.9, 0, horizon);
  shape(new THREE.BoxGeometry(5.2, 0.3, 0.6), dark, 0, 3.95, 0, horizon);
  shape(new THREE.BoxGeometry(4.2, 0.2, 0.4), dark, 0, 3.2, 0, horizon);
  const sunrise = shape(
    new THREE.CircleGeometry(5, 48), new THREE.MeshBasicMaterial({ color: SAKURA, fog: false }),
    -2, -5, -26, horizon, false
  );

  // Sakura petals drift along the whole walk and scatter from the cursor
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, -0.5);
  petalShape.bezierCurveTo(0.45, -0.25, 0.42, 0.35, 0.12, 0.5);
  petalShape.lineTo(0, 0.36);
  petalShape.lineTo(-0.12, 0.5);
  petalShape.bezierCurveTo(-0.42, 0.35, -0.45, -0.25, 0, -0.5);
  const petalMesh = new THREE.InstancedMesh(
    new THREE.ShapeGeometry(petalShape, 6),
    new THREE.MeshBasicMaterial({ color: SAKURA, side: THREE.DoubleSide }),
    140
  );
  petalMesh.frustumCulled = false;
  scene.add(petalMesh);
  const petals = Array.from({ length: petalMesh.count }, (_, i) => ({
    x: (((i * 73) % 101) / 101 - 0.5) * 15,
    y: ((i * 37) % 97) / 97,
    z: -(((i * 59) % 89) / 89) * 34,
    size: 0.11 + ((i * 13) % 7) * 0.016,
    push: new THREE.Vector3(),
  }));
  const petal = new THREE.Object3D();

  const pointer = new THREE.Vector2(9, 9);
  const eased = new THREE.Vector2();
  const rest = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const hit = new THREE.Vector3();
  const away = new THREE.Vector3();

  // The camera stops short of each scene, then rises over it to reach the next
  const count = Object.keys(AT).length;
  // The opening view has no scene of its own: it looks down the path from further back
  const views = Array.from({ length: count }, (_, i) =>
    i === AT.intro
      ? new THREE.Vector3(0, 5, depth(AT.childhood) + 30)
      : i === AT.gate
        ? new THREE.Vector3(0, 2.6, 13)
        : new THREE.Vector3(-1, 3.6, depth(i) + 15)
  );
  const looks = views.map((_, i) =>
    i === AT.intro
      ? new THREE.Vector3(0, 2, depth(AT.childhood) - 6)
      : i === AT.gate
        ? new THREE.Vector3(0, 2.8, 0)
        : new THREE.Vector3(-2, 2.6, depth(i))
  );
  const legs: THREE.Curve<THREE.Vector3>[] = views.slice(1).map((next, i) =>
    i === AT.intro
      ? new THREE.LineCurve3(views[i], next)
      : i === AT.gate
      ? // Walk through the gate, not over it
        new THREE.CatmullRomCurve3([
          views[i],
          new THREE.Vector3(0, 2.4, 4),
          new THREE.Vector3(0, 2.2, -4),
          new THREE.Vector3(-1.2, 2.8, -11),
          next,
        ])
      : new THREE.QuadraticBezierCurve3(views[i], new THREE.Vector3(-4, 12, depth(i) + 1), next)
  );
  const look = new THREE.Vector3();

  return {
    point(x, y) {
      pointer.set(x, y);
    },
    render(position) {
      const travel = THREE.MathUtils.clamp(position, 0, legs.length);
      const seconds = performance.now() / 1000;
      const leg = Math.min(legs.length - 1, Math.floor(travel));
      const sky = scene.background as THREE.Color;
      sky.lerpColors(SKY[leg], SKY[leg + 1], travel - leg);
      scene.fog!.color.copy(sky);
      // Linger at each stop, then move on
      const along = ease(travel - leg, 0.08, 0.92);
      legs[leg].getPoint(along, camera.position);
      look.lerpVectors(looks[leg], looks[leg + 1], ease(along, 0.05, 0.85));
      camera.lookAt(look);
      /** 0 until the walk sets off towards a stop, 1 once it has arrived */
      const arrive = (index: number) => THREE.MathUtils.clamp(travel - index, 0, 1);

      camera.updateMatrixWorld();
      ray.setFromCamera(pointer, camera);
      const hovering = pointer.x <= 1;
      petals.forEach((item, i) => {
        petal.position.set(
          item.x + Math.sin(seconds * 0.6 + i) * 0.5,
          6.5 - ((item.y * 6.5 + seconds * (0.22 + (i % 5) * 0.04)) % 6.5),
          // Wrap the petals so some are always ahead of the camera
          camera.position.z - 2 - THREE.MathUtils.euclideanModulo(camera.position.z - item.z, 34)
        );
        // Push away from the line under the cursor, at whatever depth the petal is
        ray.ray.closestPointToPoint(petal.position, hit);
        away.copy(petal.position).sub(hit);
        const near = hovering ? Math.max(0, 1 - away.length() / 1.6) : 0;
        item.push.lerp(away.setLength(near * 1.5), 0.08);
        petal.position.add(item.push);
        petal.rotation.set(seconds * 0.7 + i, seconds * 0.5 + i * 2, i);
        petal.scale.setScalar(item.size * 1.6);
        petal.updateMatrix();
        petalMesh.setMatrixAt(i, petal.matrix);
      });
      petalMesh.instanceMatrix.needsUpdate = true;

      // The view leans gently towards the cursor
      eased.lerp(pointer.x > 2 ? rest : pointer, 0.05);
      camera.rotateY(-eased.x * 0.025);
      camera.rotateX(eased.y * 0.018);
      // On tall screens the card sits below, so there is no need to leave room beside it
      // The gate is centred; every other scene sits to the right
      if (camera.aspect < 1) camera.rotateY(-0.17 * Math.min(1, Math.abs(travel - AT.gate)));

      lanterns.forEach((material, i) => {
        const start = 0.6 + i * 0.09;
        material.color.lerpColors(UNLIT, SAKURA, ease(arrive(AT.rezolve - 1), start, start + 0.07));
      });
      lamp.color.lerpColors(UNLIT, SAKURA, ease(arrive(AT.raahat - 1), 0.7, 0.95));
      ripples.forEach((ring, i) => ring.scale.setScalar(1 + Math.sin(seconds * 1.4 - i * 1.1) * 0.06));
      nearest.color.lerpColors(UNLIT, SAKURA, ease(arrive(AT.setu - 1), 0.6, 0.75));
      route.setDrawRange(0, Math.floor((routeLength * ease(arrive(AT.setu - 1), 0.7, 0.98)) / 36) * 36);
      report.rotation.y = seconds * 1.5;
      report.scale.setScalar(1 + Math.sin(seconds * 4) * 0.12);
      goods.forEach((item, i) => {
        const landed = ease(arrive(AT.crafty - 1), 0.45 + i * 0.08, 0.65 + i * 0.08);
        item.position.y = 1.45 + (1 - landed) * 2.2 + Math.sin(landed * Math.PI) * 0.4;
        item.scale.setScalar(Math.max(0.001, landed));
        item.rotation.y = seconds * 0.5 + i;
      });
      bars.forEach((bar, i) => {
        bar.scale.y = Math.max(0.02, ease(arrive(AT.ideapad - 1), 0.6, 0.95) * (0.82 + Math.sin(seconds * 2 + i) * 0.18));
      });
      gear.rotation.z = seconds * 0.6;
      // The first stop is where the page opens, so its parts keep slotting in on their own
      parts.forEach(({ mesh, x, y }, i) => {
        const lift = Math.max(0, Math.sin(seconds * 1.2 - i * 1.1)) * 0.7;
        mesh.position.set(x, y + lift, -0.3 + lift * 0.6);
      });
      const boot = ease(arrive(AT.firstBuild - 1), 0.65, 0.95);
      power.color.lerpColors(UNLIT, SAKURA, boot);
      screen.color.lerpColors(UNLIT, SAKURA, boot);
      articles.forEach((article, i) => {
        article.rotation.set(0, Math.sin(seconds * 0.7 + i) * 0.5, Math.sin(seconds * 0.5 + i * 2) * 0.15);
      });
      steps.forEach((step, i) => {
        step.scale.y = Math.max(0.02, ease(arrive(AT.footing - 1), 0.4 + i * 0.12, 0.62 + i * 0.12));
      });
      members.forEach((member, i) => {
        member.position.y = Math.abs(Math.sin(seconds * 1.6 + i * 1.4)) * 0.12;
      });
      pages.forEach((page, i) => {
        const landed = ease(arrive(AT.news - 1), 0.3 + i * 0.06, 0.55 + i * 0.05);
        page.position.set((1 - landed) * Math.sin(i * 2) * 4, 1.05 + i * 0.09 + (1 - landed) * (2 + (i % 3)), 0);
        page.rotation.set((1 - landed) * i, (i % 3) * 0.12, (1 - landed) * 1.2);
      });
      toolkit.rotation.z = seconds * 0.12;
      tools.forEach((tool, i) => {
        tool.rotation.set(seconds * 0.4 + i, seconds * 0.3, 0);
      });
      heart.color.lerpColors(UNLIT, SAKURA, ease(arrive(AT.today - 1), 0.6, 0.95));
      sunrise.position.y = -5 + ease(arrive(AT.horizon - 1), 0.3, 1) * 8.5;

      renderer.render(scene, camera);
    },
    resize(width, height) {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // Widen the view on tall screens so the gate and lanterns stay in frame
      camera.fov = camera.aspect < 1 ? 68 : 45;
      camera.updateProjectionMatrix();
    },
    dispose() {
      scene.traverse(object => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          (object.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
    },
  };
}
