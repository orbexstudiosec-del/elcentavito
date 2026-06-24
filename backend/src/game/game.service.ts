import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoomStatus } from '../rooms/entities/room.entity';
import { RoomsService } from '../rooms/rooms.service';
import { WalletService } from '../wallet/wallet.service';
import { GameSession, GameState } from './entities/game-session.entity';
import { dealCards, findCardByValue, getCardValue, rollDice } from './game.logic';

@Injectable()
export class GameService {
  constructor(
    @InjectRepository(GameSession)
    private readonly sessionRepo: Repository<GameSession>,
    private readonly roomsService: RoomsService,
    private readonly walletService: WalletService,
  ) {}

  async getActiveSession(roomId: number): Promise<GameSession | null> {
    return this.sessionRepo.findOne({
      where: { roomId },
      order: { createdAt: 'DESC' },
    });
  }

  async startGame(
    roomId: number,
    players: { userId: number; username: string }[],
  ): Promise<GameSession> {
    const room = await this.roomsService.findById(roomId);
    if (room.status !== RoomStatus.WAITING) {
      throw new BadRequestException('La sala no está en espera');
    }
    if (players.length < 2) {
      throw new BadRequestException('Se necesitan al menos 2 jugadores');
    }

    // Collect bets
    const bet = Number(room.minBet);
    let pot = 0;
    for (const p of players) {
      await this.walletService.collectBet(p.userId, bet);
      pot += bet;
    }

    // Deal cards
    const hands = dealCards(players.length);

    // Roll dice to determine first player
    const initRolls = players.map(() => rollDice());
    const sums = initRolls.map(([a, b]) => a + b);
    let maxSum = -1;
    let startIndex = 0;
    sums.forEach((s, i) => { if (s > maxSum) { maxSum = s; startIndex = i; } });

    const state: GameState = {
      status: 'playing',
      players: players.map((p, i) => ({
        userId: p.userId,
        username: p.username,
        cards: hands[i],
        connected: true,
        bet,
      })),
      currentPlayerIndex: startIndex,
      pot,
      lastDice: null,
      lastAction: `${players[startIndex].username} empieza (dados iniciales: ${sums.join(', ')})`,
      winnerId: null,
      tableCards: [],
      round: 0,
    };

    await this.roomsService.updateStatus(roomId, RoomStatus.PLAYING);
    await this.roomsService.addToPot(roomId, pot);

    const session = this.sessionRepo.create({ roomId, state });
    return this.sessionRepo.save(session);
  }

  async processRoll(
    roomId: number,
    userId: number,
  ): Promise<{
    dice: [number, number];
    action: 'placed' | 'penalty' | 'miss';
    card?: string;
    won: boolean;
    message: string;
    state: GameState;
  }> {
    const session = await this.getActiveSession(roomId);
    if (!session) throw new BadRequestException('No hay partida activa');
    const state = { ...session.state, players: session.state.players.map(p => ({ ...p, cards: [...p.cards] })) };

    const playerIndex = state.players.findIndex((p) => p.userId === userId);
    if (playerIndex !== state.currentPlayerIndex) {
      throw new BadRequestException('No es tu turno');
    }

    const dice = rollDice();
    const sum = dice[0] + dice[1];
    state.lastDice = dice;

    let action: 'placed' | 'penalty' | 'miss';
    let card: string | undefined;
    let won = false;
    let message = '';
    const player = state.players[playerIndex];

    if (sum === 9) {
      const penalty = 0.01;
      const deducted = await this.walletService.deductCoins(userId, penalty);
      state.pot += deducted;
      await this.roomsService.addToPot(roomId, deducted);
      action = 'penalty';
      message = `${player.username} sacó 9, paga multa $${deducted.toFixed(2)} al pozo`;
    } else {
      const matchCard = findCardByValue(player.cards, sum);
      if (matchCard) {
        player.cards = player.cards.filter((c) => c !== matchCard);
        state.tableCards.push(matchCard);
        card = matchCard;
        action = 'placed';
        const valueStr = sum === 11 ? 'Q' : sum === 12 ? 'K' : String(sum);
        message = `${player.username} pone un ${valueStr} en la mesa`;

        if (player.cards.length === 0) {
          won = true;
          state.winnerId = userId;
          state.status = 'finished';
          const winAmount = Number(state.pot.toFixed(2));
          await this.walletService.addCoins(userId, winAmount);
          await this.roomsService.updateStatus(roomId, RoomStatus.FINISHED);
          message = `🎉 ${player.username} gana el pozo de $${winAmount.toFixed(2)}!`;
        }
      } else {
        action = 'miss';
        const valueStr = sum === 11 ? 'Q' : sum === 12 ? 'K' : String(sum);
        message = `${player.username} no tiene ${valueStr}, pierde turno`;
      }
    }

    if (!won) {
      let next = (state.currentPlayerIndex + 1) % state.players.length;
      for (let i = 0; i < state.players.length; i++) {
        if (state.players[next].connected) break;
        next = (next + 1) % state.players.length;
      }
      state.currentPlayerIndex = next;
    }

    state.lastAction = message;
    state.round++;

    session.state = state;
    await this.sessionRepo.save(session);

    return { dice, action, card, won, message, state };
  }

  async setPlayerConnected(roomId: number, userId: number, connected: boolean) {
    const session = await this.getActiveSession(roomId);
    if (!session || session.state.status !== 'playing') return;
    const state = session.state;
    const player = state.players.find((p) => p.userId === userId);
    if (player) {
      player.connected = connected;
      session.state = state;
      await this.sessionRepo.save(session);
    }
  }
}
