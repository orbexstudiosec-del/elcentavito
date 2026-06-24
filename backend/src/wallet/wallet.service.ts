import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { WithdrawDto } from './dto/withdraw.dto';
import {
  Transaction,
  TransactionStatus,
  TransactionType,
} from './entities/transaction.entity';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Transaction)
    private readonly txRepo: Repository<Transaction>,
    private readonly usersService: UsersService,
    private readonly config: ConfigService,
  ) {}

  async requestDeposit(userId: number, amount: number, proofUrl: string) {
    const tx = this.txRepo.create({
      userId,
      type: TransactionType.DEPOSIT,
      amount,
      proofUrl,
      status: TransactionStatus.PENDING,
    });
    return this.txRepo.save(tx);
  }

  async requestWithdrawal(userId: number, dto: WithdrawDto) {
    const user = await this.usersService.findById(userId);
    if (Number(user.coins) < dto.amount) {
      throw new BadRequestException('Saldo insuficiente');
    }
    const commission = this.config.get<number>('withdrawalCommission');
    const fee = Number((dto.amount * commission).toFixed(2));
    const net = Number((dto.amount - fee).toFixed(2));

    await this.usersService.updateCoins(userId, -dto.amount);

    const tx = this.txRepo.create({
      userId,
      type: TransactionType.WITHDRAWAL,
      amount: dto.amount,
      bankAccount: dto.bankAccount,
      notes: `Comisión: $${fee} | Neto: $${net}`,
      status: TransactionStatus.PENDING,
    });
    return this.txRepo.save(tx);
  }

  async getTransactions(userId: number) {
    return this.txRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async addCoins(userId: number, amount: number) {
    await this.usersService.updateCoins(userId, amount);
    return this.txRepo.save(
      this.txRepo.create({
        userId,
        type: TransactionType.WIN,
        amount,
        status: TransactionStatus.COMPLETED,
      }),
    );
  }

  async deductCoins(userId: number, amount: number) {
    const user = await this.usersService.findById(userId);
    const actual = Math.min(amount, Number(user.coins));
    if (actual > 0) {
      await this.usersService.updateCoins(userId, -actual);
    }
    return actual;
  }

  async collectBet(userId: number, amount: number) {
    const user = await this.usersService.findById(userId);
    if (Number(user.coins) < amount) throw new BadRequestException(`${user.username} no tiene saldo suficiente`);
    await this.usersService.updateCoins(userId, -amount);
    await this.txRepo.save(
      this.txRepo.create({
        userId,
        type: TransactionType.BET,
        amount,
        status: TransactionStatus.COMPLETED,
      }),
    );
  }

  // Admin operations
  async getAllTransactions() {
    return this.txRepo.find({ order: { createdAt: 'DESC' }, relations: ['user'] });
  }

  async approveDeposit(txId: number) {
    const tx = await this.txRepo.findOne({ where: { id: txId } });
    if (!tx) throw new NotFoundException('Transacción no encontrada');
    if (tx.type !== TransactionType.DEPOSIT) throw new BadRequestException();
    tx.status = TransactionStatus.APPROVED;
    await this.txRepo.save(tx);
    await this.usersService.updateCoins(tx.userId, Number(tx.amount));
    return tx;
  }

  async rejectTransaction(txId: number, notes?: string) {
    const tx = await this.txRepo.findOne({ where: { id: txId } });
    if (!tx) throw new NotFoundException('Transacción no encontrada');
    if (tx.type === TransactionType.WITHDRAWAL && tx.status === TransactionStatus.PENDING) {
      await this.usersService.updateCoins(tx.userId, Number(tx.amount));
    }
    tx.status = TransactionStatus.REJECTED;
    if (notes) tx.notes = notes;
    return this.txRepo.save(tx);
  }

  async completeWithdrawal(txId: number) {
    const tx = await this.txRepo.findOne({ where: { id: txId } });
    if (!tx || tx.type !== TransactionType.WITHDRAWAL) throw new BadRequestException();
    tx.status = TransactionStatus.COMPLETED;
    return this.txRepo.save(tx);
  }
}
