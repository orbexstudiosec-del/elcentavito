import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { ChatMessage } from './chat/entities/chat-message.entity';
import { ChatModule } from './chat/chat.module';
import configuration from './config/configuration';
import { GameModule } from './game/game.module';
import { GameSession } from './game/entities/game-session.entity';
import { Room } from './rooms/entities/room.entity';
import { RoomsModule } from './rooms/rooms.module';
import { Transaction } from './wallet/entities/transaction.entity';
import { User } from './users/entities/user.entity';
import { UsersModule } from './users/users.module';
import { WalletModule } from './wallet/wallet.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get('database.url'),
        entities: [User, Transaction, Room, GameSession, ChatMessage],
        synchronize: true,
        logging: false,
      }),
    }),
    AuthModule,
    UsersModule,
    WalletModule,
    RoomsModule,
    GameModule,
    ChatModule,
    AdminModule,
  ],
})
export class AppModule {}
