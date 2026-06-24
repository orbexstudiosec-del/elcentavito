import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { WalletService } from '../wallet/wallet.service';

@Injectable()
export class AdminService {
  constructor(
    private readonly usersService: UsersService,
    private readonly walletService: WalletService,
  ) {}

  getAllUsers() {
    return this.usersService.findAll();
  }

  getAllTransactions() {
    return this.walletService.getAllTransactions();
  }

  approveDeposit(txId: number) {
    return this.walletService.approveDeposit(txId);
  }

  rejectTransaction(txId: number, notes?: string) {
    return this.walletService.rejectTransaction(txId, notes);
  }

  completeWithdrawal(txId: number) {
    return this.walletService.completeWithdrawal(txId);
  }

  setUserActive(id: number, isActive: boolean) {
    return this.usersService.setActive(id, isActive);
  }

  adjustCoins(userId: number, delta: number) {
    return this.usersService.updateCoins(userId, delta);
  }
}
