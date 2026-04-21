import { useState } from 'react';

const OBJECTS = [
  { name: 'Cube', icon: '⬜', desc: 'cube, box, block' },
  { name: 'Sphere', icon: '🔵', desc: 'sphere, ball, orb, globe' },
  { name: 'Cylinder', icon: '🥫', desc: 'cylinder, tube, pipe' },
  { name: 'Torus', icon: '⭕', desc: 'torus, ring, donut' },
  { name: 'Cone', icon: '🔺', desc: 'cone, pyramid, triangle' },
  { name: 'Capsule', icon: '💊', desc: 'capsule, pill' },
  { name: 'Octahedron', icon: '💎', desc: 'octahedron, diamond, gem' },
  { name: 'Icosahedron', icon: '⚽', desc: 'icosahedron, star, complex' },
  { name: 'Tetrahedron', icon: '🔷', desc: 'tetrahedron' },
  { name: 'Dodecahedron', icon: '🎲', desc: 'dodecahedron' },
  { name: 'Plane', icon: '▬', desc: 'plane, floor, flat' },
];

const ANIMATIONS = [
  { name: 'bounce', icon: '↕', desc: 'Up-down oscillation' },
  { name: 'rotate', icon: '↻', desc: 'Smooth rotation' },
  { name: 'spin', icon: '⟳', desc: 'Fast continuous spin' },
  { name: 'move', icon: '↔', desc: 'Side-to-side motion' },
  { name: 'scale', icon: '⤢', desc: 'Size oscillation' },
  { name: 'float', icon: '〜', desc: 'Gentle levitation' },
  { name: 'pulse', icon: '♥', desc: 'Rhythmic scaling' },
  { name: 'shake', icon: '〰', desc: 'Random micro-jitter' },
  { name: 'wobble', icon: '🌊', desc: 'Rotation oscillation' },
  { name: 'orbit', icon: '🪐', desc: 'Circular path' },
  { name: 'flip', icon: '🔄', desc: 'Full axis rotation' },
  { name: 'wave', icon: '〜', desc: 'Wave motion path' },
  { name: 'drift', icon: '💨', desc: 'Slow random drift' },
  { name: 'grow', icon: '⬆', desc: 'Expand and loop' },
  { name: 'shrink', icon: '⬇', desc: 'Contract and loop' },
];

const SPEEDS = [
  { keyword: 'very slow / barely', value: '0.25 – 0.4' },
  { keyword: 'slow / gently', value: '0.4 – 0.8' },
  { keyword: 'medium / normal', value: '1.0 – 1.5' },
  { keyword: 'fast / quickly', value: '2.0 – 2.5' },
  { keyword: 'very fast / rapidly', value: '2.5 – 3.0' },
  { keyword: 'super fast / instantly', value: '3.5 – 4.0' },
];

export default function HelpPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState('objects');

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(v => !v)}
        className="fixed top-4 right-4 z-50 w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-violet-500/30 hover:scale-110 transition-transform cursor-pointer"
        title="Help / Reference"
      >
        <span className="text-white text-sm font-bold">?</span>
      </button>

      {/* Panel */}
      {isOpen && (
        <div className="fixed top-16 right-4 z-50 w-72 bg-[#0d0d1a] border border-violet-500/20 rounded-2xl shadow-2xl shadow-violet-500/10 overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-violet-900/50 to-cyan-900/30 border-b border-white/5">
            <h2 className="text-white font-semibold text-sm">Reference Guide</h2>
            <p className="text-slate-500 text-xs">All supported keywords</p>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-white/5">
            {['objects', 'animations', 'speeds'].map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 text-xs font-medium capitalize transition-colors cursor-pointer ${
                  tab === t
                    ? 'text-cyan-300 border-b-2 border-cyan-400 bg-cyan-500/5'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="p-3 max-h-80 overflow-y-auto custom-scroll">
            {tab === 'objects' && (
              <div className="space-y-1">
                {OBJECTS.map(o => (
                  <div key={o.name} className="flex items-start gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors">
                    <span className="text-base flex-shrink-0">{o.icon}</span>
                    <div>
                      <span className="text-white text-xs font-medium">{o.name}</span>
                      <p className="text-slate-600 text-xs">{o.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'animations' && (
              <div className="space-y-1">
                {ANIMATIONS.map(a => (
                  <div key={a.name} className="flex items-start gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors">
                    <span className="text-violet-400 text-sm font-mono w-4 flex-shrink-0">{a.icon}</span>
                    <div>
                      <span className="text-cyan-300 text-xs font-medium">{a.name}</span>
                      <p className="text-slate-600 text-xs">{a.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'speeds' && (
              <div className="space-y-2">
                {SPEEDS.map(s => (
                  <div key={s.keyword} className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                    <span className="text-slate-400 text-xs">{s.keyword}</span>
                    <span className="text-violet-300 text-xs font-mono">{s.value}</span>
                  </div>
                ))}
                <div className="mt-3 p-3 bg-violet-500/10 rounded-xl border border-violet-500/20">
                  <p className="text-violet-300 text-xs font-medium mb-1">Pro tips</p>
                  <ul className="text-slate-500 text-xs space-y-1">
                    <li>• Combine animations: <span className="text-slate-400">"bounce and spin"</span></li>
                    <li>• Set duration: <span className="text-slate-400">"for 5 seconds"</span></li>
                    <li>• Mood words: <span className="text-slate-400">"dramatic, elegant, chaotic"</span></li>
                    <li>• Materials: <span className="text-slate-400">"shiny, matte, wireframe"</span></li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
