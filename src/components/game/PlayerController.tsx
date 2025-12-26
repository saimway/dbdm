import React, { useRef, useEffect, useState } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { useSphere } from '@react-three/cannon';
import { Vector3, Quaternion, Euler } from 'three';
import { useKeyboardControls } from '../../hooks/useKeyboardControls';
import CharacterModel from './CharacterModel';
import { useGameStore } from '../../store/gameStore';

// Mobile UI Overlay (Joystick & Buttons) - Defined here for simplicity in MVP
const MobileControls = ({ onMove, onAction }: any) => {
  // Simple D-Pad for mobile prototype
  return (
    <div style={{ position: 'absolute', bottom: 20, left: 20, display: 'grid', gridTemplateColumns: '50px 50px 50px', gap: '10px' }}>
       <div></div>
       <button onTouchStart={() => onMove('forward', true)} onTouchEnd={() => onMove('forward', false)} style={{ width: '50px', height: '50px', opacity: 0.5 }}>^</button>
       <div></div>
       <button onTouchStart={() => onMove('left', true)} onTouchEnd={() => onMove('left', false)} style={{ width: '50px', height: '50px', opacity: 0.5 }}>&lt;</button>
       <button onTouchStart={() => onMove('backward', true)} onTouchEnd={() => onMove('backward', false)} style={{ width: '50px', height: '50px', opacity: 0.5 }}>v</button>
       <button onTouchStart={() => onMove('right', true)} onTouchEnd={() => onMove('right', false)} style={{ width: '50px', height: '50px', opacity: 0.5 }}>&gt;</button>

       <button
         onTouchStart={onAction}
         style={{ position: 'fixed', bottom: 40, right: 40, width: '80px', height: '80px', borderRadius: '50%', background: 'red', color: 'white', opacity: 0.7, fontSize: '14px' }}
       >
         ACTION
       </button>
    </div>
  );
};

