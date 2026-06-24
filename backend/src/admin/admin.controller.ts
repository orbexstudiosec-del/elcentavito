import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  getUsers() {
    return this.adminService.getAllUsers();
  }

  @Patch('users/:id/active')
  setActive(@Param('id') id: string, @Body('isActive') isActive: boolean) {
    return this.adminService.setUserActive(+id, isActive);
  }

  @Post('users/:id/coins')
  adjustCoins(@Param('id') id: string, @Body('delta') delta: number) {
    return this.adminService.adjustCoins(+id, delta);
  }

  @Get('transactions')
  getTransactions() {
    return this.adminService.getAllTransactions();
  }

  @Post('transactions/:id/approve-deposit')
  approveDeposit(@Param('id') id: string) {
    return this.adminService.approveDeposit(+id);
  }

  @Post('transactions/:id/reject')
  rejectTransaction(@Param('id') id: string, @Body('notes') notes?: string) {
    return this.adminService.rejectTransaction(+id, notes);
  }

  @Post('transactions/:id/complete-withdrawal')
  completeWithdrawal(@Param('id') id: string) {
    return this.adminService.completeWithdrawal(+id);
  }
}
