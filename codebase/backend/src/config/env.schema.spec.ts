import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { InvalidEnvError, validateEnv } from './env.schema';

function loadEnvExample(): Record<string, string> {
  const file = readFileSync(join(__dirname, '..', '..', '..', '..', '.env.example'), 'utf8');
  const env: Record<string, string> = {};
  for (const line of file.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    env[trimmed.slice(0, index)] = trimmed.slice(index + 1);
  }
  return env;
}

function captureIssues(source: Record<string, string | undefined>): string[] {
  try {
    validateEnv(source);
  } catch (error) {
    if (error instanceof InvalidEnvError) return error.issues;
    throw error;
  }
  throw new Error('validateEnv deveria ter falhado');
}

describe('validateEnv', () => {
  const fileVars = loadEnvExample();
  // O docker-compose.yml monta a DATABASE_URL a partir das variáveis APP_DB_*.
  const example = {
    ...fileVars,
    DATABASE_URL: `postgresql://${fileVars.APP_DB_USER}:${fileVars.APP_DB_PASSWORD}@postgres:5432/${fileVars.POSTGRES_DB}?schema=public`,
  };

  it('aceita os valores do .env.example', () => {
    const env = validateEnv(example);
    expect(env.PORT).toBe(3000);
    expect(env.NODE_ENV).toBe('development');
    expect(env.COOKIE_SECURE).toBe(false);
    expect(env.ENABLE_SWAGGER).toBe(true);
    expect(env.PAGE_SIZE_DEFAULT).toBe(10);
    expect(env.SHORT_BASE_URL).toBe('http://localhost:8080');
  });

  it('documenta no .env.example as 16 variáveis da especificação', () => {
    expect(Object.keys(fileVars).sort()).toEqual(
      [
        'POSTGRES_USER', 'POSTGRES_PASSWORD', 'POSTGRES_DB', 'APP_DB_USER', 'APP_DB_PASSWORD',
        'PORT', 'NODE_ENV', 'JWT_SECRET', 'JWT_EXPIRES_IN', 'COOKIE_SECURE',
        'SHORT_BASE_URL', 'FRONTEND_ORIGIN', 'FRONTEND_PORT', 'PAGE_SIZE_DEFAULT',
        'ENABLE_SWAGGER', 'LOG_LEVEL',
      ].sort(),
    );
  });

  it('aplica os padrões das variáveis opcionais', () => {
    const { PORT, JWT_EXPIRES_IN, PAGE_SIZE_DEFAULT, ENABLE_SWAGGER, LOG_LEVEL, ...required } = example;
    const env = validateEnv(required);
    expect(env.PORT).toBe(3000);
    expect(env.JWT_EXPIRES_IN).toBe('24h');
    expect(env.PAGE_SIZE_DEFAULT).toBe(10);
    expect(env.ENABLE_SWAGGER).toBe(true);
    expect(env.LOG_LEVEL).toBe('info');
  });

  it('desliga o Swagger por padrão em produção', () => {
    const { ENABLE_SWAGGER, ...rest } = example;
    expect(validateEnv({ ...rest, NODE_ENV: 'production' }).ENABLE_SWAGGER).toBe(false);
  });

  it('falha com JWT_SECRET menor que 32 caracteres', () => {
    const issues = captureIssues({ ...example, JWT_SECRET: 'curta-demais' });
    expect(issues).toEqual(['JWT_SECRET: deve ter no mínimo 32 caracteres']);
  });

  it.each(['DATABASE_URL', 'NODE_ENV', 'JWT_SECRET', 'COOKIE_SECURE', 'SHORT_BASE_URL', 'FRONTEND_ORIGIN'])(
    'falha quando a variável obrigatória %s está ausente',
    (name) => {
      const issues = captureIssues({ ...example, [name]: undefined });
      expect(issues).toEqual([`${name}: é obrigatória`]);
    },
  );

  it('não expõe o valor das variáveis na mensagem de erro', () => {
    const secret = 'segredo-curto';
    const issues = captureIssues({ ...example, JWT_SECRET: secret });
    expect(issues.join('\n')).not.toContain(secret);
  });

  it('recusa COOKIE_SECURE fora de "true" | "false"', () => {
    expect(captureIssues({ ...example, COOKIE_SECURE: 'sim' })).toEqual([
      'COOKIE_SECURE: deve ser "true" ou "false"',
    ]);
  });
});
