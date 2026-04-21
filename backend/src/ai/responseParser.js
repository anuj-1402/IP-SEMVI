// Valid values for schema enforcement
const VALID_OBJECT_TYPES = [
  // 3D
  'cube', 'sphere', 'cylinder', 'torus', 'cone',
  'plane', 'octahedron', 'icosahedron', 'tetrahedron', 'dodecahedron', 'capsule',
  // 2D flat
  'circle', 'ring2d', 'triangle', 'hexagon', 'pentagon',
  'star', 'heart', 'square', 'cross', 'arrow',
];

const VALID_ANIMATION_TYPES = [
  // 3D animations
  'bounce', 'rotate', 'move', 'scale', 'float', 'pulse',
  'shake', 'wobble', 'orbit', 'flip', 'wave', 'drift', 'grow', 'shrink', 'spin',
  // 2D-specific animations
  'spin2d', 'expand', 'breathe', 'sway2d', 'bounce2d',
];

const VALID_EASINGS = ['sine', 'linear', 'elastic'];

/**
 * Cleans the raw Groq response text and extracts pure JSON.
 * Handles cases where the model accidentally wraps in markdown fences.
 * @param {string} content
 * @returns {string} cleaned JSON string
 */
function extractJSON(content) {
  // Strip markdown code fences if present
  let cleaned = content.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  return cleaned;
}

/**
 * Clamps a number between min and max.
 */
function clamp(value, min, max) {
  return Math.min(Math.max(Number(value) || min, min), max);
}

/**
 * Sanitizes and normalizes the parsed JSON config to ensure
 * all values are within acceptable ranges for the frontend.
 * @param {object} config - Raw parsed JSON from AI
 * @returns {object} sanitized config
 */
function sanitize(config) {
  // ── Object ─────────────────────────────────────────────────────
  const obj = config.object || {};
  const mat = obj.material || {};
  const pos = obj.position || {};

  const sanitizedObject = {
    type: VALID_OBJECT_TYPES.includes(obj.type) ? obj.type : 'sphere',
    size: clamp(obj.size, 0.5, 3.0),
    color: /^#[0-9A-Fa-f]{6}$/.test(obj.color) ? obj.color : '#00BFFF',
    material: {
      metalness: clamp(mat.metalness, 0.0, 1.0),
      roughness: clamp(mat.roughness, 0.0, 1.0),
      emissive: /^#[0-9A-Fa-f]{6}$/.test(mat.emissive) ? mat.emissive : '#000000',
      emissiveIntensity: clamp(mat.emissiveIntensity, 0.0, 1.0),
      wireframe: Boolean(mat.wireframe),
    },
    position: {
      x: Number(pos.x) || 0,
      y: Number(pos.y) || 0,
      z: Number(pos.z) || 0,
    },
  };

  // ── Animations ─────────────────────────────────────────────────
  const rawAnimations = Array.isArray(config.animations) ? config.animations : [];
  const sanitizedAnimations = rawAnimations
    .filter(a => VALID_ANIMATION_TYPES.includes(a.type))
    .map(anim => ({
      type: anim.type,
      speed: clamp(anim.speed, 0.25, 4.0),
      amplitude: clamp(anim.amplitude, 0.1, 3.0),
      axes: Array.isArray(anim.axes) && anim.axes.length > 0
        ? anim.axes.filter(ax => ['x', 'y', 'z'].includes(ax))
        : ['y'],
      direction: anim.direction === -1 ? -1 : 1,
      easing: VALID_EASINGS.includes(anim.easing) ? anim.easing : 'sine',
      delay: clamp(anim.delay, 0, 5),
      duration: anim.duration === -1 ? -1 : clamp(anim.duration, 0.5, 60),
    }));

  // Ensure at least one animation
  if (sanitizedAnimations.length === 0) {
    sanitizedAnimations.push({
      type: 'rotate',
      speed: 1.0,
      amplitude: 1.0,
      axes: ['y'],
      direction: 1,
      easing: 'linear',
      delay: 0,
      duration: -1,
    });
  }

  // ── Scene ──────────────────────────────────────────────────────
  const scene = config.scene || {};
  const hexOrDefault = (val, def) =>
    /^#[0-9A-Fa-f]{6}$/.test(val) ? val : def;

  const sanitizedScene = {
    backgroundColor: hexOrDefault(scene.backgroundColor, '#0a0a0f'),
    ambientColor: hexOrDefault(scene.ambientColor, '#1a1a2e'),
    ambientIntensity: clamp(scene.ambientIntensity, 0.1, 1.0),
    directionalLightColor: hexOrDefault(scene.directionalLightColor, '#ffffff'),
    directionalIntensity: clamp(scene.directionalIntensity, 0.5, 3.0),
    pointLightColor: hexOrDefault(scene.pointLightColor, '#7f00ff'),
    pointLightIntensity: clamp(scene.pointLightIntensity, 0.0, 2.5),
    fogEnabled: Boolean(scene.fogEnabled),
    fogColor: hexOrDefault(scene.fogColor, '#0a0a0f'),
    fogDensity: clamp(scene.fogDensity, 0.01, 0.1),
  };

  return {
    object: sanitizedObject,
    animations: sanitizedAnimations,
    scene: sanitizedScene,
  };
}

/**
 * Parses and validates the raw content string from Groq into a clean config object.
 * @param {string} content - Raw response text from Groq
 * @returns {object} sanitized animation config
 */
export function parseGroqResponse(content) {
  const jsonString = extractJSON(content);

  let parsed;
  try {
    parsed = JSON.parse(jsonString);
  } catch (err) {
    throw new Error(`AI returned invalid JSON: ${err.message}\nRaw: ${jsonString.slice(0, 200)}`);
  }

  return sanitize(parsed);
}
