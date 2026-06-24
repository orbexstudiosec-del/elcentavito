import { Column, CreateDateColumn, Entity, ManyToOne, JoinColumn, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Room } from '../../rooms/entities/room.entity';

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

@Entity('game_sessions')
export class GameSession {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Room)
  @JoinColumn({ name: 'roomId' })
  room: Room;

  @Column()
  roomId: number;

  @Column({ type: 'jsonb' })
  state: GameState;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
