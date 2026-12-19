import { fieldErrorMessage } from '../../core/errors/error-messages';
import { LoginPayload, RegisterPayload } from '../../core/models/api.models';

export type AcessoErrors = Partial<Record<keyof RegisterPayload, string>>;

const USERNAME_PATTERN = /^[a-zA-Z0-9_.-]{3,24}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_MIN_LENGTH = 8;

export function validateLogin({ email, password }: LoginPayload): AcessoErrors {
  const errors: AcessoErrors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!password) errors.password = 'Informe sua senha.';
  return errors;
}

export function validateRegister({ username, email, password, confirmPassword }: RegisterPayload): AcessoErrors {
  const errors: AcessoErrors = {};
  if (!username.trim()) errors.username = 'Escolha um nome de usuário.';
  else if (!USERNAME_PATTERN.test(username.trim())) errors.username = fieldErrorMessage('username', 'INVALID');

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  if (!password) errors.password = 'Crie uma senha.';
  else if (password.length < PASSWORD_MIN_LENGTH) errors.password = fieldErrorMessage('password', 'INVALID');

  if (!confirmPassword) errors.confirmPassword = 'Confirme sua senha.';
  else if (confirmPassword !== password) errors.confirmPassword = fieldErrorMessage('confirmPassword', 'INVALID');
  return errors;
}

function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Informe seu e-mail.';
  return EMAIL_PATTERN.test(email.trim()) ? null : fieldErrorMessage('email', 'INVALID');
}
