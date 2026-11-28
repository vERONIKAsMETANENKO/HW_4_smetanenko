import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsUUID,
  Matches,
  Max,
  Min,
} from 'class-validator';

const toNumber = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' && value.trim() !== '' ? Number(value) : value;

export class ScheduleQueryDto {
  @ApiPropertyOptional({ format: 'uuid', description: 'Лише сеанси фільму' })
  @IsOptional()
  @IsUUID('4')
  filmId?: string;

  @ApiPropertyOptional({
    example: '2030-09-01',
    description: 'Доба початку сеансу (UTC), YYYY-MM-DD',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date: очікується YYYY-MM-DD' })
  @IsDateString({ strict: true }, { message: 'date: такої дати не існує' })
  date?: string;

  @ApiPropertyOptional({ default: 1, minimum: 1, description: 'Сторінка' })
  @IsOptional()
  @Transform(toNumber)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({
    default: 20,
    minimum: 1,
    maximum: 100,
    description: 'Записів на сторінці',
  })
  @IsOptional()
  @Transform(toNumber)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @ApiPropertyOptional({
    enum: ['asc', 'desc'],
    default: 'asc',
    description: 'Порядок за часом початку, при рівності — за id',
  })
  @IsOptional()
  @IsIn(['asc', 'desc'])
  sort: 'asc' | 'desc' = 'asc';
}
