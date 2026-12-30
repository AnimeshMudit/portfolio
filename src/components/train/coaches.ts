import * as THREE from 'three';

/**
 * The train as real 3D carriages that run on the painted track.
 *
 * The camera is fitted to the paintings: horizon at y 600, track vanishing point at x 575,
 * focal length 1400 px, eye 2.05 m above the rails. The same measurements flattened the
 * painted carriage into the textures used here, so a docked train lines up with the artwork.
 */

const FOCAL = 1400;
const CENTRE = { x: 575, y: 600 };
const EYE = 2.05;
const NEAR = 0.5;

/** The platform-side rail, traced from the paintings: [metres to the right, metres ahead] */
const RAIL: [number, number][] = [
  [7.6, -260], [7.6, -130], [7.6, -40], [7.6, 0], [7.62, 8], [7.66, 13], [7.55, 18], [7.1, 23], [6.5, 27.5],
  [6.0, 32], [5.4, 39], [4.35, 46], [2.85, 52], [1.1, 64], [-0.55, 96], [-6, 130], [-16, 170], [-32, 215], [-55, 265],
];

const LENGTH = 18.5;
const PITCH = 19.2;
const WIDE = 2.9;
const LOW = -0.15;
const HIGH = 4.6;
export interface Coaches {
  /** Draws the train. `along` is how far it has run forward from the platform, in metres. */
  render: (renderer: THREE.WebGLRenderer, view: THREE.OrthographicCamera, along: number, tint: THREE.Color, opacity: number) => void;
  dispose: () => void;
}

/** Lets the far carriages melt into the mist instead of standing in it as a grey block */
function fadeFar(material: THREE.Material) {
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <fog_fragment>',
      '#include <fog_fragment>\n  gl_FragColor.a *= 1.0 - smoothstep(55.0, 135.0, vFogDepth);'
    );
  };
}

/**
 * `behind` is how many carriages continue past the camera. The end of the train is never
 * brought into view: seen end-on, a painted carriage turns into a flat box.
 */
export function createCoaches(paint: THREE.Texture, mist: [number, number, number], behind: number): Coaches {
  /** How far ahead of the camera each carriage's middle sits when the train is docked */
  const docked = Array.from({ length: behind + 8 }, (_, i) => 19.75 + (i - behind) * PITCH);
  const scene = new THREE.Scene();
  // Distance swallows the far carriages, as it does in the painting
  const fog = new THREE.Fog(0x000000, 35, 175);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera();
  paint.anisotropy = 8;

  const rail = new THREE.CatmullRomCurve3(RAIL.map(([x, z]) => new THREE.Vector3(x, -EYE, -z)), false, 'centripetal');
  rail.arcLengthDivisions = 3000;
  const total = rail.getLength();
  // distance along the rail to the point level with the camera
  const lengths = rail.getLengths(3000);
  let origin = 0;
  for (let i = 0; i <= 3000; i++) {
    if (rail.getPoint(i / 3000).z <= 0) {
      origin = lengths[i];
      break;
    }
  }
  const onRail = (ahead: number, into: THREE.Vector3) => rail.getPointAt(THREE.MathUtils.clamp((origin + ahead) / total, 0, 1), into);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const keep = <T extends THREE.BufferGeometry>(geometry: T) => (geometries.push(geometry), geometry);

  const side = new THREE.MeshBasicMaterial({ map: paint, alphaTest: 0.4, transparent: true, side: THREE.DoubleSide });
  const shell = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide });
  const gangway = new THREE.MeshBasicMaterial({ transparent: true });
  materials.push(side, shell, gangway);
  [side, shell, gangway].forEach(fadeFar);

  // The painted side of a carriage, standing on the rail
  const wall = keep(new THREE.PlaneGeometry(LENGTH, HIGH - LOW).rotateY(-Math.PI / 2).translate(0, (HIGH + LOW) / 2, 0));
  // The rounded end of a carriage
  const outline = new THREE.Shape();
  outline.moveTo(0.02, 0.75);
  outline.lineTo(0.02, 3.6);
  outline.quadraticCurveTo(0.15, 4.4, 1.45, 4.45);
  outline.quadraticCurveTo(2.75, 4.4, WIDE - 0.02, 3.6);
  outline.lineTo(WIDE - 0.02, 0.75);
  const end = keep(new THREE.ShapeGeometry(outline, 10));
  const bellows = keep(new THREE.BoxGeometry(1.7, 2.9, PITCH - LENGTH).translate(1.45, 2.35, 0));
  // Roof and far side, so it is solid where the track curves
  const roof = keep(new THREE.PlaneGeometry(WIDE - 0.5, LENGTH).rotateX(-Math.PI / 2).translate(1.45, 4.25, 0));
  const back = keep(new THREE.PlaneGeometry(LENGTH, 3.0).rotateY(-Math.PI / 2).translate(WIDE, 2.25, 0));

  const cars = docked.map((ahead, index) => {
    const group = new THREE.Group();
    const parts: THREE.Object3D[] = [new THREE.Mesh(wall, side), new THREE.Mesh(roof, shell), new THREE.Mesh(back, shell)];
    for (const z of [-LENGTH / 2, LENGTH / 2]) {
      const cap = new THREE.Mesh(end, shell);
      cap.position.z = z;
      parts.push(cap);
    }
    const link = new THREE.Mesh(bellows, gangway);
    link.position.z = -PITCH / 2;
    if (index < docked.length - 1) parts.push(link);
    group.add(...parts);
    scene.add(group);
    return { group, ahead };
  });

  const front = new THREE.Vector3();
  const rear = new THREE.Vector3();

  return {
    render(renderer, view, along, tint, opacity) {
      if (opacity <= 0) return;
      // Match the painting's crop: the same window the flat layers are seen through
      const k = NEAR / FOCAL;
      const top = 1125 - view.top;
      const bottom = 1125 - view.bottom;
      camera.projectionMatrix.makePerspective((view.left - CENTRE.x) * k, (view.right - CENTRE.x) * k, (CENTRE.y - top) * k, (CENTRE.y - bottom) * k, NEAR, 600);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

      side.color.copy(tint);
      // colours are given as they should appear on screen
      shell.color.setRGB(0.11, 0.1, 0.12).multiply(tint);
      gangway.color.setRGB(0.07, 0.065, 0.08).multiply(tint);
      fog.color.setRGB(...mist).multiply(tint);
      for (const material of materials) material.opacity = opacity;

      for (const { group, ahead } of cars) {
        const middle = ahead + along;
        group.visible = middle > -130 && middle < 190;
        if (!group.visible) continue;
        onRail(middle - LENGTH / 2, rear);
        onRail(middle + LENGTH / 2, front);
        group.position.addVectors(front, rear).multiplyScalar(0.5);
        group.rotation.y = Math.atan2(rear.x - front.x, rear.z - front.z);
      }
      renderer.clearDepth();
      renderer.render(scene, camera);
    },
    dispose() {
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
    },
  };
}
