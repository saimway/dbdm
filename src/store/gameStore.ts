import { create } from 'zustand';

// Types
export type Role = 'survivor' | 'killer';
export type Character = 'dwight' | 'meg' | 'trapper' | 'hillbilly';
export type GamePhase = 'lobby' | 'loading' | 'game' | 'results';
export type HealthState = 'healthy' | 'injured' | 'dying' | 'hooked' | 'dead';

interface PlayerState {
  id: string;
  isBot: boolean;
  role: Role;
  character: Character;
  health: HealthState;
  position: [number, number, number];
  rotation: [number, number, number];
  isChasing: boolean;
  perks: string[];
}

interface GameState {
  // Global State
  phase: GamePhase;

  // Lobby State
  selectedRole: Role;
  selectedCharacter: Character;
  selectedPerks: string[];

  // Gameplay State
  players: PlayerState[];
  myPlayerId: string | null;
  generators: { id: string; position: [number, number, number]; progress: number; isCompleted: boolean }[];
  pallets: { id: string; position: [number, number, number]; isDropped: boolean; isBroken: boolean }[];

  // Actions
  updateGeneratorProgress: (id: string, amount: number) => void;
  setPalletState: (id: string, isDropped: boolean, isBroken: boolean) => void;
  setPhase: (phase: GamePhase) => void;
  setSelectedRole: (role: Role) => void;
  setSelectedCharacter: (char: Character) => void;
  togglePerk: (perk: string) => void;

  setMyPlayerId: (id: string) => void;
  addPlayer: (player: PlayerState) => void;
  updatePlayerPosition: (id: string, pos: [number, number, number], rot: [number, number, number]) => void;
  updatePlayerHealth: (id: string, health: HealthState) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  phase: 'lobby',

  selectedRole: 'survivor',
  selectedCharacter: 'dwight',
  selectedPerks: [],

  players: [],
  myPlayerId: null,
  generators: [
     { id: 'gen1', position: [12, 0.5, 12], progress: 0, isCompleted: false },
     { id: 'gen2', position: [-12, 0.5, -12], progress: 0, isCompleted: false },
     { id: 'gen3', position: [0, 4.5, -5], progress: 0, isCompleted: false },
     { id: 'gen4', position: [20, 0.5, 20], progress: 0, isCompleted: false },
     { id: 'gen5', position: [-20, 0.5, 20], progress: 0, isCompleted: false }
  ],
  pallets: [
     { id: 'pal1', position: [14, 1, 10], isDropped: false, isBroken: false },
     { id: 'pal2', position: [4, 1, -2], isDropped: false, isBroken: false }
  ],

  setPhase: (phase) => set({ phase }),

  updateGeneratorProgress: (id, amount) => set((state) => ({
    generators: state.generators.map(g => {
        if (g.id !== id) return g;
        const newProgress = Math.min(100, g.progress + amount);
        return { ...g, progress: newProgress, isCompleted: newProgress >= 100 };
    })
  })),

  setPalletState: (id, isDropped, isBroken) => set((state) => ({
     pallets: state.pallets.map(p => p.id === id ? { ...p, isDropped, isBroken } : p)
  })),
  setSelectedRole: (role) => set({ selectedRole: role }),
  setSelectedCharacter: (character) => set({ selectedCharacter: character }),
  togglePerk: (perk) => set((state) => {
    if (state.selectedPerks.includes(perk)) {
      return { selectedPerks: state.selectedPerks.filter(p => p !== perk) };
    }
    if (state.selectedPerks.length < 4) {
      return { selectedPerks: [...state.selectedPerks, perk] };
    }
    return {};
  }),

  setMyPlayerId: (id) => set({ myPlayerId: id }),
  addPlayer: (player) => set((state) => ({ players: [...state.players, player] })),
  updatePlayerPosition: (id, pos, rot) => set((state) => ({
    players: state.players.map((p) => (p.id === id ? { ...p, position: pos, rotation: rot } : p)),
  })),
  updatePlayerHealth: (id, health) => set((state) => ({
    players: state.players.map((p) => (p.id === id ? { ...p, health } : p)),
  })),
  resetGame: () => set({
    phase: 'lobby',
    players: [],
    generators: [],
    pallets: [],
  }),
}));
