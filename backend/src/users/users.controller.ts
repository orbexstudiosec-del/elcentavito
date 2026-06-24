import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: any) {
    const fresh = await this.usersService.findById(user.id);
    return {
      id: fresh.id,
      email: fresh.email,
      username: fresh.username,
      role: fresh.role,
      coins: Number(fresh.coins),
    };
  }
}
