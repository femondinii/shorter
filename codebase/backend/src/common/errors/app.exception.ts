import { HttpException } from '@nestjs/common';
import { ErrorCode, FieldErrors } from './error-codes';

export class AppException extends HttpException {
  constructor(
    status: number,
    readonly code: ErrorCode,
    message: string,
    readonly fieldErrors?: FieldErrors,
  ) {
    super(message, status);
  }
}
