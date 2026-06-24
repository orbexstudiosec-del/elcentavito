import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';
import { ChatService } from '../chat/chat.service';
import { RoomsService } from '../rooms/rooms.service';
import { UsersService } from '../users/users.service';
import { GameService } from './game.service';

interface RoomPlayer {
  userId: number;
  username: string;
  socketId: string;
}

@WebSocketGateway({
  cors: { origin: '*', credentials: true },
})
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // roomId → players currently in that room
  private roomPlayers = new Map<number, Map<number, RoomPlayer>>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly roomsService: RoomsService,
    private readonly gameService: GameService,
    private readonly chatService: ChatService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        (client.handshake.auth as any)?.token ||
        client.handshake.headers?.authorization?.split(' ')[1];
      if (!token) { client.disconnect(); return; }

      const payload = this.jwtService.verify(token);
      const user = await this.usersService.findById(payload.sub);
      if (!user || !user.isActive) { client.disconnect(); return; }

      client.data.userId = user.id;
      client.data.username = user.username;

      // Send lobby data
      const rooms = await this.roomsService.findAll();
      client.emit('room:list', rooms);

      const history = await this.chatService.getHistory(null);
      client.emit('chat:history', { roomId: null, messages: history });
    } catch {
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data?.userId;
    const roomId = client.data?.roomId;
    if (!userId) return;

    if (roomId) {
      this.removeFromRoom(roomId, userId);
      await this.gameService.setPlayerConnected(roomId, userId, false);
      this.broadcastRoomState(roomId);

      const session = await this.gameService.getActiveSession(roomId);
      if (session) {
        this.server.to(`room:${roomId}`).emit('game:state', session.state);
      }
    }
  }

  // ─── Room events ──────────────────────────────────────────────

  @SubscribeMessage('room:create')
  async handleCreateRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { name: string; minBet: number; maxPlayers: number },
  ) {
    try {
      const room = await this.roomsService.create(data, client.data.userId);
      const rooms = await this.roomsService.findAll();
      this.server.emit('room:list', rooms);
      return { success: true, room };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  @SubscribeMessage('room:join')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: number },
  ) {
    try {
      const room = await this.roomsService.findById(data.roomId);
      const players = this.roomPlayers.get(data.roomId) ?? new Map();

      if (players.size >= room.maxPlayers && !players.has(client.data.userId)) {
        return { success: false, error: 'Sala llena' };
      }

      // Leave previous room if any
      if (client.data.roomId && client.data.roomId !== data.roomId) {
        this.removeFromRoom(client.data.roomId, client.data.userId);
        client.leave(`room:${client.data.roomId}`);
      }

      client.join(`room:${data.roomId}`);
      client.data.roomId = data.roomId;

      if (!this.roomPlayers.has(data.roomId)) {
        this.roomPlayers.set(data.roomId, new Map());
      }
      this.roomPlayers.get(data.roomId).set(client.data.userId, {
        userId: client.data.userId,
        username: client.data.username,
        socketId: client.id,
      });

      // Reconnect in active game
      await this.gameService.setPlayerConnected(data.roomId, client.data.userId, true);

      // Send room history
      const history = await this.chatService.getHistory(data.roomId);
      client.emit('chat:history', { roomId: data.roomId, messages: history });

      // Send current game state if exists
      const session = await this.gameService.getActiveSession(data.roomId);
      if (session) {
        client.emit('game:state', session.state);
      }

      this.broadcastRoomState(data.roomId);

      // System message
      const msg = await this.chatService.saveMessage({
        roomId: data.roomId,
        message: `${client.data.username} entró a la sala`,
        isSystem: true,
      });
      this.server.to(`room:${data.roomId}`).emit('chat:message', msg);

      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  @SubscribeMessage('room:leave')
  async handleLeaveRoom(@ConnectedSocket() client: Socket) {
    const roomId = client.data.roomId;
    if (!roomId) return;

    this.removeFromRoom(roomId, client.data.userId);
    client.leave(`room:${roomId}`);
    client.data.roomId = null;

    const msg = await this.chatService.saveMessage({
      roomId,
      message: `${client.data.username} salió de la sala`,
      isSystem: true,
    });
    this.server.to(`room:${roomId}`).emit('chat:message', msg);
    this.broadcastRoomState(roomId);

    return { success: true };
  }

  // ─── Game events ──────────────────────────────────────────────

  @SubscribeMessage('game:start')
  async handleStartGame(@ConnectedSocket() client: Socket) {
    const roomId = client.data.roomId;
    if (!roomId) return { success: false, error: 'No estás en una sala' };

    try {
      const room = await this.roomsService.findById(roomId);
      if (room.ownerId !== client.data.userId) {
        return { success: false, error: 'Solo el dueño puede iniciar' };
      }

      const players = Array.from(this.roomPlayers.get(roomId)?.values() ?? []);
      if (players.length < 2) {
        return { success: false, error: 'Se necesitan al menos 2 jugadores' };
      }

      const session = await this.gameService.startGame(roomId, players);
      const rooms = await this.roomsService.findAll();
      this.server.emit('room:list', rooms);
      this.server.to(`room:${roomId}`).emit('game:started', session.state);
      this.server.to(`room:${roomId}`).emit('game:state', session.state);

      const msg = await this.chatService.saveMessage({
        roomId,
        message: '🃏 ¡La partida ha comenzado!',
        isSystem: true,
      });
      this.server.to(`room:${roomId}`).emit('chat:message', msg);

      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  @SubscribeMessage('game:roll')
  async handleRoll(@ConnectedSocket() client: Socket) {
    const roomId = client.data.roomId;
    if (!roomId) return { success: false, error: 'No estás en una sala' };

    try {
      const result = await this.gameService.processRoll(roomId, client.data.userId);

      this.server.to(`room:${roomId}`).emit('game:state', result.state);
      this.server.to(`room:${roomId}`).emit('game:roll_result', {
        dice: result.dice,
        action: result.action,
        card: result.card,
        won: result.won,
        message: result.message,
        playerId: client.data.userId,
      });

      // Save chat message for the action
      const chatMsg = await this.chatService.saveMessage({
        roomId,
        message: result.message,
        isSystem: true,
      });
      this.server.to(`room:${roomId}`).emit('chat:message', chatMsg);

      if (result.won) {
        const rooms = await this.roomsService.findAll();
        this.server.emit('room:list', rooms);
      }

      return { success: true, ...result };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  // ─── Chat events ──────────────────────────────────────────────

  @SubscribeMessage('chat:send')
  async handleChat(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId?: number; message: string },
  ) {
    if (!data.message?.trim()) return;

    const msg = await this.chatService.saveMessage({
      roomId: data.roomId ?? null,
      userId: client.data.userId,
      username: client.data.username,
      message: data.message.slice(0, 500),
      isSystem: false,
    });

    if (data.roomId) {
      this.server.to(`room:${data.roomId}`).emit('chat:message', msg);
    } else {
      this.server.emit('chat:message', msg);
    }

    return { success: true };
  }

  // ─── Helpers ──────────────────────────────────────────────────

  private removeFromRoom(roomId: number, userId: number) {
    this.roomPlayers.get(roomId)?.delete(userId);
  }

  private broadcastRoomState(roomId: number) {
    const players = Array.from(this.roomPlayers.get(roomId)?.values() ?? []);
    this.server.to(`room:${roomId}`).emit('room:players', players);
  }
}
