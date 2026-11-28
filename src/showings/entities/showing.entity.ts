import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Film } from '../../films/film.entity';
import { Hall } from '../../halls/hall.entity';
import { Booking } from './booking.entity';

@Entity('showings')
export class Showing {
  @ApiProperty({ format: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ format: 'uuid' })
  @Column('uuid', { name: 'film_id' })
  filmId: string;

  @ApiProperty({ format: 'uuid' })
  @Column('uuid', { name: 'hall_id' })
  hallId: string;

  @ApiProperty({ example: '2030-09-01T17:00:00.000Z' })
  @Column('timestamptz', { name: 'starts_at' })
  startsAt: Date;

  @ApiProperty({ example: 11000, description: 'Копійки' })
  @Column('int')
  price: number;

  @ManyToOne(() => Film, (film) => film.showings, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'film_id' })
  film?: Film;

  @ManyToOne(() => Hall, (hall) => hall.showings, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'hall_id' })
  hall?: Hall;

  @OneToMany(() => Booking, (booking) => booking.showing)
  bookings?: Booking[];
}
