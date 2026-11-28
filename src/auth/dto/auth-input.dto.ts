import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Length, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'glyadach@kino.ua' })
  @IsEmail({}, { message: 'email: некоректна адреса пошти' })
  email: string;

  @ApiProperty({ example: 'kino-pass-2030', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'password: щонайменше 8 символів' })
  password: string;
}

export class LoginDto {
  @ApiProperty({ example: 'glyadach@kino.ua' })
  @IsString()
  @Length(1, 320)
  email: string;

  @ApiProperty({ example: 'kino-pass-2030' })
  @IsString()
  @Length(1, 200)
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty({ description: 'Refresh-токен з login або refresh' })
  @IsString()
  @Length(1, 500)
  refreshToken: string;
}
