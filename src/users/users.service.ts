import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role, User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
  ) {}

  byId(id: string): Promise<User | null> {
    return this.repo.findOneBy({ id });
  }

  withPasswordByEmail(email: string): Promise<User | null> {
    return this.repo
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('lower(u.email) = lower(:email)', { email })
      .getOne();
  }

  emailInUse(email: string): Promise<boolean> {
    return this.repo
      .createQueryBuilder('u')
      .where('lower(u.email) = lower(:email)', { email })
      .getExists();
  }

  async create(email: string, passwordHash: string, role: Role): Promise<User> {
    const { identifiers } = await this.repo.insert({
      email: email.trim().toLowerCase(),
      passwordHash,
      role,
    });
    return this.repo.findOneByOrFail({ id: identifiers[0].id as string });
  }
}
