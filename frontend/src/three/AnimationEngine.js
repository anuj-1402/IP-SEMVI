import AnimationFunctions from './AnimationFunctions.js';
import { ObjectFactory } from './ObjectFactory.js';

const factory = new ObjectFactory();

/**
 * AnimationEngine — manages the requestAnimationFrame loop,
 * object lifecycle, and per-animation timing (delay + duration).
 */
export class AnimationEngine {
  constructor(sceneManager) {
    this._sm = sceneManager;
    this._mesh = null;
    this._activeFns = [];   // [{ fn, config, startTime }]
    this._rafId = null;
    this._running = false;
  }

  /**
   * Load a new object + animations into the scene.
   * Automatically resets any previous state.
   * @param {object} animationConfig - Full Groq JSON response
   */
  load(animationConfig) {
    this.reset();

    const { object, animations } = animationConfig;
    const scene = this._sm.Scene;
    const clock = this._sm.Clock;

    // Create and add mesh
    this._mesh = factory.create(object);
    scene.add(this._mesh);

    // Register animation functions with their start time
    const now = clock.getElapsedTime();
    animations.forEach(config => {
      const fn = AnimationFunctions[config.type];
      if (fn) {
        this._activeFns.push({ fn, config, startTime: now });
      } else {
        console.warn(`Unknown animation type: "${config.type}"`);
      }
    });

    this.start();
  }

  /**
   * Starts the animation loop.
   */
  start() {
    if (this._running) return;
    this._running = true;
    this._loop();
  }

  /**
   * Stops the animation loop and cleans up.
   */
  stop() {
    this._running = false;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  /**
   * Stops the loop, removes the mesh from the scene, and clears state.
   */
  reset() {
    this.stop();

    if (this._mesh) {
      this._sm.Scene?.remove(this._mesh);
      factory.dispose(this._mesh);
      this._mesh = null;
    }

    this._activeFns = [];
  }

  _loop() {
    if (!this._running) return;

    this._rafId = requestAnimationFrame(() => this._loop());

    const clock = this._sm.Clock;
    const elapsed = clock.getElapsedTime();
    const delta = clock.getDelta();

    if (this._mesh) {
      this._activeFns.forEach(({ fn, config, startTime }) => {
        const relativeElapsed = elapsed - startTime;

        // Respect delay
        if (relativeElapsed < config.delay) return;

        const activeElapsed = relativeElapsed - config.delay;

        // Respect duration (-1 = infinite)
        if (config.duration !== -1 && activeElapsed > config.duration) return;

        fn(this._mesh, config, activeElapsed, delta);
      });
    }

    // Render via SceneManager (also updates OrbitControls)
    this._sm.render();
  }

  get hasMesh() {
    return this._mesh !== null;
  }
}
