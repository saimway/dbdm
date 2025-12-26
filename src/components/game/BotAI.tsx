import React, { useRef, useEffect, useState } from 'react';
import { useSphere } from '@react-three/cannon';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { useGameStore, Role, Character } from '../../store/gameStore';
import CharacterModel from './CharacterModel';

interface BotProps {
  id: string;
  role: Role;
  character: Character;
  startPosition: [number, number, number];
}

const BotAI: React.FC<BotProps> = ({ id, role, character, startPosition }) => {
  const [ref, api] = useSphere(() => ({
    mass: 1,
    position: startPosition,
    fixedRotation: true,
    args: [0.5],
  }));

  const { players, generators, updateGeneratorProgress, updatePlayerHealth } = useGameStore();

  // Local state for AI logic
  const [currentState, setCurrentState] = useState<'idle' | 'patrol' | 'chase' | 'repair' | 'flee'>('idle');
  const [targetPos, setTargetPos] = useState<Vector3 | null>(null);
  const position = useRef([0, 0, 0]);

  useEffect(() => api.position.subscribe((p) => (position.current = p)), [api.position]);

  useFrame(() => {
    if (!ref.current) return;
    const myPos = new Vector3(...position.current);

    // Find the human player (assuming 1 human for now) to interact with
    // In a full game, we'd check all players.
    // Wait, we need to know where the human is.
    // The store doesn't track live positions of all players every frame for performance,
    // but for bots to work, we might need a reference or they check the store if we updated it.
    // OPTIMIZATION: We won't update store every frame.
    // Instead, let's assume the Human Player updates their position in the store every 100ms
    // OR we pass the human ref if possible.
    // For this MVP, let's update store in PlayerController.

    // Let's grab the human player from the store.
    const human = players.find(p => !p.isBot); // We need to add 'isBot' to store logic
    // Actually, let's just cheat and assume the human is at (0,0,0) if not found,
    // but we really need the real position.
    // I will add 'updatePlayerPosition' call in PlayerController.

    // AI LOGIC
    if (role === 'killer') {
       // KILLER BOT
       if (human && human.role === 'survivor') {
           const humanPos = new Vector3(...human.position);
           const dist = myPos.distanceTo(humanPos);

           if (dist < 15) {
               // Chase
               const dir = humanPos.clone().sub(myPos).normalize().multiplyScalar(4.5); // Slower than player sprint, faster than walk
               api.velocity.set(dir.x, -1, dir.z);

               // Attack
               if (dist < 1.5) {
                   // Hit!
                   // Cooldown check would go here
                   if (Math.random() < 0.05) { // Random chance per frame to hit if close (debounce IRL)
                        updatePlayerHealth(human.id, 'injured');
                   }
               }
           } else {
               // Patrol Generators
               if (!targetPos || myPos.distanceTo(targetPos) < 2) {
                   // Pick random gen
                   const randomGen = generators[Math.floor(Math.random() * generators.length)];
                   setTargetPos(new Vector3(...randomGen.position));
               }

               if (targetPos) {
                   const dir = targetPos.clone().sub(myPos).normalize().multiplyScalar(3);
                   api.velocity.set(dir.x, -1, dir.z);
               }
           }
       }
    } else {
        // SURVIVOR BOT
        // Check for killer
        // Since we don't have a reference to the Killer bot easily here without scanning all entities...
        // We'll simplify: Survivor bots just do gens unless "Scared" (random event or proximity if we had it).

        if (!targetPos || myPos.distanceTo(targetPos) < 2) {
             // Find closest incomplete gen
             const incompleteGens = generators.filter(g => !g.isCompleted);
             if (incompleteGens.length > 0) {
                 // Sort by distance
                 incompleteGens.sort((a, b) => {
                     const dA = myPos.distanceTo(new Vector3(...a.position));
                     const dB = myPos.distanceTo(new Vector3(...b.position));
                     return dA - dB;
                 });
                 setTargetPos(new Vector3(...incompleteGens[0].position));
             }
        }

        if (targetPos) {
             const distToGen = myPos.distanceTo(targetPos);
             if (distToGen < 2) {
                 // Repair
                 const gen = generators.find(g => Math.abs(g.position[0] - targetPos.x) < 0.1 && Math.abs(g.position[2] - targetPos.z) < 0.1);
                 if (gen && !gen.isCompleted) {
                     updateGeneratorProgress(gen.id, 0.1); // Slow repair
                     api.velocity.set(0, 0, 0); // Stop
                 } else {
                     setTargetPos(null); // Find next
                 }
             } else {
                 // Move to gen
                 const dir = targetPos.clone().sub(myPos).normalize().multiplyScalar(4);
                 api.velocity.set(dir.x, -1, dir.z);
             }
        }
    }
  });

  return (
    <mesh ref={ref}>
       <CharacterModel character={character} />
       {/* Bot Indicator */}
       <mesh position={[0, 2.5, 0]}>
           <sphereGeometry args={[0.2]} />
           <meshStandardMaterial color="red" />
       </mesh>
    </mesh>
  );
};

export default BotAI;
