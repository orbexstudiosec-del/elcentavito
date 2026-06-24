export interface User {
  id: number;
  email: string;
  username: string;
  role: 'admin' | 'user';
  coins: number;
}

export interface Room {
  id: number;
  name: string;
  status: 'waiting' | 'playing' | 'finished';
  minBet: number;
  maxPlayers: number;
  pot: number;
  ownerId: number;
  createdAt: string;
}

export interface GamePlayer {
  userId: number;
  username: string;
  cards: string[];
  connected: boolean;
  bet: number;
}

export interface GameState {
  status: 'waiting' | 'playing' | 'finished';
  players: GamePlayer[];
  currentPlayerIndex: number;
  pot: number;
  lastDice: [number, number] | null;
  lastAction: string;
  winnerId: number | null;
  tableCards: string[];
  round: number;
}

export interface ChatMessage {
  id: number;
  roomId: number | null;
  userId: number | null;
  username: string;
  message: string;
  isSystem: boolean;
  createdAt: string;
}

export interface Transaction {
  id: number;
  userId: number;
  type: 'deposit' | 'withdrawal' | 'bet' | 'win' | 'penalty' | 'refund';
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  proofUrl?: string;
  bankAccount?: string;
  notes?: string;
  createdAt: string;
}

export interface RollResult {
  dice: [number, number];
  action: 'placed' | 'penalty' | 'miss';
  card?: string;
  won: boolean;
  message: string;
  playerId: number;
}
