import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { PgErrorCode, hasPgCode } from '../shared/pg';
import { hallSeats } from '../shared/seats';
import { ShowingsService } from '../showings/showings.service';
import { CreateHallDto } from './dto/create-hall.dto';
import { HallScheme } from './dto/hall-scheme.dto';
import { Hall } from './hall.entity';

const escapeLike = (value: string): string => value.replace(/[\\%_]/g, '\\$&');

@Injectable()
export class HallsService {
  constructor(
    @InjectRepository(Hall) private readonly repo: Repository<Hall>,
    @Inject(forwardRef(() => ShowingsService))
    private readonly showings: ShowingsService,
  ) {}

  list(): Promise<Hall[]> {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  lookup(id: string): Promise<Hall | null> {
    return this.repo.findOneBy({ id });
  }

  async require(id: string): Promise<Hall> {
    const hall = await this.lookup(id);
    if (!hall) {
      throw new NotFoundException(`Hall not found: ${id}`);
    }
    return hall;
  }

  async scheme(id: string): Promise<HallScheme> {
    const hall = await this.require(id);
    return HallScheme.of(hall, hallSeats(hall));
  }

  async add(input: CreateHallDto): Promise<Hall> {
    const name = input.name.trim();
    const duplicate = await this.repo.existsBy({
      name: ILike(escapeLike(name)),
    });
    if (duplicate) {
      throw this.nameTaken(name);
    }
    try {
      return await this.repo.save(
        this.repo.create({
          name,
          rows: input.rows,
          seatsPerRow: input.seatsPerRow,
        }),
      );
    } catch (error) {
      if (hasPgCode(error, PgErrorCode.UniqueViolation)) {
        throw this.nameTaken(name);
      }
      throw error;
    }
  }

  async drop(id: string): Promise<void> {
    const hall = await this.require(id);
    if ((await this.showings.countForHall(hall.id)) > 0) {
      throw new ConflictException(
        `Hall ${id} has scheduled showings, remove them first`,
      );
    }
    await this.repo.remove(hall);
  }

  private nameTaken(name: string): ConflictException {
    return new ConflictException(`Hall name "${name}" is already in use`);
  }
}
