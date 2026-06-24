import { IsEmail, IsString, Length, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @Length(3, 20)
  username: string;

  @IsString()
  @MinLength(6)
  password: string;
}
