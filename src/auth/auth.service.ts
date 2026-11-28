import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'node:crypto';
import { Repository } from 'typeorm';
import { Env } from '../config/environment';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto, RegisterDto } from './dto/auth-input.dto';
import { AccountView, ProfileView, TokensView } from './dto/auth-views.dto';
import { RefreshToken } from './entities/refresh-token.entity';
import { TokenClaims } from './session-user';

const sha256 = (value: string): string =>
  createHash('sha256').update(value).digest('base64url');

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService<Env, true>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokens: Repository<RefreshToken>,
  ) {}

  async register(input: RegisterDto): Promise<AccountView> {
    if (await this.users.emailInUse(input.email)) {
      throw new ConflictException('A user with this email already exists');
    }
    const hash = await bcrypt.hash(input.password, await bcrypt.genSalt(10));
    const user = await this.users.create(input.email, hash, 'user');
    return AccountView.of(user);
  }

  async login(input: LoginDto): Promise<TokensView> {
    const user = await this.users.withPasswordByEmail(input.email);
    const ok =
      !!user && (await bcrypt.compare(input.password, user.passwordHash));
    if (!ok) {
      throw new UnauthorizedException('Email or password is incorrect');
    }
    return this.issue(user);
  }

  async refresh(token: string): Promise<TokensView> {
    const result = await this.refreshTokens
      .createQueryBuilder()
      .delete()
      .where('token_hash = :hash', { hash: sha256(token) })
      .andWhere('expires_at > now()')
      .returning('user_id')
      .execute();

    const [row] = result.raw as { user_id: string }[];
    const user = row ? await this.users.byId(row.user_id) : null;
    if (!user) {
      throw new UnauthorizedException(
        'Refresh token is invalid, expired or was already used',
      );
    }
    return this.issue(user);
  }

  async logout(userId: string, token: string): Promise<void> {
    const result = await this.refreshTokens.delete({
      userId,
      tokenHash: sha256(token),
    });
    if (result.affected !== 1) {
      throw new NotFoundException('No such refresh token for this user');
    }
  }

  async profile(userId: string): Promise<ProfileView> {
    const user = await this.users.byId(userId);
    if (!user) {
      throw new UnauthorizedException('Token owner does not exist');
    }
    return ProfileView.of(user);
  }

  private async issue(user: User): Promise<TokensView> {
    const claims: TokenClaims = { sub: user.id, role: user.role };
    const refreshToken = randomBytes(40).toString('hex');
    const days = Number(this.config.get('REFRESH_TOKEN_EXPIRES_DAYS'));

    await this.refreshTokens.insert({
      userId: user.id,
      tokenHash: sha256(refreshToken),
      expiresAt: new Date(Date.now() + days * 86_400_000),
    });

    return { accessToken: this.jwt.sign(claims), refreshToken };
  }
}
