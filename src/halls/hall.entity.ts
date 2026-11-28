import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Showing } from '../showings/entities/showing.entity';

@Entity('halls')
export class Hall {
  @ApiProperty({ format: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Зал «Довженко»' })
  @Column('varchar', { unique: true })
  name: string;

  @ApiProperty({ example: 6 })
  @Column('int')
  rows: number;

  @ApiProperty({ example: 10 })
  @Column('int', { name: 'seats_per_row' })
  seatsPerRow: number;

  @OneToMany(() => Showing, (showing) => showing.hall)
  showings?: Showing[];
}
