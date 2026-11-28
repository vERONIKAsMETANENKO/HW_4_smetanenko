import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601, IsInt, IsPositive, IsUUID } from 'class-validator';

export class CreateShowingDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID('4')
  filmId: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID('4')
  hallId: string;

  @ApiProperty({
    example: '2030-09-01T17:00:00Z',
    description: 'ISO 8601, момент у майбутньому',
  })
  @IsISO8601({ strict: true, strictSeparator: true })
  startsAt: string;

  @ApiProperty({ example: 11000, description: 'Копійки, ціле додатне' })
  @IsInt()
  @IsPositive()
  price: number;
}
