import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsInt,
  IsPositive,
  ValidateNested,
} from 'class-validator';
import { seatId } from '../../shared/seats';

export class SeatInputDto {
  @ApiProperty({ example: 3 })
  @IsInt()
  @IsPositive()
  row: number;

  @ApiProperty({ example: 6 })
  @IsInt()
  @IsPositive()
  seat: number;
}

export class BookSeatsDto {
  @ApiProperty({
    type: [SeatInputDto],
    example: [
      { row: 3, seat: 6 },
      { row: 3, seat: 7 },
    ],
  })
  @IsArray()
  @ArrayNotEmpty({ message: 'seats: потрібне хоча б одне місце' })
  @ArrayUnique((item: SeatInputDto) => seatId(item ?? { row: 0, seat: 0 }), {
    message: 'seats: місця не повинні повторюватися',
  })
  @ValidateNested({ each: true })
  @Type(() => SeatInputDto)
  seats: SeatInputDto[];
}
