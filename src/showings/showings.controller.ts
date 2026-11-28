import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminOnly } from '../auth/decorators/access.decorators';
import { Anonymous } from '../auth/decorators/anonymous.decorator';
import { ApiErrors } from '../shared/api-errors.decorator';
import { CreateShowingDto } from './dto/create-showing.dto';
import { ScheduleQueryDto } from './dto/schedule-query.dto';
import { ShowingCard, ShowingPage } from './dto/showing-card.dto';
import { Showing } from './entities/showing.entity';
import { ShowingsService } from './showings.service';

@ApiTags('showings')
@Controller('showings')
export class ShowingsController {
  constructor(private readonly showings: ShowingsService) {}

  @Post()
  @AdminOnly()
  @ApiResponse({ status: 201, type: Showing, description: 'Сеанс у розкладі' })
  @ApiErrors({
    400: 'Немає фільму або залу, startsAt некоректна чи в минулому, price не ціле додатне',
  })
  schedule(@Body() body: CreateShowingDto): Promise<Showing> {
    return this.showings.schedule(body);
  }

  @Get()
  @Anonymous()
  @ApiResponse({
    status: 200,
    type: ShowingPage,
    description: 'Сторінка розкладу, сортування за часом початку і id',
  })
  @ApiErrors({
    400: 'page/limit поза межами, date не YYYY-MM-DD, sort не asc/desc, filmId не UUID',
  })
  timetable(@Query() query: ScheduleQueryDto): Promise<ShowingPage> {
    return this.showings.timetable(query);
  }

  @Get(':id')
  @Anonymous()
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: ShowingCard })
  @ApiErrors({ 400: 'Некоректний UUID', 404: 'Сеанс не знайдено' })
  details(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ): Promise<ShowingCard> {
    return this.showings.details(id);
  }
}
