# Tarefas da Sprint 1: Setup inicial e ambiente Docker

> Cada task tem um resultado verificável e cita arquivo, rota ou regra. O Programador marca cada item ao concluir.

## 1. Backend (`codebase/backend`)

- [x] Inicializar projeto NestJS 11+ com TypeScript 5.5+ em `codebase/backend/` (`package.json`, `tsconfig.json`, `src/main.ts`, `src/app.module.ts`) seguindo a árvore de `architecture-details.md` §3. *(Feito com NestJS 11.2 / TS 6.0; ver log.)*
- [x] Implementar validação de variáveis de ambiente no boot com `zod` em `codebase/backend/src/config/` validando `DATABASE_URL`, `PORT`, `NODE_ENV`, `JWT_SECRET` (mín. 32 chars), `JWT_EXPIRES_IN`, `COOKIE_SECURE`, `SHORT_BASE_URL`, `FRONTEND_ORIGIN`, `PAGE_SIZE_DEFAULT`, `ENABLE_SWAGGER` e `LOG_LEVEL`.
- [x] Criar `codebase/backend/prisma/schema.prisma` com os models `User` (`users`) e `Link` (`links`) conforme `architecture-details.md` §4 (`UUID`, `VARCHAR(24)`, `VARCHAR(255)`, `VARCHAR(32)`, `VARCHAR(2048)`, `clicks` default `0`, `ON DELETE CASCADE`).
- [x] Gerar a migration inicial em `codebase/backend/prisma/migrations/` incluindo via SQL os índices funcionais `users_email_lower_uq` (`LOWER(email)`), `users_username_lower_uq` (`LOWER(username)`), `links_slug_uq` com `COLLATE "C"`, `links_user_created_idx` (`user_id, created_at DESC, id DESC`) e `CHECK (clicks >= 0)`.
- [x] Criar `PrismaModule` e `PrismaService` em `codebase/backend/src/prisma/` com hook de ciclo de vida (`onModuleInit` / `onModuleDestroy`).
- [x] Implementar base do `GlobalExceptionFilter` em `codebase/backend/src/common/filters/global-exception.filter.ts` devolvendo o payload padrão `{ timestamp, status, error, message, errorId?, fieldErrors? }` em PT-BR e gerando `errorId` (`req_` + 10 hex) para erros `500` sem expor stack trace (`architecture-details.md` §5 e §9).
- [x] Configurar `ValidationPipe` global (`whitelist: true`, `transform: true`, traduzindo erros para `fieldErrors`) e `cookie-parser` em `codebase/backend/src/main.ts`.
- [x] Implementar `HealthModule` / `HealthController` em `codebase/backend/src/modules/health/` expondo `GET /health` (`SELECT 1` no PostgreSQL, retornando `200 OK` ou `503 Service Unavailable`).

## 2. Frontend (`codebase/frontend`)

- [x] Inicializar projeto Angular 19+ (mín. 17) standalone com TypeScript 5.5+ em `codebase/frontend/` (`package.json`, `angular.json`, `src/app/app.config.ts`, `src/app/app.routes.ts`). *(Feito com Angular 22.3 / TS 6.0; ver log.)*
- [x] Empacotar localmente as fontes `Inter` (400, 500, 600, 700) e `JetBrains Mono` (400, 500, 600) em `codebase/frontend/src/assets/fonts/` e declará-las no CSS global sem referências externas (`Q-A09`).
- [x] Definir todos os tokens CSS de `.theme-dark` (padrão) e `.theme-light` (`--primary`, `--primary-hover`, `--accent`, `--success*`, `--warn`, `--danger*`, `--bg`, `--surface`, `--elev`, `--chip`, `--border*`, `--text`, `--muted`, `--glow`, `--ring`, `--card-shadow`) e classe `.sh-mono` conforme `layout-details.md` §1.1–1.2.
- [x] Implementar `ThemeService` em `codebase/frontend/src/app/core/services/theme.service.ts` persistindo `shorter_theme` (`'dark'` | `'light'`) no `localStorage` e aplicando a classe de tema antes da primeira pintura (`Q-L04`), junto ao shell mínimo inicial em `AppComponent` com alternância de tema.

## 3. Infraestrutura e Docker

- [x] Criar `.env.example` na raiz com todas as 17 variáveis documentadas em `architecture-details.md` §10 e `infra-devops-details.md` §2 com valores de exemplo seguros para desenvolvimento local.
- [x] Conferir/atualizar `.gitignore` na raiz garantindo exclusão de `.env`, `node_modules/`, `dist/`, `.angular/` e artefatos locais, e criar `.gitattributes` forçando `eol=lf` para `*.sh` e `Dockerfile` (`Q-I07`).
- [x] Criar script de inicialização do PostgreSQL (`init.sql`) criando o usuário não-superusuário `shorter_app` (`APP_DB_USER` / `APP_DB_PASSWORD`) como owner de `shorter` sem `SUPERUSER`, `CREATEDB` ou `CREATEROLE` (`Q-I01`). *(Implementado como `codebase/postgres/init/01-init-app-user.sh`, decisão aprovada; ver log.)*
- [x] Criar `codebase/backend/Dockerfile` (multi-stage `node:22-alpine`, dependências de build `python3`, `make`, `g++` para `argon2`, execução final com usuário `node`) e `codebase/backend/entrypoint.sh` executando `npx prisma migrate deploy` antes de iniciar o NestJS (`Q-A06`, `Q-I03`).
- [x] Criar `codebase/frontend/Dockerfile` (multi-stage `node:22-alpine` → `nginx:1.27-alpine` não-root na porta `8080`) e `codebase/frontend/nginx.conf` com `resolver 127.0.0.11 valid=30s`, `/healthz`, rotas explícitas da SPA (`/`, `/acesso`, `/login`, `/dashboard`, `/404`, `/500`, `/offline`, `/assets/`), proxy de `/api/` e `/health` para `backend:3000`, e encaminhamento de `/:slug` para `backend:3000` (`Q-A01`, `Q-A10`, `Q-I05`).
- [x] Criar `docker-compose.yml` na raiz (`Q-A05`) definindo `postgres` (`postgres:16-alpine`, volume `shorter_pgdata`, porta `127.0.0.1:5432:5432`), `backend` (sem porta pública no host, `depends_on: postgres` healthy) e `frontend` (`${FRONTEND_PORT:-8080}:8080`, `depends_on: backend` healthy), todos na rede `shorter_net` com logging `json-file` (`max-size: "10m"`, `max-file: "3"`).

## 4. Testes

- [x] Escrever teste unitário em `codebase/backend/` validando o schema `zod` de variáveis de ambiente (sucesso com `.env.example` e falha com `JWT_SECRET` curto ou variável obrigatória ausente) e teste de `HealthController` (cenário saudável `200` e falha de banco `503`).
- [x] Escrever teste unitário em `codebase/frontend/` validando `ThemeService` (tema padrão `'dark'`, alternância para `'light'` e persistência em `localStorage`).

## 5. Finalização

- [x] Build e testes passando: `npm test` e `npm run build` em `codebase/backend` e `codebase/frontend`, além de `docker compose up --build -d` com `/health` retornando `200`.
- [x] `-details`, `README.md` e `.env.example` atualizados com instruções de subida local.
- [x] `docs/tech-debts.md` atualizado: novos registrados, resolvidos baixados.
- [x] `docs/planning/sprint1_logs.md` preenchido com o que foi feito, decisões, saída dos comandos e roteiro de validação humana.
