import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminOnly, Authenticated } from '../auth/decorators/access.decorators';
import { Anonymous } from '../auth/decorators/anonymous.decorator';
import { RequestUser } from '../auth/decorators/request-user.decorator';
import type { SessionUser } from '../auth/session-user';
import { ApiErrors } from '../shared/api-errors.decorator';
import { BookingsService } from './bookings.service';
import { BookSeatsDto } from './dto/book-seats.dto';
import { BookingView, MyBookingView, SeatStatus } from './dto/booking-view.dto';

const uuid = new ParseUUIDPipe({ version: '4' });

@ApiTags('bookings')
@Controller()
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Get('bookings')
  @AdminOnly()
  @ApiResponse({ status: 200, type: [BookingView] })
  all(): Promise<BookingView[]> {
    return this.bookings.all();
  }

  @Get('bookings/my')
  @Authenticated()
  @ApiResponse({ status: 200, type: [MyBookingView] })
  mine(@RequestUser('userId') userId: string): Promise<MyBookingView[]> {
    return this.bookings.mine(userId);
  }

  @Delete('bookings/:id')
  @HttpCode(204)
  @Authenticated()
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Бронювання скасовано' })
  @ApiErrors({
    400: 'Некоректний UUID',
    403: 'Бронювання належить іншому користувачу',
    404: 'Бронювання не знайдено',
  })
  cancel(
    @Param('id', uuid) id: string,
    @RequestUser() user: SessionUser,
  ): Promise<void> {
    return this.bookings.cancel(id, user);
  }

  @Post('showings/:id/bookings')
  @Authenticated()
  @ApiParam({ name: 'id', format: 'uuid', description: 'UUID сеансу' })
  @ApiResponse({ status: 201, type: BookingView })
  @ApiErrors({
    400: 'Порожній список, повтор місця або місця немає в залі',
    404: 'Сеанс не знайдено',
    409: 'Місце вже заброньоване, транзакцію відкочено',
  })
  book(
    @Param('id', uuid) id: string,
    @RequestUser('userId') userId: string,
    @Body() body: BookSeatsDto,
  ): Promise<BookingView> {
    return this.bookings.book(id, userId, body);
  }

  @Get('showings/:id/bookings')
  @AdminOnly()
  @ApiParam({ name: 'id', format: 'uuid', description: 'UUID сеансу' })
  @ApiResponse({ status: 200, type: [BookingView] })
  @ApiErrors({ 400: 'Некоректний UUID', 404: 'Сеанс не знайдено' })
  ofShowing(@Param('id', uuid) id: string): Promise<BookingView[]> {
    return this.bookings.ofShowing(id);
  }

  @Get('showings/:id/seats')
  @Anonymous()
  @ApiParam({ name: 'id', format: 'uuid', description: 'UUID сеансу' })
  @ApiResponse({ status: 200, type: [SeatStatus] })
  @ApiErrors({ 400: 'Некоректний UUID', 404: 'Сеанс не знайдено' })
  seatPlan(@Param('id', uuid) id: string): Promise<SeatStatus[]> {
    return this.bookings.seatPlan(id);
  }
}