const PlayerController = () => {
  const { camera } = useThree();
  const { selectedCharacter, selectedRole } = useGameStore();

  // Physics Body
  // Mass 1 = Player, LinearDamping prevents sliding forever
  const [ref, api] = useSphere(() => ({
    mass: 1,
    position: [0, 5, 0],
    fixedRotation: true,
    args: [0.5],
    material: { friction: 0 }
  }));

  // Controls
  const keyboard = useKeyboardControls();
  const [mobileInput, setMobileInput] = useState({ forward: false, backward: false, left: false, right: false });

  // Movement Constants
  const [sprintExhausted, setSprintExhausted] = useState(false);
  const hasSprintBurst = useGameStore(s => s.selectedPerks.includes('Sprint Burst'));

  let currentSpeed = selectedRole === 'killer' ? 6 : 5;

  // Sprint Burst Logic
  if (hasSprintBurst && !sprintExhausted && (keyboard.forward || mobileInput.forward)) {
      currentSpeed *= 1.5; // 150% speed
      setTimeout(() => setSprintExhausted(true), 3000); // 3 seconds burst
  }

  // Cooldown recovery (simplified)
  useEffect(() => {
      if (sprintExhausted) {
          const timer = setTimeout(() => setSprintExhausted(false), 40000); // 40s cooldown
          return () => clearTimeout(timer);
      }
  }, [sprintExhausted]);

  // Game Interactions
  const { generators, pallets, updateGeneratorProgress, setPalletState, updatePlayerPosition } = useGameStore();
  const [interactionText, setInteractionText] = useState('');

  // Interaction Check Loop
  useFrame(() => {
     if (!ref.current) return;
     const playerPos = position.current;

     // Sync Position for Bots (every frame is overkill, but simplest for MVP)
     // Optimization: only update if moved significantly or throttle
     // For this MVP, we update constantly to ensure smooth bot tracking
     updatePlayerPosition('player-1', playerPos, [0, yaw, 0]);

     // 1. Check Generators
     let foundGen = null;
     for (const gen of generators) {
         const dx = playerPos[0] - gen.position[0];
         const dz = playerPos[2] - gen.position[2];
         if (Math.sqrt(dx*dx + dz*dz) < 2 && !gen.isCompleted) {
             foundGen = gen;
             break;
         }
     }

     // 2. Check Pallets
     let foundPallet = null;
     for (const pal of pallets) {
         const dx = playerPos[0] - pal.position[0];
         const dz = playerPos[2] - pal.position[2];
         if (Math.sqrt(dx*dx + dz*dz) < 2.5 && !pal.isBroken) {
             foundPallet = pal;
             break;
         }
     }

     if (selectedRole === 'survivor') {
         if (foundGen) {
             setInteractionText(`Repair ${Math.floor(foundGen.progress)}%`);
             if (keyboard.action || mobileInput.forward /* Simulating action */) {
                 updateGeneratorProgress(foundGen.id, 0.5); // Repair rate
             }
         } else if (foundPallet && !foundPallet.isDropped) {
             setInteractionText('Drop Pallet');
             if (keyboard.action) {
                 setPalletState(foundPallet.id, true, false);
             }
         } else {
             setInteractionText('');
         }
     } else {
         // Killer
         if (foundPallet && foundPallet.isDropped) {
             setInteractionText('Break Pallet');
             if (keyboard.action) {
                 setPalletState(foundPallet.id, true, true);
             }
         } else {
             setInteractionText('');
         }
     }
  });

  // State for camera rotation
  const [yaw, setYaw] = useState(0); // Horizontal rotation
  const [pitch, setPitch] = useState(0.3); // Vertical rotation (tilt)

  // Velocity reference
  const velocity = useRef([0, 0, 0]);
  useEffect(() => api.velocity.subscribe((v) => (velocity.current = v)), [api.velocity]);

  // Position reference
  const position = useRef([0, 0, 0]);
  useEffect(() => api.position.subscribe((p) => (position.current = p)), [api.position]);

  // Handle Mobile Input
  const handleMobileMove = (dir: string, active: boolean) => {
    setMobileInput(prev => ({ ...prev, [dir]: active }));
  };

  useFrame(() => {
    if (!ref.current) return;

    // 1. Calculate Movement Direction based on Camera Yaw
    const forward = (keyboard.forward || mobileInput.forward) ? 1 : 0;
    const backward = (keyboard.backward || mobileInput.backward) ? 1 : 0;
    const left = (keyboard.left || mobileInput.left) ? 1 : 0;
    const right = (keyboard.right || mobileInput.right) ? 1 : 0;

    const zDir = forward - backward;
    const xDir = left - right; // Inverted for correct feel usually

    // 2. Rotate movement vector by Camera Yaw
    // Forward (z=1) means moving in direction of -sin(yaw), -cos(yaw) usually
    // Let's keep it simple: Direction vector relative to camera
    const moveVector = new Vector3(xDir, 0, -zDir); // standard WASD mapping relative to "forward"
    if (moveVector.length() > 0) moveVector.normalize().multiplyScalar(currentSpeed);

    // Apply rotation to vector
    moveVector.applyAxisAngle(new Vector3(0, 1, 0), yaw);

    // 3. Apply Velocity
    api.velocity.set(moveVector.x, velocity.current[1], moveVector.z);

    // 4. Update Camera Position (Third Person Follow)
    const camDist = 5;
    const camHeight = 2.5;

    // Calculate desired camera position
    const camX = position.current[0] + camDist * Math.sin(yaw);
    const camZ = position.current[2] + camDist * Math.cos(yaw);

    camera.position.set(camX, position.current[1] + camHeight, camZ);
    camera.lookAt(position.current[0], position.current[1] + 1, position.current[2]);

    // 5. Rotate Character to face movement direction
    if (Math.abs(moveVector.x) > 0.1 || Math.abs(moveVector.z) > 0.1) {
        const angle = Math.atan2(moveVector.x, moveVector.z);
        api.rotation.set(0, angle, 0);
    }
  });

  // Touch Camera Control (Swipe to rotate)
  useEffect(() => {
    let startX = 0;
    const onTouchStart = (e: TouchEvent) => { startX = e.touches[0].clientX; };
    const onTouchMove = (e: TouchEvent) => {
        const deltaX = e.touches[0].clientX - startX;
        setYaw(y => y + deltaX * 0.005);
        startX = e.touches[0].clientX;
    };

    // PC Mouse Drag
    const onMouseDown = (e: MouseEvent) => { startX = e.clientX; window.addEventListener('mousemove', onMouseMove); window.addEventListener('mouseup', onMouseUp); };
    const onMouseMove = (e: MouseEvent) => {
        const deltaX = e.clientX - startX;
        setYaw(y => y + deltaX * 0.005);
        startX = e.clientX;
    };
    const onMouseUp = () => { window.removeEventListener('mousemove', onMouseMove); window.removeEventListener('mouseup', onMouseUp); };

    window.addEventListener('touchstart', onTouchStart);
    window.addEventListener('touchmove', onTouchMove);
    window.addEventListener('mousedown', onMouseDown);

    return () => {
        window.removeEventListener('touchstart', onTouchStart);
        window.removeEventListener('touchmove', onTouchMove);
        window.removeEventListener('mousedown', onMouseDown);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);


  return (
    <>
      <mesh ref={ref}>
         <CharacterModel character={selectedCharacter} />
      </mesh>

      {/* HUD / Mobile Controls */}
      <HtmlOverlay>
         {interactionText && (
             <div style={{ position: 'absolute', top: '40%', left: '50%', transform: 'translate(-50%, -50%)', color: 'white', fontSize: '24px', fontWeight: 'bold', textShadow: '0 0 5px black' }}>
                 [E] {interactionText}
             </div>
         )}
         <MobileControls onMove={handleMobileMove} />
      </HtmlOverlay>
    </>
  );
};

// Helper to render HTML on top of Canvas
import { Html } from '@react-three/drei';
const HtmlOverlay = ({ children }: any) => {
    return <Html position={[0,0,0]} style={{ width: '100vw', height: '100vh', pointerEvents: 'none' }} zIndexRange={[100, 0]}>
        <div style={{ pointerEvents: 'auto', width: '100%', height: '100%' }}>
            {children}
        </div>
    </Html>;
}

export default PlayerController;
