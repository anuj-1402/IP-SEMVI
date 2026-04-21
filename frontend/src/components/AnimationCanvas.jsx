import { useEffect, useRef, useCallback } from 'react';
import { SceneManager } from '../three/SceneManager';
import { AnimationEngine } from '../three/AnimationEngine';

const sceneManager = new SceneManager();
let animationEngine = null;

export default function AnimationCanvas({ animationConfig, isIdle }) {
  const canvasRef = useRef(null);
  const initialized = useRef(false);

  // Initialize scene once
  useEffect(() => {
    if (initialized.current || !canvasRef.current) return;
    initialized.current = true;

    sceneManager.init(canvasRef.current);
    animationEngine = new AnimationEngine(sceneManager);

    // Start idle render loop (no mesh, just renders empty scene)
    sceneManager.Clock.start();
    const idleLoop = () => {
      sceneManager.render();
      idleRAF = requestAnimationFrame(idleLoop);
    };
    let idleRAF = requestAnimationFrame(idleLoop);

    return () => {
      cancelAnimationFrame(idleRAF);
      animationEngine?.reset();
      sceneManager.dispose();
      initialized.current = false;
    };
  }, []);

  // Apply new animation config when it arrives
  useEffect(() => {
    if (!animationConfig || !initialized.current) return;

    // Apply AI scene settings first
    sceneManager.applySceneSettings(animationConfig.scene);

    // Load object + animations (resets previous automatically)
    animationEngine.load(animationConfig);
  }, [animationConfig]);

  return (
    <div className="relative w-full h-full bg-[#0a0a0f] overflow-hidden">

      {/* Three.js Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        style={{ touchAction: 'none' }}
      />

      {/* Idle overlay */}
      {isIdle && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="text-center space-y-4">
            {/* Animated orb */}
            <div className="relative mx-auto w-20 h-20">
              <div className="absolute inset-0 rounded-full bg-violet-500/20 animate-ping" />
              <div className="absolute inset-2 rounded-full bg-violet-500/30 animate-pulse" />
              <div className="absolute inset-4 rounded-full bg-gradient-to-br from-violet-400 to-cyan-400 opacity-60" />
            </div>
            <div>
              <p className="text-white/60 text-lg font-light tracking-widest uppercase">
                Awaiting Command
              </p>
              <p className="text-slate-600 text-xs mt-1">
                Type a command in the panel to begin
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Controls hint */}
      {!isIdle && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
          <p className="text-slate-700 text-xs bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-sm">
            🖱 Drag to orbit · Scroll to zoom
          </p>
        </div>
      )}

      {/* Active animation HUD */}
      {animationConfig && !isIdle && (
        <div className="absolute top-4 left-4 pointer-events-none">
          <div className="bg-black/50 backdrop-blur-sm border border-white/10 rounded-xl p-3 space-y-1.5 max-w-[180px]">
            {/* Object info */}
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full shadow-sm flex-shrink-0"
                style={{ backgroundColor: animationConfig.object.color }}
              />
              <span className="text-white text-xs font-medium capitalize">
                {animationConfig.object.type}
              </span>
            </div>
            {/* Active animations */}
            <div className="space-y-0.5">
              {animationConfig.animations.map((anim, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-cyan-400 flex-shrink-0" />
                  <span className="text-slate-400 text-xs capitalize">{anim.type}</span>
                  <span className="text-slate-600 text-xs ml-auto">×{anim.speed.toFixed(1)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Corner grid lines decoration */}
      <div className="absolute top-0 left-0 w-16 h-16 border-l-2 border-t-2 border-violet-500/20 rounded-tl-lg pointer-events-none" />
      <div className="absolute top-0 right-0 w-16 h-16 border-r-2 border-t-2 border-cyan-500/20 rounded-tr-lg pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-16 h-16 border-l-2 border-b-2 border-violet-500/20 rounded-bl-lg pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-16 h-16 border-r-2 border-b-2 border-cyan-500/20 rounded-br-lg pointer-events-none" />
    </div>
  );
}
