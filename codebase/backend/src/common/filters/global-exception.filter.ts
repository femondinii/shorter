import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import { AppException } from '../errors/app.exception';
import { ErrorCode, ErrorResponseBody } from '../errors/error-codes';

const CODE_BY_STATUS: Partial<Record<number, ErrorCode>> = {
  400: ErrorCode.VALIDATION_ERROR,
  401: ErrorCode.UNAUTHORIZED,
  403: ErrorCode.FORBIDDEN,
  404: ErrorCode.NOT_FOUND,
  409: ErrorCode.CONFLICT,
  503: ErrorCode.SERVICE_UNAVAILABLE,
};

export function generateErrorId(): string {
  return `req_${randomBytes(5).toString('hex')}`;
}

// Erros do body-parser (http-errors) não são HttpException; só eles mantêm o status 4xx.
interface ExposedHttpError {
  status: number;
  expose: true;
  message: string;
}

function isExposedHttpError(error: unknown): error is ExposedHttpError {
  const candidate = error as Partial<ExposedHttpError> | null;
  return (
    candidate?.expose === true &&
    typeof candidate.status === 'number' &&
    candidate.status >= 400 &&
    candidate.status < 500
  );
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('GlobalExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const body = this.buildBody(exception, request);
    if (response.headersSent) {
      response.end();
      return;
    }
    response.status(body.status).json(body);
  }

  buildBody(exception: unknown, request?: Pick<Request, 'method' | 'originalUrl'>): ErrorResponseBody {
    if (exception instanceof AppException) {
      const body: ErrorResponseBody = {
        status: exception.getStatus(),
        code: exception.code,
        message: exception.message,
      };
      if (exception.fieldErrors && Object.keys(exception.fieldErrors).length > 0) {
        body.fieldErrors = exception.fieldErrors;
      }
      return body;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const code = CODE_BY_STATUS[status] ?? (status < 500 ? ErrorCode.BAD_REQUEST : undefined);
      if (code) return { status, code, message: exception.message };
    } else if (isExposedHttpError(exception)) {
      const status = exception.status;
      return { status, code: CODE_BY_STATUS[status] ?? ErrorCode.BAD_REQUEST, message: exception.message };
    }

    return this.internalError(exception, request);
  }

  private internalError(
    exception: unknown,
    request: Pick<Request, 'method' | 'originalUrl'> | undefined,
  ): ErrorResponseBody {
    const errorId = generateErrorId();
    const where = request ? `${request.method} ${request.originalUrl}` : 'unknown route';
    const stack = exception instanceof Error ? exception.stack : String(exception);
    this.logger.error(`[${errorId}] Unhandled error on ${where}`, stack);
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      code: ErrorCode.INTERNAL_ERROR,
      message: 'Internal server error',
      errorId,
    };
  }
}
