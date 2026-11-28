import { ApiProperty } from '@nestjs/swagger';
import { Showing } from '../entities/showing.entity';

export class ShowingCard {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Тіні забутих предків' })
  filmTitle: string;

  @ApiProperty({ example: 'Зал «Довженко»' })
  hallName: string;

  @ApiProperty({ example: '2030-09-01T17:00:00.000Z' })
  startsAt: Date;

  @ApiProperty({ example: 11000, description: 'Копійки' })
  price: number;

  static of(showing: Showing): ShowingCard {
    return Object.assign(new ShowingCard(), {
      id: showing.id,
      filmTitle: showing.film?.title ?? '',
      hallName: showing.hall?.name ?? '',
      startsAt: showing.startsAt,
      price: showing.price,
    });
  }
}

export class ShowingPage {
  @ApiProperty({ type: [ShowingCard] })
  items: ShowingCard[];

  @ApiProperty({ example: 12, description: 'Усього сеансів за фільтрами' })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;
}
