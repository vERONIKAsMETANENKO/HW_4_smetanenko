import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShowingsService } from '../showings/showings.service';
import { CreateFilmDto, UpdateFilmDto } from './dto/film-input.dto';
import { Film } from './film.entity';

@Injectable()
export class FilmsService {
  constructor(
    @InjectRepository(Film) private readonly repo: Repository<Film>,
    @Inject(forwardRef(() => ShowingsService))
    private readonly showings: ShowingsService,
  ) {}

  list(): Promise<Film[]> {
    return this.repo.find({ order: { releaseYear: 'DESC', title: 'ASC' } });
  }

  lookup(id: string): Promise<Film | null> {
    return this.repo.findOneBy({ id });
  }

  async require(id: string): Promise<Film> {
    const film = await this.lookup(id);
    if (!film) {
      throw new NotFoundException(`Film not found: ${id}`);
    }
    return film;
  }

  async add(input: CreateFilmDto): Promise<Film> {
    const { identifiers } = await this.repo.insert({
      title: input.title,
      durationMinutes: input.durationMinutes,
      releaseYear: input.releaseYear,
    });
    return this.require(identifiers[0].id as string);
  }

  async edit(id: string, input: UpdateFilmDto): Promise<Film> {
    await this.require(id);
    const patch: Partial<Film> = {};
    if (input.title !== undefined) patch.title = input.title;
    if (input.durationMinutes !== undefined) {
      patch.durationMinutes = input.durationMinutes;
    }
    if (input.releaseYear !== undefined) patch.releaseYear = input.releaseYear;
    if (Object.keys(patch).length) {
      await this.repo.update({ id }, patch);
    }
    return this.require(id);
  }

  async drop(id: string): Promise<void> {
    const film = await this.require(id);
    if ((await this.showings.countForFilm(film.id)) > 0) {
      throw new ConflictException(
        `Film ${id} has scheduled showings, remove them first`,
      );
    }
    await this.repo.remove(film);
  }
}
