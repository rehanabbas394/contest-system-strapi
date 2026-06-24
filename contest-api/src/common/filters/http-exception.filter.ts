import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiErrorResponse } from '../interface/api-response.interface';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const statusCode =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    const { message, errors } = this.normalizeException(exceptionResponse);

    if (statusCode >= 500) {
      console.error(`${request.method} ${request.url} failed`, exception);
    }

    const payload: ApiErrorResponse = {
      success: false,
      statusCode,
      message,
      data: null,
      errors,
      timestamp: new Date().toISOString(),
      path: request.originalUrl ?? request.url,
    };

    response.status(statusCode).json(payload);
  }

  private normalizeException(response: string | object): {
    message: string;
    errors?: unknown;
  } {
    if (typeof response === 'string') {
      return { message: response };
    }

    const body = response as { message?: string | string[]; error?: string };
    if (Array.isArray(body.message)) {
      return { message: 'Validation failed', errors: body.message };
    }

    return {
      message: body.message ?? body.error ?? 'Request failed',
      errors: body.error && body.error !== body.message ? body.error : undefined,
    };
  }
}
