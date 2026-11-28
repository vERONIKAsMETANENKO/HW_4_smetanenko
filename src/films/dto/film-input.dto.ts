import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsInt, IsPositive, IsString, Length, Max, Min } from 'class-validator';

export class CreateFilmDto {
  @ApiProperty({ example: 'Тіні забутих предків', maxLength: 200 })
  @IsString()
  @Length(1, 200)
  title: string;

  @ApiProperty({ example: 97, description: 'Тривалість, хвилин' })
  @IsInt()
  @IsPositive()
  durationMinutes: number;

  @ApiProperty({ example: 1965, minimum: 1888, maximum: 2100 })
  @IsInt()
  @Min(1888)
  @Max(2100)
  releaseYear: number;
}

export class UpdateFilmDto extends PartialType(CreateFilmDto) {}
