import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { WithdrawDto } from './dto/withdraw.dto';
import { WalletService } from './wallet.service';

const uploadStorage = diskStorage({
  destination: './uploads',
  filename: (_req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `proof-${unique}${extname(file.originalname)}`);
  },
});

@Controller('wallet')
@UseGuards(JwtAuthGuard)
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get()
  async getWallet(@CurrentUser() user: any) {
    const transactions = await this.walletService.getTransactions(user.id);
    return { coins: Number(user.coins), transactions };
  }

  @Post('deposit')
  @UseInterceptors(FileInterceptor('proof', { storage: uploadStorage }))
  async requestDeposit(
    @CurrentUser() user: any,
    @Body('amount') amount: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('Se requiere comprobante');
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount < 0.1) throw new BadRequestException('Monto inválido');
    const proofUrl = `/uploads/${file.filename}`;
    return this.walletService.requestDeposit(user.id, parsedAmount, proofUrl);
  }

  @Post('withdraw')
  requestWithdrawal(@CurrentUser() user: any, @Body() dto: WithdrawDto) {
    return this.walletService.requestWithdrawal(user.id, dto);
  }
}
