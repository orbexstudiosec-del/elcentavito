import { IsInt, IsNumber, IsPositive, IsString, Max, Min } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  name: string;

  @IsNumber()
  @IsPositive()
  @Min(0.1)
  @Max(5)
  minBet: number;

  @IsInt()
  @Min(2)
  @Max(6)
  maxPlayers: number;
}
