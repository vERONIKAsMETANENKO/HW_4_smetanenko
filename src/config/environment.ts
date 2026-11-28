import { plainToClass } from 'class-transformer';
import {
  IsEmail,
  IsNotEmpty,
  IsNumberString,
  IsPort,
  IsString,
  Matches,
  MinLength,
  validateSync,
} from 'class-validator';

export class Env {
  @IsPort()
  PORT: string = '3000';

  @IsString()
  @IsNotEmpty()
  DB_HOST: string;

  @IsPort()
  DB_PORT: string;

  @IsString()
  @IsNotEmpty()
  DB_USER: string;

  @IsString()
  @IsNotEmpty()
  DB_PASSWORD: string;

  @IsString()
  @IsNotEmpty()
  DB_NAME: string;

  @IsString()
  @MinLength(12)
  ACCESS_TOKEN_SECRET: string;

  @Matches(/^[1-9]\d*m$/, {
    message: 'ACCESS_TOKEN_EXPIRES_IN має бути у хвилинах, напр. 10m',
  })
  ACCESS_TOKEN_EXPIRES_IN: string = '10m';

  @IsNumberString({ no_symbols: true })
  REFRESH_TOKEN_EXPIRES_DAYS: string = '30';

  @IsEmail()
  ADMIN_EMAIL: string;

  @IsString()
  @MinLength(8)
  ADMIN_PASSWORD: string;
}

export function validateEnvironment(source: Record<string, unknown>): Env {
  const env = plainToClass(Env, source);
  const errors = validateSync(env);
  if (errors.length) {
    const lines = errors.flatMap((error) =>
      Object.values(error.constraints ?? {}),
    );
    throw new Error(`Invalid configuration:\n - ${lines.join('\n - ')}`);
  }
  return env;
}
