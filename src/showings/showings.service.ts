import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';
import { CreateShowingDto } from './dto/create-showing.dto';
import { ScheduleQueryDto } from './dto/schedule-query.dto';
import { ShowingCard, ShowingPage } from './dto/showing-card.dto';
import { Showing } from './entities/showing.entity';

@Injectable()
export class ShowingsService {
  constructor(
    @InjectRepository(Showing) private readonly repo: Repository<Showing>,
    @Inject(forwardRef(() => FilmsService))
    private readonly films: FilmsService,
    @Inject(forwardRef(() => HallsService))
    private readonly halls: HallsService,
  ) {}

  async schedule(input: CreateShowingDto): Promise<Showing> {
    const film = await this.films.lookup(input.filmId);
    if (!film) {
      throw new BadRequestException(`Film not found: ${input.filmId}`);
    }
    const hall = await this.halls.lookup(input.hallId);
    if (!hall) {
      throw new BadRequestException(`Hall not found: ${input.hallId}`);
    }
    const startsAt = new Date(input.startsAt);
    if (startsAt < new Date()) {
      throw new BadRequestException('startsAt is in the past');
    }

    const { identifiers } = await this.repo.insert({
      filmId: film.id,
      hallId: hall.id,
      startsAt,
      price: input.price,
    });
    return this.repo.findOneByOrFail({ id: identifiers[0].id as string });
  }

  async timetable(query: ScheduleQueryDto): Promise<ShowingPage> {
    const { filmId, date, page, limit, sort } = query;

    const base = this.repo
      .createQueryBuilder('showing')
      .leftJoinAndSelect('showing.film', 'film')
      .leftJoinAndSelect('showing.hall', 'hall');

    if (filmId) {
      base.andWhere('showing.film_id = :filmId', { filmId });
    }
    if (date) {
      const [y, m, d] = date.split('-').map(Number);
      base.andWhere('showing.starts_at >= :dayStart', {
        dayStart: new Date(Date.UTC(y, m - 1, d)),
      });
      base.andWhere('showing.starts_at < :dayEnd', {
        dayEnd: new Date(Date.UTC(y, m - 1, d + 1)),
      });
    }

    const total = await base.clone().getCount();
    const rows = await base
      .orderBy('showing.startsAt', sort === 'desc' ? 'DESC' : 'ASC')
      .addOrderBy('showing.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    return {
      items: rows.map((row) => ShowingCard.of(row)),
      total,
      page,
      limit,
    };
  }

  async require(id: string): Promise<Showing> {
    const showing = await this.repo.findOne({
      where: { id },
      relations: ['hall'],
    });
    if (!showing) {
      throw new NotFoundException(`Showing not found: ${id}`);
    }
    return showing;
  }

  async details(id: string): Promise<ShowingCard> {
    const showing = await this.repo.findOne({
      where: { id },
      relations: ['film', 'hall'],
    });
    if (!showing) {
      throw new NotFoundException(`Showing not found: ${id}`);
    }
    return ShowingCard.of(showing);
  }

  countForFilm(filmId: string): Promise<number> {
    return this.repo.countBy({ filmId });
  }

  countForHall(hallId: string): Promise<number> {
    return this.repo.countBy({ hallId });
  }
}
