import { HttpStatus, ValidationError, ValidationPipe } from '@nestjs/common';
import { AppException } from '../errors/app.exception';
import { ErrorCode, FieldErrorCode, FieldErrors } from '../errors/error-codes';

// Um validador marca um código específico com `context: { code: FieldErrorCode.RESERVED }`;
// sem contexto, o campo recebe INVALID.
function fieldCode(error: ValidationError): FieldErrorCode {
  for (const name of Object.keys(error.constraints ?? {})) {
    const code = (error.contexts?.[name] as { code?: FieldErrorCode } | undefined)?.code;
    if (code) return code;
  }
  return FieldErrorCode.INVALID;
}

export function toFieldErrors(errors: ValidationError[], parent = ''): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const error of errors) {
    const path = parent ? `${parent}.${error.property}` : error.property;
    if (error.constraints && Object.keys(error.constraints).length > 0) fieldErrors[path] = fieldCode(error);
    if (error.children?.length) Object.assign(fieldErrors, toFieldErrors(error.children, path));
  }
  return fieldErrors;
}

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    transform: true,
    exceptionFactory: (errors) =>
      new AppException(
        HttpStatus.BAD_REQUEST,
        ErrorCode.VALIDATION_ERROR,
        'Invalid request data',
        toFieldErrors(errors),
      ),
  });
}
