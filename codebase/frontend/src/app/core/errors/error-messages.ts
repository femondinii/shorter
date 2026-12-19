// Espelha o catálogo do backend (codebase/backend/src/common/errors/error-codes.ts).
// A API devolve só o código; o texto exibido ao usuário vem daqui.
export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'INVALID_CREDENTIALS'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'INTERNAL_ERROR'
  | 'SERVICE_UNAVAILABLE';

export type FieldErrorCode = 'INVALID' | 'TAKEN' | 'SHORTER_URL' | 'RESERVED';

export interface ApiError {
  status: number;
  code: ErrorCode;
  message: string;
  fieldErrors?: Record<string, FieldErrorCode>;
  errorId?: string;
}

export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  VALIDATION_ERROR: 'Confira os dados informados.',
  BAD_REQUEST: 'Não foi possível processar a solicitação.',
  UNAUTHORIZED: 'Sua sessão expirou. Entre novamente.',
  INVALID_CREDENTIALS: 'E-mail ou senha incorretos',
  FORBIDDEN: 'Você não tem permissão para fazer isso.',
  NOT_FOUND: 'Não encontramos o que você procurava.',
  CONFLICT: 'Esse valor já está em uso.',
  INTERNAL_ERROR: 'Algo deu errado do nosso lado',
  SERVICE_UNAVAILABLE: 'Serviço indisponível no momento. Tente novamente em instantes.',
};

export const FIELD_ERROR_MESSAGES: Record<string, Partial<Record<FieldErrorCode, string>>> = {
  username: {
    INVALID: 'Use de 3 a 24 caracteres: letras, números, _ . ou -',
    TAKEN: 'Esse nome de usuário já está em uso.',
  },
  email: {
    INVALID: 'Digite um e-mail válido, como voce@exemplo.com.',
    TAKEN: 'Já existe uma conta com este e-mail. Tente entrar.',
  },
  password: {
    INVALID: 'A senha precisa ter pelo menos 8 caracteres.',
  },
  confirmPassword: {
    INVALID: 'As senhas não coincidem.',
  },
  url: {
    INVALID: 'Isso não parece uma URL válida. Tente algo como https://exemplo.com/pagina',
    SHORTER_URL: 'Esse já é um link do Shorter — não dá para encurtar de novo.',
  },
  slug: {
    INVALID: 'O apelido deve ter de 3 a 32 caracteres: letras, números, - ou _.',
    RESERVED: 'Esse apelido é reservado pelo sistema. Escolha outro.',
    TAKEN: 'O apelido “{slug}” já está em uso. Escolha outro.',
  },
};

export const FALLBACK_FIELD_ERROR_MESSAGE = 'Valor inválido.';

export function fieldErrorMessage(field: string, code: FieldErrorCode, slug = ''): string {
  return (FIELD_ERROR_MESSAGES[field]?.[code] ?? FALLBACK_FIELD_ERROR_MESSAGE).replace('{slug}', () => slug);
}
