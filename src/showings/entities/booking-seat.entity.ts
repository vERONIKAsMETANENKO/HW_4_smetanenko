import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Booking } from './booking.entity';
import { Showing } from './showing.entity';

@Entity('booking_seats')
@Index('booking_seats_place_uidx', ['showingId', 'row', 'seat'], {
  unique: true,
})
@Index('booking_seats_booking_id_idx', ['bookingId'])
export class BookingSeat {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid', { name: 'booking_id' })
  bookingId: string;

  @Column('uuid', { name: 'showing_id' })
  showingId: string;

  @Column('int')
  row: number;

  @Column('int')
  seat: number;

  @ManyToOne(() => Booking, (booking) => booking.seats, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'booking_id' })
  booking?: Booking;

  @ManyToOne(() => Showing, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'showing_id' })
  showing?: Showing;
}
