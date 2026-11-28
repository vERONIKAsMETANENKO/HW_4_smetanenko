import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ErrorBody } from './error-body.dto';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly log = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    if (!(exception instanceof HttpException)) {
      this.log.error(exception);
    }
    const http =
      exception instanceof HttpException
        ? exception
        : new InternalServerErrorException();

    const payload = http.getResponse();
    const { message, error } =
      typeof payload === 'object'
        ? (payload as Partial<Pick<ErrorBody, 'message' | 'error'>>)
        : { message: payload, error: undefined };

    const body: ErrorBody = {
      statusCode: http.getStatus(),
      message: message ?? http.message,
      error: error ?? http.name,
      path: req.originalUrl,
      timestamp: new Date().toISOString(),
    };
    res.status(body.statusCode).json(body);
  }
}
