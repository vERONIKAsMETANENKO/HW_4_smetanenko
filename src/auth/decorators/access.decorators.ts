import { SetMetadata, applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ApiErrors } from '../../shared/api-errors.decorator';
import { Role } from '../../users/user.entity';

export const ALLOWED_ROLES = Symbol('allowed-roles');

export const Authenticated = () =>
  applyDecorators(
    ApiBearerAuth(),
    ApiErrors({ 401: 'Немає access-токена або він недійсний' }),
  );

export const AllowRoles = (...roles: Role[]) =>
  applyDecorators(
    SetMetadata(ALLOWED_ROLES, roles),
    ApiBearerAuth(),
    ApiErrors({
      401: 'Немає access-токена або він недійсний',
      403: `Потрібна роль: ${roles.join(', ')}`,
    }),
  );

export const AdminOnly = () => AllowRoles('admin');
