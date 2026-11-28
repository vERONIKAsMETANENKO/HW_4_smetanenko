import path from 'node:path';
import { DataSourceOptions } from 'typeorm';
import { RefreshToken } from '../auth/entities/refresh-token.entity';
import { Env } from '../config/environment';
import { Film } from '../films/film.entity';
import { Hall } from '../halls/hall.entity';
import { BookingSeat } from '../showings/entities/booking-seat.entity';
import { Booking } from '../showings/entities/booking.entity';
import { Showing } from '../showings/entities/showing.entity';
import { User } from '../users/user.entity';

type DbEnv = Pick<
  Env,
  'DB_HOST' | 'DB_PORT' | 'DB_USER' | 'DB_PASSWORD' | 'DB_NAME'
>;

export const typeOrmOptions = (env: DbEnv): DataSourceOptions => ({
  type: 'postgres',
  host: env.DB_HOST,
  port: Number(env.DB_PORT),
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  uuidExtension: 'pgcrypto',
  entities: [Film, Hall, Showing, Booking, BookingSeat, User, RefreshToken],
  migrations: [path.join(__dirname, 'migrations', '*.{ts,js}')],
  synchronize: false,
  logging: ['error'],
});
