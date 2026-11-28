import { SetMetadata } from '@nestjs/common';

export const ANONYMOUS_ROUTE = Symbol('anonymous-route');

export const Anonymous = () => SetMetadata(ANONYMOUS_ROUTE, true);
