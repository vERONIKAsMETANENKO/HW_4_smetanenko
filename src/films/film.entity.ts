import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Showing } from '../showings/entities/showing.entity';

@Entity('films')
export class Film {
  @ApiProperty({ format: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Тіні забутих предків' })
  @Column('varchar')
  title: string;

  @ApiProperty({ example: 97, description: 'Хвилин' })
  @Column('int', { name: 'duration_minutes' })
  durationMinutes: number;

  @ApiProperty({ example: 1965 })
  @Column('int', { name: 'release_year' })
  releaseYear: number;

  @OneToMany(() => Showing, (showing) => showing.film)
  showings?: Showing[];
}
