import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminOnly } from '../auth/decorators/access.decorators';
import { Anonymous } from '../auth/decorators/anonymous.decorator';
import { ApiErrors } from '../shared/api-errors.decorator';
import { CreateFilmDto, UpdateFilmDto } from './dto/film-input.dto';
import { Film } from './film.entity';
import { FilmsService } from './films.service';

const uuid = new ParseUUIDPipe({ version: '4' });

@ApiTags('films')
@Controller('films')
export class FilmsController {
  constructor(private readonly films: FilmsService) {}

  @Post()
  @AdminOnly()
  @ApiResponse({ status: 201, type: Film, description: 'Створено фільм' })
  @ApiErrors({ 400: 'Поле відсутнє або має неправильний тип' })
  add(@Body() body: CreateFilmDto): Promise<Film> {
    return this.films.add(body);
  }

  @Get()
  @Anonymous()
  @ApiResponse({ status: 200, type: [Film] })
  list(): Promise<Film[]> {
    return this.films.list();
  }

  @Get(':id')
  @Anonymous()
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: Film })
  @ApiErrors({ 400: 'Некоректний UUID', 404: 'Фільм не знайдено' })
  one(@Param('id', uuid) id: string): Promise<Film> {
    return this.films.require(id);
  }

  @Patch(':id')
  @AdminOnly()
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 200, type: Film, description: 'Оновлений фільм' })
  @ApiErrors({
    400: 'Неправильний тип поля або некоректний UUID',
    404: 'Фільм не знайдено',
  })
  edit(
    @Param('id', uuid) id: string,
    @Body() body: UpdateFilmDto,
  ): Promise<Film> {
    return this.films.edit(id, body);
  }

  @Delete(':id')
  @AdminOnly()
  @HttpCode(204)
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Фільм видалено' })
  @ApiErrors({
    400: 'Некоректний UUID',
    404: 'Фільм не знайдено',
    409: 'Фільм стоїть у розкладі',
  })
  drop(@Param('id', uuid) id: string): Promise<void> {
    return this.films.drop(id);
  }
}
