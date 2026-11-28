import { ApiProperty } from '@nestjs/swagger';
import { ROLES } from '../../users/user.entity';
import type { Role, User } from '../../users/user.entity';

export class ProfileView {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'glyadach@kino.ua' })
  email: string;

  @ApiProperty({ enum: ROLES, example: 'user' })
  role: Role;

  static of(user: User): ProfileView {
    return Object.assign(new ProfileView(), {
      id: user.id,
      email: user.email,
      role: user.role,
    });
  }
}

export class AccountView extends ProfileView {
  @ApiProperty({ example: '2030-08-20T10:00:00.000Z' })
  createdAt: Date;

  static of(user: User): AccountView {
    return Object.assign(new AccountView(), {
      ...ProfileView.of(user),
      createdAt: user.createdAt,
    });
  }
}

export class TokensView {
  @ApiProperty({ description: 'JWT, передається в Authorization: Bearer' })
  accessToken: string;

  @ApiProperty({ description: 'Випадковий рядок для /auth/refresh' })
  refreshToken: string;
}
