import React from 'react';
import { useBox, usePlane } from '@react-three/cannon';

// Ground Plane
export const Ground = (props: any) => {
  const [ref] = usePlane(() => ({ rotation: [-Math.PI / 2, 0, 0], ...props }));
  return (
    <mesh ref={ref} receiveShadow>
      <planeGeometry args={[100, 100]} />
      <meshStandardMaterial color="#1a1a1a" />
    </mesh>
  );
};

// Walls / Obstacles
export const Wall = (props: any) => {
  const [ref] = useBox(() => ({ type: 'Static', ...props }));
  return (
    <mesh ref={ref} castShadow receiveShadow>
      <boxGeometry args={props.args} />
      <meshStandardMaterial color="#444" />
    </mesh>
  );
};

import { useGameStore } from '../../store/gameStore';

// Generator (Interactable)
export const Generator = ({ id, ...props }: any) => {
  const [ref] = useBox(() => ({ type: 'Static', ...props }));
  const genState = useGameStore(s => s.generators.find(g => g.id === id));

  const isCompleted = genState?.isCompleted || false;
  const progress = genState?.progress || 0;

  return (
    <group ref={ref}>
      {/* Base */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.2, 1, 1]} />
        <meshStandardMaterial color={isCompleted ? "#44AA44" : "#334455"} />
      </mesh>
      {/* Pistons (Visual) - Move if repairing? */}
      <mesh position={[0, 1.2 + (progress > 0 && progress < 100 ? Math.sin(Date.now() / 200) * 0.1 : 0), 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.8]} />
        <meshStandardMaterial color={isCompleted ? "#88FF88" : "#888"} />
      </mesh>
       <mesh position={[0.3, 1.2, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.8]} />
        <meshStandardMaterial color="#888" />
      </mesh>
      {/* Progress Light */}
      <pointLight position={[0, 2, 0]} intensity={progress / 50} color="yellow" distance={3} />
    </group>
  );
};

// Pallet (Physics Interactive)
export const Pallet = ({ id, ...props }: any) => {
  const palletState = useGameStore(s => s.pallets.find(p => p.id === id));

  // Update physics based on state?
  // Cannon hooks don't support dynamic update of args easily without recreating,
  // but we can update rotation/position via API.
  const [ref, api] = useBox(() => ({
    mass: 50,
    ...props
  }));

  React.useEffect(() => {
      if (palletState?.isDropped) {
           api.rotation.set(Math.PI / 2, 0, 0); // Drop it flat
           api.position.set(props.position[0], 0.2, props.position[2]);
      }
  }, [palletState?.isDropped]);

  if (palletState?.isBroken) return null; // Destroyed

  return (
    <mesh ref={ref} castShadow>
      <boxGeometry args={[1.5, 2, 0.2]} />
      <meshStandardMaterial color="#8B4513" />
    </mesh>
  );
};

// Main Map Layout
const GameMap = () => {
  return (
    <group>
      <Ground />

      {/* Boundary Walls */}
      <Wall position={[0, 2.5, -25]} args={[50, 5, 1]} />
      <Wall position={[0, 2.5, 25]} args={[50, 5, 1]} />
      <Wall position={[-25, 2.5, 0]} args={[1, 5, 50]} />
      <Wall position={[25, 2.5, 0]} args={[1, 5, 50]} />

      {/* "Coal Tower" Main Building (Simplified) */}
      {/* Ground Floor Walls */}
      <Wall position={[-5, 2, -5]} args={[1, 4, 10]} />
      <Wall position={[5, 2, -5]} args={[1, 4, 10]} />
      <Wall position={[0, 2, -10]} args={[10, 4, 1]} />
      {/* Second Floor Floor */}
      <Wall position={[0, 4.1, -5]} args={[12, 0.2, 12]} />

      {/* Loops & Jungle Gyms (Random structures) */}
      <Wall position={[10, 1.5, 10]} args={[8, 3, 1]} />
      <Wall position={[14, 1.5, 6]} args={[1, 3, 8]} />

      <Wall position={[-15, 1.5, 15]} args={[1, 3, 10]} />
      <Wall position={[-10, 1.5, 20]} args={[10, 3, 1]} />

      {/* Generators */}
      <Generator id="gen1" position={[12, 0.5, 12]} args={[1.2, 1, 1]} />
      <Generator id="gen2" position={[-12, 0.5, -12]} args={[1.2, 1, 1]} />
      <Generator id="gen3" position={[0, 4.5, -5]} args={[1.2, 1, 1]} /> {/* Inside Main Building */}
      <Generator id="gen4" position={[20, 0.5, 20]} args={[1.2, 1, 1]} />
      <Generator id="gen5" position={[-20, 0.5, 20]} args={[1.2, 1, 1]} />

      {/* Pallets (Placed at loops) */}
      {/* One between the L-walls at (10, 10) */}
      <Pallet id="pal1" position={[14, 1, 10]} rotation={[0, Math.PI/4, 0]} />
       {/* One near main building */}
      <Pallet id="pal2" position={[4, 1, -2]} rotation={[0, 0, 0]} />

    </group>
  );
};

export default GameMap;
