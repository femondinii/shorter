import { BadRequestException, ValidationError, ValidationPipe } from '@nestjs/common';

export function toFieldErrors(errors: ValidationError[], parent = ''): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const error of errors) {
    const path = parent ? `${parent}.${error.property}` : error.property;
    const messages = error.constraints ? Object.values(error.constraints) : [];
    if (messages.length > 0) fieldErrors[path] = messages[0];
    if (error.children?.length) Object.assign(fieldErrors, toFieldErrors(error.children, path));
  }
  return fieldErrors;
}

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    transform: true,
    exceptionFactory: (errors) =>
      new BadRequestException({ message: 'Dados inválidos.', fieldErrors: toFieldErrors(errors) }),
  });
}
