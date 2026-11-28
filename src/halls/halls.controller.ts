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
import { AdminOnly } from '../auth/decorators/access.decorators';
import { Anonymous } from '../auth/decorators/anonymous.decorator';
import { ApiErrors } from '../shared/api-errors.decorator';
import { CreateHallDto } from './dto/create-hall.dto';
import { HallScheme } from './dto/hall-scheme.dto';
import { Hall } from './hall.entity';
import { HallsService } from './halls.service';

const uuid = new ParseUUIDPipe({ version: '4' });

@ApiTags('halls')
@Controller('halls')
export class HallsController {
  constructor(private readonly halls: HallsService) {}

  @Post()
  @AdminOnly()
  @ApiResponse({ status: 201, type: Hall, description: 'Створено зал' })
  @ApiErrors({
    400: 'Поле відсутнє, неправильного типу або не ціле додатне',
    409: 'Зал з такою назвою вже існує',
  })
  add(@Body() body: CreateHallDto): Promise<Hall> {
    return this.halls.add(body);
  }

  @Get()
  @Anonymous()
  @ApiResponse({ status: 200, type: [Hall] })
  list(): Promise<Hall[]> {
    return this.halls.list();
  }

  @Get(':id')
  @Anonymous()
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: HallScheme })
  @ApiErrors({ 400: 'Некоректний UUID', 404: 'Зал не знайдено' })
  one(@Param('id', uuid) id: string): Promise<HallScheme> {
    return this.halls.scheme(id);
  }

  @Delete(':id')
  @AdminOnly()
  @HttpCode(204)
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Зал видалено' })
  @ApiErrors({
    400: 'Некоректний UUID',
    404: 'Зал не знайдено',
    409: 'У залі є сеанси',
  })
  drop(@Param('id', uuid) id: string): Promise<void> {
    return this.halls.drop(id);
  }
}
