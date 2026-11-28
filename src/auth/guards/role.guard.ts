import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../../users/user.entity';
import { ALLOWED_ROLES } from '../decorators/access.decorators';
import { AuthedRequest } from '../session-user';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const allowed = this.reflector.getAllAndOverride<Role[]>(ALLOWED_ROLES, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!allowed) return true;

    const role = ctx.switchToHttp().getRequest<AuthedRequest>()
      .sessionUser?.role;
    if (role && allowed.includes(role)) return true;

    throw new ForbiddenException(
      `Access denied: role ${role ?? 'anonymous'} is not allowed`,
    );
  }
}
