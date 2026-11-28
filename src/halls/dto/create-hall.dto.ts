import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive, IsString, Length } from 'class-validator';

export class CreateHallDto {
  @ApiProperty({ example: 'Зал «Довженко»', description: 'Унікальна назва' })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({ example: 6, description: 'Ціле додатне число' })
  @IsInt()
  @IsPositive()
  rows: number;

  @ApiProperty({ example: 10, description: 'Ціле додатне число' })
  @IsInt()
  @IsPositive()
  seatsPerRow: number;
}
