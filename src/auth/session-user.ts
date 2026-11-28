import { Request } from 'express';
import { Role } from '../users/user.entity';

export type SessionUser = { userId: string; role: Role };

export type TokenClaims = { sub: string; role: Role };

export type AuthedRequest = Request & { sessionUser?: SessionUser };
