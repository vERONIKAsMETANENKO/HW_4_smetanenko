import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { SessionUser } from '../auth/session-user';
import { PgErrorCode, hasPgCode } from '../shared/pg';
import { fitsHall, formatSeats, hallSeats, seatId } from '../shared/seats';
import { BookSeatsDto } from './dto/book-seats.dto';
import { BookingView, MyBookingView, SeatStatus } from './dto/booking-view.dto';
import { BookingSeat } from './entities/booking-seat.entity';
import { Booking } from './entities/booking.entity';
import { ShowingsService } from './showings.service';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking) private readonly bookings: Repository<Booking>,
    @InjectRepository(BookingSeat)
    private readonly seats: Repository<BookingSeat>,
    @InjectDataSource() private readonly db: DataSource,
    private readonly showings: ShowingsService,
  ) {}

  async book(
    showingId: string,
    userId: string,
    input: BookSeatsDto,
  ): Promise<BookingView> {
    const showing = await this.showings.require(showingId);
    const hall = showing.hall!;
    const wanted = input.seats.map(({ row, seat }) => ({ row, seat }));

    const outside = wanted.filter((s) => !fitsHall(hall, s));
    if (outside.length) {
      throw new BadRequestException(
        `Seats ${formatSeats(outside)} do not exist in hall ${hall.rows}x${hall.seatsPerRow}`,
      );
    }

    const runner = this.db.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();
    try {
      const booking = runner.manager.create(Booking, {
        showingId: showing.id,
        userId,
        totalPrice: wanted.length * showing.price,
      });
      await runner.manager.save(booking);

      booking.seats = await runner.manager.save(
        wanted.map((s) =>
          runner.manager.create(BookingSeat, {
            bookingId: booking.id,
            showingId: showing.id,
            row: s.row,
            seat: s.seat,
          }),
        ),
      );

      await runner.commitTransaction();
      return BookingView.of(booking);
    } catch (error) {
      await runner.rollbackTransaction();
      if (hasPgCode(error, PgErrorCode.UniqueViolation)) {
        throw new ConflictException(
          `Seats ${formatSeats(wanted)} are not available for this showing`,
        );
      }
      throw error;
    } finally {
      await runner.release();
    }
  }

  async all(): Promise<BookingView[]> {
    const list = await this.bookings.find({
      relations: ['seats'],
      order: { createdAt: 'ASC' },
    });
    return list.map((booking) => BookingView.of(booking));
  }

  async mine(userId: string): Promise<MyBookingView[]> {
    const list = await this.bookings.find({
      where: { userId },
      relations: ['seats', 'showing', 'showing.film', 'showing.hall'],
      order: { createdAt: 'DESC' },
    });
    return list.map((booking) => MyBookingView.withShowing(booking));
  }

  async ofShowing(showingId: string): Promise<BookingView[]> {
    const { id } = await this.showings.require(showingId);
    const list = await this.bookings.find({
      where: { showingId: id },
      relations: ['seats'],
      order: { createdAt: 'ASC' },
    });
    return list.map((booking) => BookingView.of(booking));
  }

  async seatPlan(showingId: string): Promise<SeatStatus[]> {
    const showing = await this.showings.require(showingId);
    const taken = await this.seats
      .createQueryBuilder('bs')
      .select(['bs.row', 'bs.seat'])
      .where('bs.showing_id = :id', { id: showing.id })
      .getMany();
    const busy = new Set(taken.map(seatId));
    return hallSeats(showing.hall!).map((s) => ({
      ...s,
      isBooked: busy.has(seatId(s)),
    }));
  }

  async cancel(id: string, actor: SessionUser): Promise<void> {
    const booking = await this.bookings.findOneBy({ id });
    if (!booking) {
      throw new NotFoundException(`Booking not found: ${id}`);
    }
    if (actor.role !== 'admin' && booking.userId !== actor.userId) {
      throw new ForbiddenException('You can cancel only your own bookings');
    }
    await this.bookings.remove(booking);
  }
}
