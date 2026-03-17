import { useState } from 'react';
import type { GameConfig, GamePhase } from './types';
import { Setup } from './components/Setup';
import { Board } from './components/Board';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('setup');
  const [config, setConfig] = useState<GameConfig | null>(null);
  return (
    <>
      {phase === 'setup' && <Setup onStart={cfg => { setConfig(cfg); setPhase('playing'); }} />}
      {phase === 'playing' && config && <Board config={config} onBack={() => { setPhase('setup'); setConfig(null); }} />}
    </>
  );
}
