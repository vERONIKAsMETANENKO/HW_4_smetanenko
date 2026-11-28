import { ExecutionContext, createParamDecorator } from '@nestjs/common';
import { AuthedRequest, SessionUser } from '../session-user';

export const RequestUser = createParamDecorator(
  (field: keyof SessionUser | undefined, ctx: ExecutionContext) => {
    const { sessionUser } = ctx.switchToHttp().getRequest<AuthedRequest>();
    return field ? sessionUser?.[field] : sessionUser;
  },
);
