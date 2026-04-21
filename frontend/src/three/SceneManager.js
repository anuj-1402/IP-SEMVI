import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * SceneManager — owns the Three.js scene, camera, renderer, lights, and controls.
 * Call init(canvas) once, then applySceneSettings(json) on each new command.
 */
export class SceneManager {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.clock = new THREE.Clock();

    // Lights stored for dynamic updates
    this._ambient = null;
    this._directional = null;
    this._point = null;
    this._resizeObserver = null;
  }

  /**
   * Initializes the Three.js scene on a given canvas element.
   * @param {HTMLCanvasElement} canvas
   */
  init(canvas) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;

    // ── Scene ──────────────────────────────────────────────────────
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0a0a0f');

    // ── Camera ─────────────────────────────────────────────────────
    this.camera = new THREE.PerspectiveCamera(75, w / h, 0.1, 1000);
    this.camera.position.set(0, 2, 6);
    this.camera.lookAt(0, 0, 0);

    // ── Renderer ───────────────────────────────────────────────────
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    // ── Lights ─────────────────────────────────────────────────────
    this._ambient = new THREE.AmbientLight('#1a1a2e', 0.4);
    this.scene.add(this._ambient);

    this._directional = new THREE.DirectionalLight('#ffffff', 1.5);
    this._directional.position.set(5, 8, 5);
    this._directional.castShadow = true;
    this._directional.shadow.mapSize.set(1024, 1024);
    this._directional.shadow.camera.near = 0.1;
    this._directional.shadow.camera.far = 50;
    this.scene.add(this._directional);

    this._point = new THREE.PointLight('#7f00ff', 1.2, 20);
    this._point.position.set(-3, -3, 3);
    this.scene.add(this._point);

    // Ground shadow receiver (subtle)
    const groundGeo = new THREE.PlaneGeometry(20, 20);
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.2 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -2.5;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // ── Grid helper (subtle) ────────────────────────────────────────
    const grid = new THREE.GridHelper(20, 20, '#1a1a3e', '#0f0f2a');
    grid.position.y = -2.5;
    this.scene.add(grid);

    // ── Controls ───────────────────────────────────────────────────
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 2;
    this.controls.maxDistance = 20;
    this.controls.maxPolarAngle = Math.PI / 1.6;

    // ── Resize handling ────────────────────────────────────────────
    this._resizeObserver = new ResizeObserver(() => this._onResize(canvas));
    this._resizeObserver.observe(canvas.parentElement);
  }

  /**
   * Updates all scene/lighting settings from an AI-generated scene config.
   * @param {object} sceneConfig - json.scene from Groq response
   */
  applySceneSettings(sceneConfig) {
    if (!this.scene) return;
    const s = sceneConfig;

    this.scene.background = new THREE.Color(s.backgroundColor);

    this._ambient.color.set(s.ambientColor);
    this._ambient.intensity = s.ambientIntensity;

    this._directional.color.set(s.directionalLightColor);
    this._directional.intensity = s.directionalIntensity;

    this._point.color.set(s.pointLightColor);
    this._point.intensity = s.pointLightIntensity;

    if (s.fogEnabled) {
      this.scene.fog = new THREE.FogExp2(s.fogColor, s.fogDensity);
    } else {
      this.scene.fog = null;
    }
  }

  _onResize(canvas) {
    if (!this.camera || !this.renderer) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  render() {
    if (this.renderer && this.scene && this.camera) {
      this.controls?.update();
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    this._resizeObserver?.disconnect();
    this.controls?.dispose();
    this.renderer?.dispose();
  }

  get Scene() { return this.scene; }
  get Camera() { return this.camera; }
  get Clock() { return this.clock; }
}
