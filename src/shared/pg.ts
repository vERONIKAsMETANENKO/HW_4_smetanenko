import { QueryFailedError } from 'typeorm';

export const PgErrorCode = {
  UniqueViolation: '23505',
} as const;

export const hasPgCode = (error: unknown, code: string): boolean =>
  error instanceof QueryFailedError &&
  (error.driverError as { code?: string } | undefined)?.code === code;
