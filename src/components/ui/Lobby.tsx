import React from 'react';
import { useGameStore, Role, Character } from '../../store/gameStore';
import { Canvas } from '@react-three/fiber';
import CharacterModel from '../game/CharacterModel';
import { OrbitControls } from '@react-three/drei';

const Lobby = () => {
  const {
    selectedRole, selectedCharacter, selectedPerks,
    setSelectedRole, setSelectedCharacter, togglePerk, setPhase
  } = useGameStore();

  const survivors: Character[] = ['dwight', 'meg'];
  const killers: Character[] = ['trapper', 'hillbilly'];

  const survivorPerks = ['Sprint Burst', 'Bond', 'Prove Thyself', 'Self Care'];
  const killerPerks = ['Brutal Strength', 'Enduring', 'Hubris', 'Agitation'];

  const characters = selectedRole === 'survivor' ? survivors : killers;
  const perks = selectedRole === 'survivor' ? survivorPerks : killerPerks;

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', background: '#111', color: 'white' }}>

      {/* Left Panel: Selection */}
      <div style={{ width: '30%', padding: '20px', borderRight: '1px solid #444', overflowY: 'auto' }}>
        <h2>DEAD BY DAYLIGHT WEB</h2>

        {/* Role Toggle */}
        <div style={{ display: 'flex', marginBottom: '20px' }}>
          <button
            style={{ flex: 1, padding: '10px', background: selectedRole === 'survivor' ? '#448' : '#333', color: 'white', border: 'none' }}
            onClick={() => setSelectedRole('survivor')}
          >
            SURVIVOR
          </button>
          <button
            style={{ flex: 1, padding: '10px', background: selectedRole === 'killer' ? '#844' : '#333', color: 'white', border: 'none' }}
            onClick={() => setSelectedRole('killer')}
          >
            KILLER
          </button>
        </div>

        {/* Character Selection */}
        <h3>Characters</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {characters.map((char) => (
            <button
              key={char}
              style={{
                padding: '10px',
                background: selectedCharacter === char ? '#666' : '#333',
                color: 'white',
                border: '1px solid #555',
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
              onClick={() => setSelectedCharacter(char)}
            >
              {char}
            </button>
          ))}
        </div>

        {/* Perk Selection */}
        <h3>Perks (Pick {4 - selectedPerks.length})</h3>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {perks.map((perk) => (
             <button
             key={perk}
             style={{
               padding: '10px',
               background: selectedPerks.includes(perk) ? '#AA4' : '#333',
               color: 'white',
               border: '1px solid #555',
               cursor: 'pointer'
             }}
             onClick={() => togglePerk(perk)}
           >
             {perk}
           </button>
          ))}
        </div>

        <button
          onClick={() => setPhase('game')}
          style={{ width: '100%', padding: '20px', fontSize: '20px', background: '#A33', color: 'white', border: 'none', cursor: 'pointer', marginTop: '20px' }}
        >
          READY
        </button>
      </div>

      {/* Right Panel: 3D Preview */}
      <div style={{ flex: 1, position: 'relative' }}>
        <Canvas shadows camera={{ position: [0, 2, 5], fov: 40 }}>
           <ambientLight intensity={0.5} />
           <spotLight position={[5, 5, 5]} angle={0.3} penumbra={1} castShadow />
           <pointLight position={[-5, 5, 5]} intensity={0.5} />

           <group position={[0, -1, 0]}>
             <CharacterModel character={selectedCharacter} />
           </group>

           <OrbitControls minPolarAngle={Math.PI/4} maxPolarAngle={Math.PI/2} enableZoom={false} />

           <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
             <planeGeometry args={[10, 10]} />
             <meshStandardMaterial color="#222" />
           </mesh>
        </Canvas>
        <div style={{ position: 'absolute', bottom: 20, right: 20, fontSize: '24px', fontWeight: 'bold' }}>
           {selectedCharacter.toUpperCase()}
        </div>
      </div>

    </div>
  );
};

export default Lobby;
