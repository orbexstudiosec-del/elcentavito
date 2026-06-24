import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  findById(id: number) {
    return this.repo.findOne({ where: { id } });
  }

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  findByUsername(username: string) {
    return this.repo.findOne({ where: { username } });
  }

  create(data: Partial<User>) {
    return this.repo.save(this.repo.create(data));
  }

  async findAll() {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async updateCoins(userId: number, delta: number) {
    await this.repo
      .createQueryBuilder()
      .update(User)
      .set({ coins: () => `coins + ${delta}` })
      .where('id = :id', { id: userId })
      .execute();
  }

  async setActive(id: number, isActive: boolean) {
    const user = await this.repo.findOneOrFail({ where: { id } });
    user.isActive = isActive;
    return this.repo.save(user);
  }

  async updateRole(id: number, role: string) {
    await this.repo.update(id, { role: role as any });
  }
}
