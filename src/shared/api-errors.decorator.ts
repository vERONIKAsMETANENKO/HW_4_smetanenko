import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { ErrorBody } from './error-body.dto';

type ErrorStatus = 400 | 401 | 403 | 404 | 409;

export function ApiErrors(
  errors: Partial<Record<ErrorStatus, string>>,
): MethodDecorator & ClassDecorator {
  const decorators = Object.entries(errors).map(([status, description]) =>
    ApiResponse({ status: Number(status), description, type: ErrorBody }),
  );
  return applyDecorators(...decorators);
}
