import { BadRequestException, INestApplication } from '@nestjs/common';
import { json, urlencoded, type NextFunction, type Request, type Response } from 'express';

export const INVALID_BODY_MESSAGE = 'Corpo da requisição inválido.';

// Sem isso o Nest repassa ao cliente a mensagem do SyntaxError, em inglês.
export function bodyParseErrorHandler(err: unknown, _req: Request, _res: Response, next: NextFunction): void {
  const type = (err as { type?: string } | null)?.type;
  next(type === 'entity.parse.failed' ? new BadRequestException(INVALID_BODY_MESSAGE) : err);
}

export function registerBodyParsers(app: INestApplication): void {
  app.use(json(), urlencoded({ extended: true }), bodyParseErrorHandler);
}
