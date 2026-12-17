// Catálogo espelhado em codebase/frontend/src/app/core/errors/error-messages.ts,
// que traduz cada código para PT-BR. Mantenha os dois em sincronia.
export const ErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  BAD_REQUEST: 'BAD_REQUEST',
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
} as const;
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export const FieldErrorCode = {
  INVALID: 'INVALID',
  TAKEN: 'TAKEN',
  SHORTER_URL: 'SHORTER_URL',
  RESERVED: 'RESERVED',
} as const;
export type FieldErrorCode = (typeof FieldErrorCode)[keyof typeof FieldErrorCode];

export type FieldErrors = Record<string, FieldErrorCode>;

export interface ErrorResponseBody {
  status: number;
  code: ErrorCode;
  message: string;
  fieldErrors?: FieldErrors;
  errorId?: string;
}
