import * as THREE from 'three';

// ─── Easing helpers ───────────────────────────────────────────────────────────

function easeSine(t) {
  return Math.sin(t * Math.PI / 2);
}

function easeElastic(t) {
  const c4 = (2 * Math.PI) / 3;
  if (t === 0) return 0;
  if (t === 1) return 1;
  return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
}

function applyEasing(value, easing) {
  const normalized = (Math.sin(value) + 1) / 2; // 0..1 oscillator
  if (easing === 'sine') return (Math.sin(value * Math.PI) * 2 - 1); // smooth sine
  if (easing === 'elastic') return easeElastic(normalized) * 2 - 1;
  return Math.sin(value); // linear-ish default
}

// ─── Helper: pick first valid axis or default ─────────────────────────────────
function getAxis(axes, fallback = 'y') {
  return axes?.[0] || fallback;
}

// ─── Animation Functions ──────────────────────────────────────────────────────
// All signatures: (mesh, config, elapsed, delta) => void
// config = { type, speed, amplitude, axes, direction, easing, delay, duration }

const AnimationFunctions = {

  bounce(mesh, config, elapsed) {
    const { speed, amplitude, easing } = config;
    mesh.position.y = applyEasing(elapsed * speed, easing) * amplitude;
  },

  rotate(mesh, config, _elapsed, delta) {
    const { speed, axes, direction } = config;
    const axesList = axes?.length ? axes : ['y'];
    axesList.forEach(ax => {
      mesh.rotation[ax] += direction * speed * delta * 2;
    });
  },

  spin(mesh, config, _elapsed, delta) {
    const { speed, axes, direction } = config;
    const axesList = axes?.length ? axes : ['y'];
    axesList.forEach(ax => {
      mesh.rotation[ax] += direction * speed * delta * 4;
    });
  },

  move(mesh, config, elapsed) {
    const { speed, amplitude, direction, easing } = config;
    mesh.position.x = applyEasing(elapsed * speed, easing) * amplitude * direction;
  },

  scale(mesh, config, elapsed) {
    const { speed, amplitude, easing } = config;
    const s = 1 + Math.abs(applyEasing(elapsed * speed, easing)) * amplitude * 0.4;
    mesh.scale.setScalar(s);
  },

  float(mesh, config, elapsed) {
    const { speed, amplitude, easing } = config;
    mesh.position.y = applyEasing(elapsed * speed * 0.5, easing) * amplitude * 0.6;
  },

  pulse(mesh, config, elapsed) {
    const { speed, amplitude } = config;
    const s = 0.85 + Math.abs(Math.sin(elapsed * speed)) * amplitude * 0.3;
    mesh.scale.setScalar(s);
  },

  shake(mesh, config) {
    const { speed, amplitude } = config;
    const jitter = amplitude * 0.015 * speed;
    mesh.position.x += (Math.random() - 0.5) * jitter;
    mesh.position.z += (Math.random() - 0.5) * jitter;
  },

  wobble(mesh, config, elapsed) {
    const { speed, amplitude } = config;
    mesh.rotation.z = Math.sin(elapsed * speed * 3) * 0.3 * amplitude;
    mesh.rotation.x = Math.cos(elapsed * speed * 2) * 0.15 * amplitude;
  },

  orbit(mesh, config, elapsed) {
    const { speed, amplitude, direction } = config;
    const radius = amplitude * 2.5;
    mesh.position.x = Math.sin(elapsed * speed * direction) * radius;
    mesh.position.z = Math.cos(elapsed * speed * direction) * radius;
  },

  flip(mesh, config, _elapsed, delta) {
    const { speed, axes, direction } = config;
    const ax = getAxis(axes, 'x');
    mesh.rotation[ax] += direction * speed * delta * 3;
  },

  wave(mesh, config, elapsed) {
    const { speed, amplitude } = config;
    mesh.position.y = Math.sin(elapsed * speed + mesh.position.x) * amplitude * 0.8;
    mesh.rotation.z = Math.sin(elapsed * speed * 0.5) * 0.2 * amplitude;
  },

  drift(mesh, config, elapsed) {
    const { speed, amplitude, direction } = config;
    mesh.position.x = Math.sin(elapsed * speed * 0.3) * amplitude * 1.5 * direction;
    mesh.position.z = Math.cos(elapsed * speed * 0.2) * amplitude * 0.8;
  },

  grow(mesh, config, elapsed) {
    const { speed, amplitude } = config;
    // Cycles 1.0 → 1 + amplitude → 1.0
    const s = 1 + Math.abs(Math.sin(elapsed * speed * 0.5)) * amplitude * 0.8;
    mesh.scale.setScalar(Math.min(s, 2.5));
  },

  shrink(mesh, config, elapsed) {
    const { speed, amplitude } = config;
    const s = 1 - Math.abs(Math.sin(elapsed * speed * 0.5)) * amplitude * 0.5;
    mesh.scale.setScalar(Math.max(s, 0.2));
  },

  // ── 2D-specific animations ────────────────────────────────────────────────

  /**
   * spin2d — rotates flat on the Z axis (perfect for 2D shapes)
   * Keeps the shape facing the camera at all times.
   */
  spin2d(mesh, config, _elapsed, delta) {
    const { speed, direction } = config;
    mesh.rotation.z += direction * speed * delta * 2.5;
  },

  /**
   * expand — oscillates X and Y scale independently (stays flat, no Z scaling)
   * Great for "circle growing and shrinking" commands.
   */
  expand(mesh, config, elapsed) {
    const { speed, amplitude, easing } = config;
    const s = 1 + Math.abs(applyEasing(elapsed * speed, easing || 'sine')) * amplitude * 0.8;
    mesh.scale.x = s;
    mesh.scale.y = s;
    // leave scale.z at 1 — shape remains flat
  },

  /**
   * breathe — very smooth, organic grow + shrink loop
   * Ideal for "pulsing circle", "breathing circle" commands.
   */
  breathe(mesh, config, elapsed) {
    const { speed, amplitude } = config;
    const s = 1 + Math.sin(elapsed * speed) * amplitude * 0.5;
    mesh.scale.x = Math.max(s, 0.1);
    mesh.scale.y = Math.max(s, 0.1);
  },

  /**
   * sway2d — pendulum tilt on Z axis (2D wobble without leaving XY plane)
   */
  sway2d(mesh, config, elapsed) {
    const { speed, amplitude } = config;
    mesh.rotation.z = Math.sin(elapsed * speed * 2) * 0.5 * amplitude;
  },

  /**
   * bounce2d — bounces up and down in the XY plane (no Z movement)
   */
  bounce2d(mesh, config, elapsed) {
    const { speed, amplitude } = config;
    mesh.position.y = Math.abs(Math.sin(elapsed * speed * Math.PI)) * amplitude * 1.5 - amplitude * 0.5;
  },
};

export default AnimationFunctions;
