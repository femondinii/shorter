import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { STATUS_CODES } from 'node:http';
import type { Request, Response } from 'express';

export interface ErrorResponseBody {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  errorId?: string;
  fieldErrors?: Record<string, string>;
}

const DEFAULT_MESSAGES: Record<number, string> = {
  400: 'Dados inválidos.',
  401: 'Não autenticado.',
  403: 'Acesso negado.',
  404: 'Recurso não encontrado.',
  405: 'Método não permitido.',
  409: 'Conflito com o estado atual do recurso.',
  413: 'Requisição grande demais.',
  415: 'Tipo de conteúdo não suportado.',
  500: 'Erro interno do servidor.',
  503: 'Serviço indisponível.',
};

export function generateErrorId(): string {
  return `req_${randomBytes(5).toString('hex')}`;
}

function defaultMessage(status: number): string {
  return DEFAULT_MESSAGES[status] ?? (status >= 500 ? DEFAULT_MESSAGES[500] : 'Requisição inválida.');
}

function reasonPhrase(status: number): string {
  return STATUS_CODES[status] ?? 'Error';
}

// Erros de middleware que não são HttpException, ex.: corpo grande demais no body-parser.
interface HttpLikeError {
  status?: number;
  statusCode?: number;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('GlobalExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    const body = this.buildBody(exception, request);
    response.status(body.status).json(body);
  }

  buildBody(exception: unknown, request?: Pick<Request, 'method' | 'originalUrl' | 'url'>): ErrorResponseBody {
    const timestamp = new Date().toISOString();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      if (status >= 500 && status !== HttpStatus.SERVICE_UNAVAILABLE) {
        return this.internalError(exception, request, timestamp, status);
      }
      const { message, fieldErrors } = this.extract(exception, status);
      const body: ErrorResponseBody = { timestamp, status, error: reasonPhrase(status), message };
      if (fieldErrors && Object.keys(fieldErrors).length > 0) body.fieldErrors = fieldErrors;
      return body;
    }

    const httpLike = exception as HttpLikeError | undefined;
    const middlewareStatus = httpLike?.status ?? httpLike?.statusCode;
    if (typeof middlewareStatus === 'number' && middlewareStatus >= 400 && middlewareStatus < 500) {
      return {
        timestamp,
        status: middlewareStatus,
        error: reasonPhrase(middlewareStatus),
        message: defaultMessage(middlewareStatus),
      };
    }

    return this.internalError(exception, request, timestamp, HttpStatus.INTERNAL_SERVER_ERROR);
  }

  private internalError(
    exception: unknown,
    request: Pick<Request, 'method' | 'originalUrl' | 'url'> | undefined,
    timestamp: string,
    status: number,
  ): ErrorResponseBody {
    const errorId = generateErrorId();
    const where = request ? `${request.method} ${request.originalUrl ?? request.url}` : 'desconhecido';
    const stack = exception instanceof Error ? exception.stack : String(exception);
    this.logger.error(`[${errorId}] Erro não tratado em ${where}`, stack);
    return { timestamp, status, error: reasonPhrase(status), message: defaultMessage(status), errorId };
  }

  private extract(exception: HttpException, status: number): { message: string; fieldErrors?: Record<string, string> } {
    const raw = exception.getResponse();
    let message: string | undefined;
    let fieldErrors: Record<string, string> | undefined;

    if (typeof raw === 'string') {
      message = raw;
    } else if (raw && typeof raw === 'object') {
      const obj = raw as { message?: unknown; fieldErrors?: unknown };
      if (typeof obj.message === 'string') message = obj.message;
      if (obj.fieldErrors && typeof obj.fieldErrors === 'object') {
        fieldErrors = obj.fieldErrors as Record<string, string>;
      }
    }

    // Mensagens padrão do Nest em inglês ("Not Found", "Cannot GET /x") viram PT-BR.
    if (!message || message === reasonPhrase(status) || /^Cannot [A-Z]+ /.test(message)) {
      message = defaultMessage(status);
    }
    return { message, fieldErrors };
  }
}
