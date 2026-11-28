import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ANONYMOUS_ROUTE } from '../decorators/anonymous.decorator';
import { AuthedRequest, TokenClaims } from '../session-user';

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(ctx: ExecutionContext): boolean {
    const anonymous = this.reflector.getAllAndOverride<boolean>(
      ANONYMOUS_ROUTE,
      [ctx.getHandler(), ctx.getClass()],
    );
    if (anonymous) return true;

    const req = ctx.switchToHttp().getRequest<AuthedRequest>();
    const [scheme, token, ...rest] = (req.headers.authorization ?? '').split(
      ' ',
    );
    if (scheme !== 'Bearer' || !token || rest.length > 0) {
      throw new UnauthorizedException('Missing or malformed Bearer token');
    }

    let claims: TokenClaims;
    try {
      claims = this.jwt.verify<TokenClaims>(token);
    } catch {
      throw new UnauthorizedException('Access token is not valid');
    }
    req.sessionUser = { userId: claims.sub, role: claims.role };
    return true;
  }
}
