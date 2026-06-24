import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ChatModule } from '../chat/chat.module';
import { RoomsModule } from '../rooms/rooms.module';
import { UsersModule } from '../users/users.module';
import { WalletModule } from '../wallet/wallet.module';
import { GameSession } from './entities/game-session.entity';
import { GameGateway } from './game.gateway';
import { GameService } from './game.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([GameSession]),
    AuthModule,
    UsersModule,
    RoomsModule,
    WalletModule,
    ChatModule,
  ],
  providers: [GameService, GameGateway],
  exports: [GameService],
})
export class GameModule {}
