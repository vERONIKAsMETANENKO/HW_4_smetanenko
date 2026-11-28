import { ApiProperty } from '@nestjs/swagger';
import { Hall } from '../hall.entity';

export class SeatRef {
  @ApiProperty({ example: 1 })
  row: number;

  @ApiProperty({ example: 1 })
  seat: number;
}

export class HallScheme {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Зал «Довженко»' })
  name: string;

  @ApiProperty({ example: 6 })
  rows: number;

  @ApiProperty({ example: 10 })
  seatsPerRow: number;

  @ApiProperty({ type: [SeatRef], description: 'Усі місця залу' })
  seats: SeatRef[];

  static of(hall: Hall, seats: SeatRef[]): HallScheme {
    return Object.assign(new HallScheme(), {
      id: hall.id,
      name: hall.name,
      rows: hall.rows,
      seatsPerRow: hall.seatsPerRow,
      seats,
    });
  }
}
