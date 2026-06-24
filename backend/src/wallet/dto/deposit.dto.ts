import { IsNumber, IsPositive, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class DepositDto {
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  @Min(0.1)
  @Max(1000)
  amount: number;
}
