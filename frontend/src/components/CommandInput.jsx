import { useState, useRef, useEffect, useCallback } from 'react';

const PLACEHOLDER_EXAMPLES = [
  'Create a shiny gold torus spinning fast...',
  'Make a dramatic red sphere that bounces and pulses...',
  'Show a glowing cyan wireframe cube rotating slowly...',
  'Create a tiny blue icosahedron that wobbles and shakes...',
  'Make a giant silver capsule that orbits and drifts...',
];

const EXAMPLE_COMMANDS = [
  'Create a shiny gold torus that spins fast and floats gently',
  'Make a dramatic red sphere that bounces fast and pulses',
  'Show a glowing cyan wireframe cube rotating slowly with fog',
  'Create a tiny blue icosahedron that wobbles and shakes for 5 seconds',
  'Make a giant silver capsule orbit with neon purple lighting',
  'Create a matte black octahedron that drifts slowly and grows',
  'Show a neon green sphere bouncing very fast in a dark scene',
  'Make a metallic dodecahedron flip and rotate chaotically',
];

export default function CommandInput({ onSubmit, isLoading, error, lastConfig }) {
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [showJSON, setShowJSON] = useState(false);
  const [placeholder, setPlaceholder] = useState(PLACEHOLDER_EXAMPLES[0]);
  const textareaRef = useRef(null);
  const placeholderIdx = useRef(0);

  // Rotate placeholders
  useEffect(() => {
    const interval = setInterval(() => {
      placeholderIdx.current = (placeholderIdx.current + 1) % PLACEHOLDER_EXAMPLES.length;
      setPlaceholder(PLACEHOLDER_EXAMPLES[placeholderIdx.current]);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = useCallback(() => {
    const trimmed = command.trim();
    if (!trimmed || isLoading) return;
    setHistory(prev => [trimmed, ...prev.slice(0, 9)]);
    setHistoryIdx(-1);
    onSubmit(trimmed);
    setCommand('');
  }, [command, isLoading, onSubmit]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
      return;
    }
    // History navigation
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const nextIdx = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(nextIdx);
      if (history[nextIdx]) setCommand(history[nextIdx]);
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = Math.max(historyIdx - 1, -1);
      setHistoryIdx(nextIdx);
      setCommand(nextIdx === -1 ? '' : history[nextIdx]);
    }
  };

  const useExample = (cmd) => {
    setCommand(cmd);
    textareaRef.current?.focus();
  };

  return (
    <div className="flex flex-col h-full gap-4 p-4">

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <span className="text-white text-xs font-bold">AI</span>
        </div>
        <div>
          <h1 className="text-white font-bold text-sm tracking-wider uppercase">AI Animation Engine</h1>
          <p className="text-slate-500 text-xs">Powered by Groq · llama-3.3-70b</p>
        </div>
        <div className="ml-auto w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400" />
      </div>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />

      {/* Example commands */}
      <div>
        <p className="text-slate-500 text-xs uppercase tracking-wider mb-2">Try these commands</p>
        <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto custom-scroll">
          {EXAMPLE_COMMANDS.map((cmd, i) => (
            <button
              key={i}
              onClick={() => useExample(cmd)}
              className="text-left text-xs text-slate-400 hover:text-cyan-300 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-cyan-500/30 rounded-lg px-3 py-2 transition-all duration-200 cursor-pointer"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-slate-700/50 to-transparent" />

      {/* Input area */}
      <div className="flex flex-col gap-2 mt-auto">
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={3}
            disabled={isLoading}
            className="w-full bg-white/5 border border-white/10 hover:border-violet-500/40 focus:border-violet-500/70 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-600 resize-none outline-none transition-all duration-300 focus:bg-white/8 focus:shadow-lg focus:shadow-violet-500/10 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <div className="absolute bottom-3 right-3 text-slate-700 text-xs">
            {command.length}/500
          </div>
        </div>

        {/* Submit button */}
        <button
          onClick={handleSubmit}
          disabled={isLoading || !command.trim()}
          className="w-full py-3 rounded-xl font-semibold text-sm tracking-wide transition-all duration-300 relative overflow-hidden
            bg-gradient-to-r from-violet-600 to-cyan-500 text-white
            hover:from-violet-500 hover:to-cyan-400 hover:shadow-lg hover:shadow-violet-500/30
            disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none
            active:scale-[0.98] cursor-pointer"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Thinking with AI...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <span>✦</span> Generate Animation
            </span>
          )}
        </button>

        <p className="text-slate-700 text-xs text-center">
          Enter to submit · ↑↓ for history · Shift+Enter for newline
        </p>
      </div>

      {/* Error display */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3">
          <p className="text-red-400 text-xs font-medium">⚠ {error}</p>
        </div>
      )}

      {/* JSON Viewer */}
      {lastConfig && (
        <div className="border border-white/5 rounded-xl overflow-hidden">
          <button
            onClick={() => setShowJSON(v => !v)}
            className="w-full flex items-center justify-between px-3 py-2 bg-white/5 hover:bg-white/8 transition-colors cursor-pointer"
          >
            <span className="text-xs text-slate-400 font-mono">AI Response JSON</span>
            <span className="text-slate-600 text-xs">{showJSON ? '▲' : '▼'}</span>
          </button>
          {showJSON && (
            <pre className="text-xs text-emerald-400/80 bg-black/30 p-3 overflow-auto max-h-48 custom-scroll font-mono leading-relaxed">
              {JSON.stringify(lastConfig, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
