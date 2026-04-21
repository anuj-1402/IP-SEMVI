import { useState, useCallback } from 'react';
import CommandInput from './components/CommandInput';
import AnimationCanvas from './components/AnimationCanvas';
import HelpPanel from './components/HelpPanel';
import { parseCommand } from './api/parseCommand';

export default function App() {
  const [animationConfig, setAnimationConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isIdle, setIsIdle] = useState(true);

  const handleSubmit = useCallback(async (command) => {
    setIsLoading(true);
    setError(null);

    try {
      const config = await parseCommand(command);
      setAnimationConfig(config);
      setIsIdle(false);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.details ||
        err.message ||
        'Failed to connect to the animation server.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#07070f] font-sans">

      {/* ── Left Panel — Command Input ── */}
      <div className="w-full md:w-[380px] lg:w-[420px] flex-shrink-0 h-full bg-[#0a0a16] border-r border-white/5 flex flex-col overflow-y-auto">
        <CommandInput
          onSubmit={handleSubmit}
          isLoading={isLoading}
          error={error}
          lastConfig={animationConfig}
        />
      </div>

      {/* ── Right Panel — 3D Canvas ── */}
      <div className="flex-1 h-full relative">
        <AnimationCanvas
          animationConfig={animationConfig}
          isIdle={isIdle}
        />
      </div>

      {/* ── Help Panel (floating) ── */}
      <HelpPanel />
    </div>
  );
}
