'use client';
import { create } from 'zustand';
import { ChatMessage, GameState, Room, RollResult } from '@/types';

interface GameStore {
  rooms: Room[];
  currentRoom: Room | null;
  gameState: GameState | null;
  lobbyMessages: ChatMessage[];
  roomMessages: ChatMessage[];
  connectedPlayers: { userId: number; username: string }[];
  lastRoll: RollResult | null;
  setRooms: (rooms: Room[]) => void;
  setCurrentRoom: (room: Room | null) => void;
  setGameState: (state: GameState | null) => void;
  addLobbyMessage: (msg: ChatMessage) => void;
  addRoomMessage: (msg: ChatMessage) => void;
  setLobbyHistory: (msgs: ChatMessage[]) => void;
  setRoomHistory: (msgs: ChatMessage[]) => void;
  setConnectedPlayers: (players: { userId: number; username: string }[]) => void;
  setLastRoll: (roll: RollResult | null) => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  rooms: [],
  currentRoom: null,
  gameState: null,
  lobbyMessages: [],
  roomMessages: [],
  connectedPlayers: [],
  lastRoll: null,

  setRooms: (rooms) => set({ rooms }),
  setCurrentRoom: (room) => set({ currentRoom: room }),
  setGameState: (gameState) => set({ gameState }),
  addLobbyMessage: (msg) =>
    set((s) => ({ lobbyMessages: [...s.lobbyMessages.slice(-99), msg] })),
  addRoomMessage: (msg) =>
    set((s) => ({ roomMessages: [...s.roomMessages.slice(-99), msg] })),
  setLobbyHistory: (msgs) => set({ lobbyMessages: msgs }),
  setRoomHistory: (msgs) => set({ roomMessages: msgs }),
  setConnectedPlayers: (players) => set({ connectedPlayers: players }),
  setLastRoll: (lastRoll) => set({ lastRoll }),
  reset: () =>
    set({
      currentRoom: null,
      gameState: null,
      roomMessages: [],
      connectedPlayers: [],
      lastRoll: null,
    }),
}));
