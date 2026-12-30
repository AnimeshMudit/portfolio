import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * "One Desk": a single room, modelled and lit in Blender (blender/room.py).
 * Scrolling moves the camera, changes the time of day and brings each project
 * out of the screen onto the table.
 */

export interface RoomScene {
  /** travel is the chapter index, with fractions between chapters */
  render: (travel: number) => void;
  point: (x: number, y: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const TABLE = v(2.75, 1.11, -0.3);
const SCREEN = v(-0.7, 2.45, -3.35);
const SEAT = v(-0.7, 0, -1.4);

/** Chapter ids, in order, that put a diorama on the table (null: nothing) */
const PROPS = [null, null, null, 'huddle', 'news', 'raahat', 'setu', 'rezolve', 'crafty', 'ideapad', 'today', null];
const LAST = PROPS.length - 1;

/** Camera position and target for each chapter */
const orbit = (angle: number): [THREE.Vector3, THREE.Vector3] => [
  v(TABLE.x + Math.sin(angle) * 5.6, 3.9, TABLE.z + Math.cos(angle) * 5.6),
  v(1.5, 1.55, -0.6),
];
const SHOTS: [THREE.Vector3, THREE.Vector3][] = [
  [v(1.9, 3.25, 3.0), v(-1.75, 1.85, -1.5)],
  [v(3.4, 3.8, 3.8), v(-1.5, 1.9, -2.2)],
  [v(-2.4, 4.3, 3.4), v(-1.2, 2.1, -2.8)],
  orbit(-0.45), orbit(-0.25), orbit(-0.05), orbit(0.15), orbit(0.35), orbit(0.1), orbit(-0.15),
  [v(3.2, 4.4, 5.4), v(1.4, 1.5, -0.8)],
  [v(4.2, 3.8, 6.6), v(-2.8, 1.6, 0)],
];

/** Room light and window sky at each chapter: evening, night, days passing, sunrise */
const TINT = [0xffffff, 0xb9bde8, 0xfff0dc, 0xffffff, 0xf4f0ff, 0xe8f6ff, 0xfff2e2, 0xc9c8ee, 0xfff6e8, 0xd6e4ff, 0xb4afe0, 0xffe6d2];
const SKY = [0x6d5f9e, 0x141a3a, 0xf2b26b, 0x8fc4e8, 0x6c8fd1, 0x9ad0c8, 0xf3c36f, 0x20264f, 0xaed4ef, 0x2b3563, 0x171a36, 0xffb08a];

export async function createRoomScene(canvas: HTMLCanvasElement): Promise<RoomScene> {
  const draco = new DRACOLoader().setDecoderPath('/draco/');
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const [gltf, character] = await Promise.all([
    loader.loadAsync('/models/room.glb'),
    loader.loadAsync('/models/character.glb'),
  ]);
  draco.dispose();

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x14111c);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

  // Lighting is already baked into the vertex colours, so materials stay unlit
  const baked = new THREE.MeshBasicMaterial({ vertexColors: true });
  const glowing: THREE.MeshBasicMaterial[] = [];
  const nodes = new Map<string, THREE.Object3D>();
  for (const node of [...gltf.scene.children]) {
    nodes.set(node.name, node);
    node.traverse(child => {
      if (!(child instanceof THREE.Mesh)) return;
      if (node.name.startsWith('glow_')) {
        const material = new THREE.MeshBasicMaterial({ color: (child.material as THREE.MeshStandardMaterial).emissive });
        glowing.push(material);
        child.material = material;
      } else {
        child.material = baked;
      }
    });
  }

  // The character keeps its own textures, so it is lit live to match the baked room
  for (const node of [...character.scene.children]) nodes.set(node.name, node);
  const ambient = new THREE.HemisphereLight(0xb9b0e0, 0x5a3b2a, 1.5);
  const lamp = new THREE.PointLight(0xffb45e, 5, 0, 1.6);
  lamp.position.set(-1.9, 2.6, -2.95);
  const key = new THREE.DirectionalLight(0xffe3c4, 1.5);
  key.position.set(3.5, 6, 4);
  const rim = new THREE.DirectionalLight(0x9db8ff, 1);
  rim.position.set(2.7, 3.3, -3.6);
  const face = new THREE.PointLight(0xffe8d6, 0, 0, 1.5);
  face.position.set(0.4, 3.1, 0.6);
  scene.add(ambient, lamp, key, rim, face);

  /** Wraps parts so they can be scaled and turned about a chosen point */
  const pivoted = (names: string[], about: THREE.Vector3) => {
    const group = new THREE.Group();
    group.position.copy(about);
    for (const name of names) {
      const node = nodes.get(name);
      if (!node) continue;
      node.position.sub(about);
      group.add(node);
    }
    scene.add(group);
    return group;
  };

  const props = PROPS.map(id => (id ? pivoted([`p_${id}`, `glow_p_${id}`], TABLE) : null));
  const sitting = pivoted(['sitting'], SEAT);
  const standing = pivoted(['standing'], SEAT);
  const hello = pivoted(['greeting'], SEAT);
  const chair = pivoted(['chair'], SEAT);
  const door = nodes.get('door');
  scene.add(nodes.get('room')!);
  if (door) scene.add(door);

  const pane = (w: number, h: number, colour: number) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: colour, toneMapped: false }));
    scene.add(mesh);
    return mesh;
  };
  const sky = pane(2.1, 1.85, SKY[0]);
  sky.position.set(2.7, 3.15, -3.995);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.26, 40), new THREE.MeshBasicMaterial({ color: 0xfff1c9, toneMapped: false }));
  sun.position.set(3.2, 3.4, -3.99);
  scene.add(sun);
  const screen = pane(1.76, 1.02, 0x27304f);
  screen.position.set(-0.7, 2.45, -3.395);
  // Lines of "code" that appear on the screen once the learning starts
  const code = [0.9, 0.6, 1.2, 0.75, 1.05, 0.5].map((width, i) => {
    const line = pane(width, 0.055, [0xffb3b8, 0x9fe8c8, 0xffd98a][i % 3]);
    line.geometry.translate(width / 2, 0, 0);
    line.position.set(-1.45 + (i % 3) * 0.14, 2.82 - i * 0.145, -3.39);
    return line;
  });
  const doorway = pane(1.56, 3.2, 0xffc49a);
  doorway.rotation.y = Math.PI / 2;
  doorway.position.set(-4.995, 1.62, 1.2);

  const pointer = new THREE.Vector2();
  const eased = new THREE.Vector2();
  const position = v(0, 0, 0);
  const target = v(0, 0, 0);
  const colour = new THREE.Color();
  const next = new THREE.Color();
  const step = THREE.MathUtils.smoothstep;
  const mix = (list: number[], from: number, to: number, t: number) =>
    colour.set(list[from]).lerp(next.set(list[to]), t);

  return {
    point(x, y) {
      pointer.set(x, y);
    },
    render(travel) {
      const t = THREE.MathUtils.clamp(travel, 0, LAST);
      const from = Math.min(LAST - 1, Math.floor(t));
      const along = step(t - from, 0.1, 0.9);
      const seconds = performance.now() / 1000;
      const tall = camera.aspect < 1;

      position.lerpVectors(SHOTS[from][0], SHOTS[from + 1][0], along);
      target.lerpVectors(SHOTS[from][1], SHOTS[from + 1][1], along);
      if (tall) {
        // Centre the table on phones, and lift the scene above the caption
        const onTable = step(t, 2.3, 3) * (1 - step(t, 10, 10.8));
        const shift = (TABLE.x - target.x) * onTable;
        target.x += shift;
        position.x += shift * 0.3;
        position.sub(target).multiplyScalar(1.45).add(target);
        target.y -= 1.1;
      }
      eased.lerp(pointer, 0.05);
      position.x += eased.x * 0.35;
      position.y += eased.y * 0.25;
      camera.position.copy(position);
      camera.lookAt(target);

      baked.color.copy(mix(TINT, from, from + 1, along));
      ambient.color.set(0xb9b0e0).multiply(baked.color);
      key.color.set(0xffe3c4).multiply(baked.color);
      (sky.material as THREE.MeshBasicMaterial).color.copy(mix(SKY, from, from + 1, along));
      sun.position.y = 3.4 - step(t, 10.3, 11) * 0.9 + step(t, 10.6, 11) * 0.5;
      sun.scale.setScalar(t > 10.5 ? 1.6 : 1);

      // Blank at first; lines of work arrive with the first year
      const writing = step(t, 1.2, 2);
      code.forEach((line, i) => {
        line.scale.x = Math.max(0.001, writing * (0.35 + 0.65 * Math.abs(Math.sin(seconds * 0.35 + i * 1.7))));
        line.visible = writing > 0.01;
      });
      glowing.forEach((material, i) => material.color.offsetHSL(0, 0, Math.sin(seconds * 2 + i) * 0.0006));

      props.forEach((prop, i) => {
        if (!prop) return;
        const amount = 1 - step(Math.abs(t - i), 0.2, 0.75);
        prop.visible = amount > 0.001;
        prop.position.lerpVectors(SCREEN, TABLE, amount);
        prop.position.y += Math.sin(amount * Math.PI) * 0.8 + Math.sin(seconds * 1.4) * 0.025 * amount;
        prop.scale.setScalar(Math.max(0.001, amount));
        prop.rotation.y = (t - i) * 2.2 + eased.x * 0.3;
      });

      // The last chapter: stand up, cross the room and open the door onto sunrise
      const leave = step(t, 10.35, 11);
      standing.visible = leave > 0;
      sitting.position.y = Math.sin(seconds * 1.6) * 0.008;
      chair.position.set(SEAT.x + step(leave, 0, 0.4) * 0.9, 0, SEAT.z);
      chair.rotation.y = -step(leave, 0, 0.4) * 0.9;
      const walk = step(leave, 0.15, 1);
      standing.position.set(
        THREE.MathUtils.lerp(SEAT.x, -3.7, walk),
        Math.abs(Math.sin(walk * Math.PI * 7)) * 0.07,
        THREE.MathUtils.lerp(SEAT.z, 1.2, walk)
      );
      standing.rotation.y = step(leave, 0.1, 0.45) * (Math.PI / 2);
      if (door) door.rotation.y = step(leave, 0.6, 1) * 1.75;

      // Opens facing the viewer, then swivels round to the desk
      const greeting = 1 - step(t, 0.15, 0.85);
      sitting.rotation.y = hello.rotation.y = -greeting * Math.PI * 0.8;
      hello.position.y = sitting.position.y;
      hello.visible = leave === 0 && greeting > 0.6;
      sitting.visible = leave === 0 && !hello.visible;
      if (leave === 0) chair.rotation.y = sitting.rotation.y;
      // A soft light on the face while facing the viewer
      face.intensity = greeting * 3.5;

      renderer.render(scene, camera);
    },
    resize(width, height) {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = camera.aspect < 1 ? 48 : 38;
      camera.updateProjectionMatrix();
    },
    dispose() {
      scene.traverse(child => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          const material = child.material as THREE.MeshStandardMaterial;
          material.map?.dispose();
          material.normalMap?.dispose();
          material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
