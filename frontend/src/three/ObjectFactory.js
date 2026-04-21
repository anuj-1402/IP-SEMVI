import * as THREE from 'three';

// ─── 2D Shape helpers ─────────────────────────────────────────────────────────

function createStarShape(s) {
  const shape = new THREE.Shape();
  const outer = s * 0.7;
  const inner = s * 0.3;
  const points = 5;
  for (let i = 0; i < points * 2; i++) {
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const radius = i % 2 === 0 ? outer : inner;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
  }
  shape.closePath();
  return new THREE.ShapeGeometry(shape, 12);
}

function createHeartShape(s) {
  const shape = new THREE.Shape();
  const r = s * 0.5;
  shape.moveTo(0, -r * 1.0);
  shape.bezierCurveTo(-r * 2.4, -r * 2.0, -r * 4.0, r * 0.4,  0,      r * 1.8);
  shape.bezierCurveTo( r * 4.0,  r * 0.4,  r * 2.4, -r * 2.0, 0, -r * 1.0);
  return new THREE.ShapeGeometry(shape, 24);
}

function createArrowShape(s) {
  const shape = new THREE.Shape();
  const w = s * 0.35;
  const h = s * 0.7;
  shape.moveTo(0, h);
  shape.lineTo(w * 1.4, 0);
  shape.lineTo(w * 0.6, 0);
  shape.lineTo(w * 0.6, -h);
  shape.lineTo(-w * 0.6, -h);
  shape.lineTo(-w * 0.6, 0);
  shape.lineTo(-w * 1.4, 0);
  shape.closePath();
  return new THREE.ShapeGeometry(shape, 1);
}

// ─── 2D shape type set (used to flag flat geometry) ──────────────────────────
export const FLAT_2D_TYPES = new Set([
  'circle', 'ring2d', 'triangle', 'hexagon', 'pentagon',
  'star', 'heart', 'square', 'cross', 'arrow',
]);

// ─── Geometry map ─────────────────────────────────────────────────────────────
const GEOMETRY_MAP = {
  // ── 3D shapes ──────────────────────────────────────────────────
  cube:         (s) => new THREE.BoxGeometry(s, s, s),
  sphere:       (s) => new THREE.SphereGeometry(s * 0.7, 64, 64),
  cylinder:     (s) => new THREE.CylinderGeometry(s * 0.5, s * 0.5, s * 1.5, 32),
  torus:        (s) => new THREE.TorusGeometry(s * 0.8, s * 0.32, 16, 100),
  cone:         (s) => new THREE.ConeGeometry(s * 0.7, s * 1.6, 32),
  plane:        (s) => new THREE.PlaneGeometry(s * 2, s * 2),
  octahedron:   (s) => new THREE.OctahedronGeometry(s * 0.9),
  icosahedron:  (s) => new THREE.IcosahedronGeometry(s * 0.9, 0),
  tetrahedron:  (s) => new THREE.TetrahedronGeometry(s * 0.9),
  dodecahedron: (s) => new THREE.DodecahedronGeometry(s * 0.8),
  capsule:      (s) => new THREE.CapsuleGeometry(s * 0.4, s * 0.8, 8, 16),

  // ── 2D flat shapes ─────────────────────────────────────────────
  circle:       (s) => new THREE.CircleGeometry(s * 0.7, 64),
  ring2d:       (s) => new THREE.RingGeometry(s * 0.35, s * 0.7, 64),
  triangle:     (s) => new THREE.CircleGeometry(s * 0.7, 3),
  hexagon:      (s) => new THREE.CircleGeometry(s * 0.7, 6),
  pentagon:     (s) => new THREE.CircleGeometry(s * 0.7, 5),
  square:       (s) => new THREE.PlaneGeometry(s * 1.2, s * 1.2),
  star:         (s) => createStarShape(s),
  heart:        (s) => createHeartShape(s),
  arrow:        (s) => createArrowShape(s),
  cross:        (s) => {
    // Build a plus/cross shape
    const shape = new THREE.Shape();
    const t = s * 0.25; const l = s * 0.7;
    shape.moveTo(-t, -l); shape.lineTo(t, -l);
    shape.lineTo(t, -t); shape.lineTo(l, -t);
    shape.lineTo(l, t);  shape.lineTo(t, t);
    shape.lineTo(t, l);  shape.lineTo(-t, l);
    shape.lineTo(-t, t); shape.lineTo(-l, t);
    shape.lineTo(-l, -t); shape.lineTo(-t, -t);
    shape.closePath();
    return new THREE.ShapeGeometry(shape, 1);
  },
};

/**
 * ObjectFactory — converts the AI's object config into a THREE.Mesh.
 */
export class ObjectFactory {
  /**
   * @param {object} objectConfig - json.object from Groq response
   * @returns {THREE.Mesh}
   */
  create(objectConfig) {
    const { type, size, color, material, position } = objectConfig;
    const is2D = FLAT_2D_TYPES.has(type);

    // ── Geometry ───────────────────────────────────────────────────
    const geometryFn = GEOMETRY_MAP[type] || GEOMETRY_MAP.sphere;
    const geometry = geometryFn(size);

    // ── Material ───────────────────────────────────────────────────
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      metalness: material.metalness,
      roughness: material.roughness,
      emissive: new THREE.Color(material.emissive),
      emissiveIntensity: material.emissiveIntensity,
      wireframe: material.wireframe,
      // 2D shapes need DoubleSide — they are infinitely thin flat planes
      side: is2D ? THREE.DoubleSide : THREE.FrontSide,
    });

    // ── Mesh ───────────────────────────────────────────────────────
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.set(position.x, position.y, position.z);
    mesh.castShadow = !is2D;   // flat shapes don't cast meaningful shadows
    mesh.receiveShadow = false;

    // Tag so AnimationEngine can treat 2D shapes differently if needed
    mesh.userData.is2D = is2D;

    return mesh;
  }

  /**
   * Properly disposes a mesh to free GPU memory.
   * @param {THREE.Mesh} mesh
   */
  dispose(mesh) {
    if (!mesh) return;
    mesh.geometry?.dispose();
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach(m => m.dispose());
    } else {
      mesh.material?.dispose();
    }
  }
}
