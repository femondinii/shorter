import { z } from 'zod';

const booleanString = z
  .enum(['true', 'false'], {
    errorMap: () => ({ message: 'deve ser "true" ou "false"' }),
  })
  .transform((value) => value === 'true');

const httpUrl = z
  .string()
  .url('deve ser uma URL válida')
  .refine((value) => /^https?:\/\//i.test(value), 'deve começar com http:// ou https://')
  .transform((value) => value.replace(/\/+$/, ''));

export const envSchema = z
  .object({
    DATABASE_URL: z
      .string({ required_error: 'é obrigatória' })
      .min(1, 'é obrigatória')
      .refine(
        (value) => /^postgres(ql)?:\/\//i.test(value),
        'deve ser uma URL postgresql://',
      ),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    NODE_ENV: z.enum(['development', 'production', 'test'], {
      errorMap: () => ({ message: 'deve ser development, production ou test' }),
    }),
    JWT_SECRET: z
      .string({ required_error: 'é obrigatória' })
      .min(32, 'deve ter no mínimo 32 caracteres'),
    JWT_EXPIRES_IN: z
      .string()
      .regex(/^\d+[smhd]?$/, 'deve ser uma duração como 24h, 30m ou 86400')
      .default('24h'),
    COOKIE_SECURE: booleanString,
    SHORT_BASE_URL: httpUrl,
    FRONTEND_ORIGIN: httpUrl,
    PAGE_SIZE_DEFAULT: z.coerce.number().int().min(1).max(50).default(10),
    ENABLE_SWAGGER: booleanString.optional(),
    LOG_LEVEL: z.enum(['info', 'warn', 'error']).default('info'),
  })
  .transform((env) => ({
    ...env,
    ENABLE_SWAGGER: env.ENABLE_SWAGGER ?? env.NODE_ENV !== 'production',
  }));

export type Env = z.infer<typeof envSchema>;

export class InvalidEnvError extends Error {
  constructor(readonly issues: string[]) {
    super(`Variáveis de ambiente inválidas:\n${issues.map((i) => `  - ${i}`).join('\n')}`);
    this.name = 'InvalidEnvError';
  }
}

// As mensagens citam só o nome da variável e a regra, nunca o valor (pode ser um segredo).
export function validateEnv(source: Record<string, string | undefined>): Env {
  // Strings vazias contam como ausentes, para que os padrões sejam aplicados.
  const cleaned = Object.fromEntries(
    Object.entries(source).filter(([, value]) => value !== undefined && value !== ''),
  );
  const result = envSchema.safeParse(cleaned);
  if (!result.success) {
    const issues = result.error.issues.map((issue) => {
      const name = issue.path.join('.') || '(raiz)';
      const message = issue.code === 'invalid_type' && issue.received === 'undefined'
        ? 'é obrigatória'
        : issue.message;
      return `${name}: ${message}`;
    });
    throw new InvalidEnvError(issues);
  }
  return result.data;
}
