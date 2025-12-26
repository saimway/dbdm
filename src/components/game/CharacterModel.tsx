import React, { useRef } from 'react';
import { Group } from 'three';
import { Character } from '../../store/gameStore';

interface CharacterModelProps {
  character: Character;
  [key: string]: any;
}

const CharacterModel: React.FC<CharacterModelProps> = ({ character, ...props }) => {
  const group = useRef<Group>(null);

  const getColors = (char: Character) => {
    switch (char) {
      case 'dwight': return { shirt: '#EEE', pants: '#333', skin: '#FCD' };
      case 'meg': return { shirt: '#C33', pants: '#222', skin: '#FCD' };
      case 'trapper': return { shirt: '#444', pants: '#222', skin: '#876' };
      case 'hillbilly': return { shirt: '#654', pants: '#342', skin: '#A98' };
      default: return { shirt: '#FFF', pants: '#000', skin: '#FCD' };
    }
  };

  const colors = getColors(character);

  return (
    <group ref={group} {...props}>
      {/* Body */}
      <mesh position={[0, 0.75, 0]}>
        <capsuleGeometry args={[0.4, 1, 4, 8]} />
        <meshStandardMaterial color={colors.shirt} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color={colors.skin} />
      </mesh>

      {/* Dwight's Glasses */}
      {character === 'dwight' && (
        <group position={[0, 1.6, 0.2]}>
          <mesh position={[-0.1, 0, 0]}>
            <boxGeometry args={[0.1, 0.05, 0.05]} />
            <meshStandardMaterial color="black" />
          </mesh>
          <mesh position={[0.1, 0, 0]}>
            <boxGeometry args={[0.1, 0.05, 0.05]} />
            <meshStandardMaterial color="black" />
          </mesh>
        </group>
      )}

      {/* Meg's Hair (Pigtails) */}
      {character === 'meg' && (
        <group position={[0, 1.7, 0]}>
           <mesh position={[-0.2, 0, -0.1]}>
             <sphereGeometry args={[0.1, 8, 8]} />
             <meshStandardMaterial color="#A33" />
           </mesh>
           <mesh position={[0.2, 0, -0.1]}>
             <sphereGeometry args={[0.1, 8, 8]} />
             <meshStandardMaterial color="#A33" />
           </mesh>
        </group>
      )}

      {/* Trapper's Mask */}
      {character === 'trapper' && (
         <mesh position={[0, 1.6, 0.22]} rotation={[0,0,0]}>
           <boxGeometry args={[0.3, 0.4, 0.05]} />
           <meshStandardMaterial color="#DDD" />
         </mesh>
      )}

      {/* Weapon placeholders */}
      {(character === 'trapper' || character === 'hillbilly') && (
        <mesh position={[0.6, 1, 0.4]} rotation={[0.5, 0, 0]}>
          <boxGeometry args={[0.1, 0.8, 0.1]} />
          <meshStandardMaterial color="#555" />
        </mesh>
      )}

    </group>
  );
};

export default CharacterModel;
