import React, { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/cannon';

import { useGameStore } from './store/gameStore';
import Lobby from './components/ui/Lobby';
import GameMap from './components/game/GameMap';
import PlayerController from './components/game/PlayerController';
import BotAI from './components/game/BotAI';

const Game = () => {
  const { selectedRole, addPlayer, players } = useGameStore();

  // Initialize Bots once
  useEffect(() => {
    // Clear existing players first? Or handle duplicates.
    // For now, just add them if list is empty.
    if (players.length === 0) {
        // Add Human Player placeholder (Controller updates position)
        addPlayer({
            id: 'player-1', isBot: false, role: selectedRole, character: 'dwight', // overwritten by Controller
            health: 'healthy', position: [0, 5, 0], rotation: [0, 0, 0], isChasing: false, perks: []
        });

        if (selectedRole === 'survivor') {
            // Add Killer Bot
            addPlayer({
                id: 'bot-killer', isBot: true, role: 'killer', character: 'trapper',
                health: 'healthy', position: [20, 5, -20], rotation: [0, 0, 0], isChasing: false, perks: []
            });
            // Add other survivor bot
            addPlayer({
                id: 'bot-surv-1', isBot: true, role: 'survivor', character: 'meg',
                health: 'healthy', position: [-10, 5, 0], rotation: [0, 0, 0], isChasing: false, perks: []
            });
        } else {
            // I am Killer, add 3 Survivor Bots
             addPlayer({
                id: 'bot-surv-1', isBot: true, role: 'survivor', character: 'dwight',
                health: 'healthy', position: [-10, 5, 0], rotation: [0, 0, 0], isChasing: false, perks: []
            });
             addPlayer({
                id: 'bot-surv-2', isBot: true, role: 'survivor', character: 'meg',
                health: 'healthy', position: [10, 5, 10], rotation: [0, 0, 0], isChasing: false, perks: []
            });
        }
    }
  }, []); // Run once on mount

  const bots = players.filter(p => p.isBot);

  return (
    <div style={{ width: '100vw', height: '100vh', touchAction: 'none' }}>
      <Canvas shadows camera={{ position: [0, 5, 10], fov: 60 }}>
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 20, 10]} intensity={0.8} castShadow />
        <Physics gravity={[0, -9.8, 0]}>
          <GameMap />
          <PlayerController />
          {bots.map(bot => (
              <BotAI key={bot.id} id={bot.id} role={bot.role} character={bot.character} startPosition={bot.position} />
          ))}
        </Physics>
      </Canvas>
      {/* UI Overlay for Gen Count */}
      <div style={{ position: 'absolute', top: 20, left: '50%', transform: 'translateX(-50%)', color: 'white', fontSize: '24px', fontWeight: 'bold' }}>
          Gens Left: {5 - useGameStore(s => s.generators.filter(g => g.isCompleted).length)}
      </div>

      {/* Escape / Win Condition */}
      {useGameStore(s => s.generators.filter(g => g.isCompleted).length) >= 5 && (
          <div style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translate(-50%, -50%)', color: 'green', fontSize: '48px', fontWeight: 'bold', textShadow: '0 0 10px black' }}>
              ESCAPE AVAILABLE
          </div>
      )}
    </div>
  );
};

function App() {
  const phase = useGameStore((state) => state.phase);

  return (
    <>
      {phase === 'lobby' && <Lobby />}
      {phase === 'game' && <Game />}
    </>
  );
}

export default App;
