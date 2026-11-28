import { ApiProperty } from '@nestjs/swagger';
import { SeatRef } from '../../halls/dto/hall-scheme.dto';
import { Booking } from '../entities/booking.entity';
import { ShowingCard } from './showing-card.dto';

export class BookingView {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  showingId: string;

  @ApiProperty({ type: [SeatRef] })
  seats: SeatRef[];

  @ApiProperty({ example: 22000, description: 'Ціна × кількість місць' })
  totalPrice: number;

  @ApiProperty({ example: '2030-08-20T10:00:00.000Z' })
  createdAt: Date;

  static of(booking: Booking): BookingView {
    const seats = [...(booking.seats ?? [])]
      .sort((a, b) => (a.row === b.row ? a.seat - b.seat : a.row - b.row))
      .map(({ row, seat }) => ({ row, seat }));
    return Object.assign(new BookingView(), {
      id: booking.id,
      showingId: booking.showingId,
      seats,
      totalPrice: booking.totalPrice,
      createdAt: booking.createdAt,
    });
  }
}

export class MyBookingView extends BookingView {
  @ApiProperty({ type: ShowingCard, description: 'Дані сеансу' })
  showing: ShowingCard;

  static withShowing(booking: Booking): MyBookingView {
    return Object.assign(new MyBookingView(), BookingView.of(booking), {
      showing: ShowingCard.of(booking.showing!),
    });
  }
}

export class SeatStatus extends SeatRef {
  @ApiProperty({ example: false })
  isBooked: boolean;
}
