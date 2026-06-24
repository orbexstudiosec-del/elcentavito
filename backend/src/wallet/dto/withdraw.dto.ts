import { IsNumber, IsPositive, IsString, Min } from 'class-validator';

export class WithdrawDto {
  @IsNumber()
  @IsPositive()
  @Min(1)
  amount: number;

  @IsString()
  bankAccount: string;
}
