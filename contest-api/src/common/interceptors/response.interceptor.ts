import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, map } from 'rxjs';
import { ApiResponse } from '../interface/api-response.interface';

type ControllerResponse<T> = {
  data?: T;
  message?: string;
};

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    return next.handle().pipe(
      map((body) => {
        const normalized = this.normalizeBody(body);

        return {
          success: true,
          statusCode: response.statusCode,
          message: normalized.message ?? 'Request completed successfully',
          data: normalized.data ?? null,
          timestamp: new Date().toISOString(),
          path: request.originalUrl ?? request.url,
        };
      }),
    );
  }

  private normalizeBody(body: T): ControllerResponse<T> {
    if (
      body &&
      typeof body === 'object' &&
      ('data' in body || 'message' in body)
    ) {
      const response = body as ControllerResponse<T>;
      return {
        data: response.data ?? body,
        message: response.message,
      };
    }

    return { data: body };
  }
}
