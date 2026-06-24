import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRoomDto } from './dto/create-room.dto';
import { Room, RoomStatus } from './entities/room.entity';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private readonly repo: Repository<Room>,
  ) {}

  async create(dto: CreateRoomDto, ownerId: number): Promise<Room> {
    const room = this.repo.create({ ...dto, ownerId, status: RoomStatus.WAITING });
    return this.repo.save(room);
  }

  async findAll(): Promise<Room[]> {
    return this.repo.find({
      where: [{ status: RoomStatus.WAITING }, { status: RoomStatus.PLAYING }],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: number): Promise<Room> {
    const room = await this.repo.findOne({ where: { id } });
    if (!room) throw new NotFoundException('Sala no encontrada');
    return room;
  }

  async updateStatus(id: number, status: RoomStatus) {
    await this.repo.update(id, { status });
  }

  async addToPot(id: number, amount: number) {
    await this.repo
      .createQueryBuilder()
      .update(Room)
      .set({ pot: () => `pot + ${amount}` })
      .where('id = :id', { id })
      .execute();
  }

  async resetPot(id: number) {
    await this.repo.update(id, { pot: 0 });
  }
}
