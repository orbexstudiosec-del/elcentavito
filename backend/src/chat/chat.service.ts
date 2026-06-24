import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { ChatMessage } from './entities/chat-message.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatMessage)
    private readonly repo: Repository<ChatMessage>,
  ) {}

  async saveMessage(data: {
    roomId?: number;
    userId?: number;
    username?: string;
    message: string;
    isSystem?: boolean;
  }): Promise<ChatMessage> {
    const msg = this.repo.create({
      roomId: data.roomId ?? null,
      userId: data.userId ?? null,
      username: data.username ?? 'Sistema',
      message: data.message,
      isSystem: data.isSystem ?? false,
    });
    return this.repo.save(msg);
  }

  async getHistory(roomId: number | null): Promise<ChatMessage[]> {
    const where = roomId == null ? { roomId: IsNull() } : { roomId };
    return this.repo.find({
      where,
      order: { createdAt: 'ASC' },
      take: 50,
    });
  }
}
