# Log da Sprint 1: Setup inicial e ambiente Docker

> Este log é o contexto das próximas sprints: registra o que foi feito **e por quê**.

**Status:** concluída

## 2026-12-16 — Execução

### Raiz do repositório

- `.env.example`: as 17 variáveis de `architecture-details.md` §10, com valores de exemplo seguros e comentários. Um teste do backend garante que a lista bate com a especificação.
- `.gitignore`: `.env`/`.env.*` (exceto `.env.example`), `node_modules/`, `dist/`, `.angular/`, `coverage/`, logs e backups locais.
- `.gitattributes`: `eol=lf` para `*.sh` e `Dockerfile` (Q-I07); `*.woff2`/`*.ico` como binários.
- `docker-compose.yml` (Q-A05): projeto `shorter`; `postgres` (`postgres:16-alpine`, volume `shorter_pgdata`, `127.0.0.1:5432`, `pg_isready`), `backend` (sem porta no host, `depends_on` postgres healthy, healthcheck `wget /health`), `frontend` (`${FRONTEND_PORT:-8080}:8080`, `depends_on` backend healthy, healthcheck `/healthz`); rede `shorter_net`; logging `json-file` 10m × 3. Variáveis obrigatórias falham cedo (`${VAR:?}`). O backend recebe uma lista explícita de variáveis, sem as credenciais de admin do Postgres.

### Banco de dados

- `codebase/postgres/init/01-init-app-user.sh`: cria `shorter_app` com `NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS` e o torna dono do banco `shorter` (Q-I01). Credenciais vêm de `APP_DB_USER`/`APP_DB_PASSWORD`. No PG 16 o schema `public` pertence a `pg_database_owner`, então o dono do banco cria as tabelas.
- `codebase/backend/prisma/schema.prisma`: models `User` (`users`) e `Link` (`links`) conforme §4 (UUID `gen_random_uuid()`, `VARCHAR(24/255/32/2048)`, `TIMESTAMPTZ`, `clicks` default 0, FK `ON DELETE CASCADE`, índice `links_user_created_idx`).
- `codebase/backend/prisma/migrations/20261216000000_init/migration.sql`: gerada com `prisma migrate diff --from-empty` e completada à mão com `users_email_lower_uq` e `users_username_lower_uq` (`LOWER(...)`), `links.slug COLLATE "C"` (coluna e índice `links_slug_uq`) e `links_clicks_check`. O nome do arquivo usa a data da sprint.

### Backend (`codebase/backend`)

- `src/config/env.schema.ts`: schema `zod` das 11 variáveis do backend. Os padrões seguem §10 (`PORT` 3000, `JWT_EXPIRES_IN` 24h, `PAGE_SIZE_DEFAULT` 10, `LOG_LEVEL` info, `ENABLE_SWAGGER` ligado fora de `production`). String vazia conta como ausente. Os erros citam só o nome da variável e a regra, nunca o valor.
- `src/config/config.module.ts`: módulo global que fornece o env validado (token `APP_ENV`).
- `src/main.ts`: valida o env antes de criar a app (com erro, sai com código 1 e lista os problemas); prefixo global `api/v1`, exceto `GET /health`; body-parser próprio; `cookie-parser`; shutdown hooks; escuta em `0.0.0.0:PORT`.
- `src/prisma/`: `PrismaModule` (global) e `PrismaService` com `$connect`/`$disconnect` nos hooks de ciclo de vida.
- `src/common/filters/global-exception.filter.ts`: payload `{ timestamp, status, error, message, errorId?, fieldErrors? }`. Para `500`, gera `errorId` (`req_` + 10 hex), registra o stack no log com esse ID e devolve só a mensagem genérica. As mensagens padrão do Nest em inglês ("Not Found", "Cannot GET /x") viram PT-BR. Erros 4xx de middleware (ex.: 413) mantêm o status.
- `src/common/pipes/validation.pipe.ts`: `ValidationPipe` global (`whitelist`, `transform`) que responde `400` com `fieldErrors` (`campo → primeira mensagem`, caminho pontuado em objetos aninhados).
- `src/common/middleware/body-parser.ts`: `express.json`/`urlencoded` + tradutor de JSON malformado → `400 "Corpo da requisição inválido."` (ver Desvios).
- `src/modules/health/`: `GET /health` executa `SELECT 1` com timeout de 3 s → `200 { status: "ok", database: "up", timestamp }` ou `503` no formato padrão de erro.
- `Dockerfile`: multi-stage `node:22-alpine`. O build tem `python3 make g++ openssl` (para o `argon2` da Sprint 3), `npm ci`, `prisma generate`, `tsc` e `npm prune --omit=dev`. O runtime tem `openssl`, arquivos do root e execução como `node`.
- `entrypoint.sh`: `npx prisma migrate deploy` e `exec` do comando (Q-I03).

### Frontend (`codebase/frontend`)

- Projeto gerado com `@angular/cli@22` (standalone, sem SSR, CSS). Removidos o boilerplate, o `.prettierrc`, o `.vscode/` local e a dependência `prettier`. `angular.json` inclui `src/assets` como assets.
- `src/assets/fonts/`: Inter (400–700) e JetBrains Mono (400–600), subconjunto `latin`, `.woff2`, extraídas dos pacotes `@fontsource` (OFL-1.1, licenças copiadas junto). O pacote não ficou como dependência.
- `src/styles.css`: `@font-face` locais (sem nenhuma URL externa), todos os tokens de `.theme-dark` (também em `:root`) e `.theme-light` (§1.1), base tipográfica (§1.2), `.sh-mono`, `.sh-icon-btn`, `.sh-theme-ico`, foco visível com `--ring` e `prefers-reduced-motion`.
- `src/index.html`: `lang="pt-BR"` e script inline que lê `shorter_theme` e aplica a classe no `<html>` antes da primeira pintura (Q-L04).
- `src/app/core/services/theme.service.ts`: signal do tema, `toggle()`/`setTheme()`, persistência em `localStorage` (`shorter_theme`), padrão `dark`, tolerante a storage indisponível ou a valor inválido.
- `src/app/app.ts`: shell mínimo com cabeçalho (logotipo compacto e botão de tema com os ícones lua/sol e os `aria-label` do protótipo) e `<router-outlet>`. Ainda não há rotas (Sprint 2). Uma linha provisória `"Ambiente pronto." / shorter_theme: {tema}` serve para validar as fontes e o tema e será substituída pelas telas da Sprint 2.
- `nginx.conf`: roda como não-root (pid e temporários em `/tmp`), porta 8080, `resolver 127.0.0.11 valid=30s` com `proxy_pass` via variável (resolução dinâmica), `/healthz`, `/api/` e `/health` → `backend:3000`, rotas exatas da SPA (`/`, `/acesso`, `/login`, `/dashboard`, `/404`, `/500`, `/offline`) com `Cache-Control: no-cache`, `/assets/`, `/favicon.ico` e fallback `try_files $uri @backend` (ver Decisões).
- `Dockerfile`: `node:22-alpine` (`ng build`) → `nginx:1.27-alpine` com `USER nginx`.

### Decisões

| Decisão | Motivo | Aprovada por | Documento atualizado |
| --- | --- | --- | --- |
| Script de init do Postgres em shell (`codebase/postgres/init/01-init-app-user.sh`), não `init.sql` | Um `.sql` puro não lê `APP_DB_USER`/`APP_DB_PASSWORD`; hardcode violaria a regra 9 | Humano (16/12) | `infra-devops-details.md` Q-I01, `architecture-details.md` §3 e §10 |
| Frontend com porta 8080 no host → 8080 no container | Conflito: `architecture-details` §10 dizia `→ 80`; `infra-devops-details`, sprint e tasks diziam 8080 (Nginx não-root) | Humano (16/12) | `architecture-details.md` §10 |
| Corpo de `GET /health`: `200 {status, database, timestamp}`; `503` no payload padrão de erro | A spec definia só os status | Humano (16/12) | `architecture-details.md` §5 |
| Versões: Angular 22.3 + TS 6.0 + Vitest; Prisma 6.19; zod 3.25 | "Mais recentes compatíveis" com os mínimos da spec | Humano (16/12) | `architecture-details.md` §2 e §9 |
| NestJS 11.2 em vez de 12 | O NestJS 12 é distribuído só como ESM e não carrega no Jest (CommonJS), que a spec exige | Humano (16/12, 2ª pergunta) | `architecture-details.md` §2 |
| Nginx: fallback `try_files $uri @backend` em `location /` | O build do Angular põe `main-*.js`, `styles-*.css` e `favicon.ico` na raiz; sem isso, esses arquivos iriam para o backend como `/:slug`. Slugs não têm `.`, então não há colisão | Programador (necessidade técnica; pendente de confirmação na validação) | `nginx.conf` (comentado) |
| Migration com `COLLATE "C"` na coluna `slug` e no índice `links_slug_uq` | Garante igualdade byte a byte (`Abc` ≠ `abc`) sem depender do locale | Previsto em `architecture-details` §4.2 | — |
| `express` como dependência explícita do backend | O `main.ts` importa `json`/`urlencoded` diretamente | Programador (detalhe técnico) | — |
| `NPM_CONFIG_UPDATE_NOTIFIER=false` na imagem do backend | Remove o aviso "update npm" do `npx` no log a cada boot | Programador (detalhe técnico) | — |

### Desvios do planejado

- **Antecipado:** `src/common/middleware/body-parser.ts`. A verificação no Docker mostrou que JSON malformado voltava com a mensagem do parser em inglês (o Nest 11 converte o `SyntaxError` em `BadRequestException(err.message)` antes do filtro). Para cumprir "mensagens em PT-BR" (§5), o body-parser passou a ser registrado pela aplicação, seguido de um tradutor do erro.
- **Testes além do mínimo pedido:** `global-exception.filter.spec.ts` (formato do `errorId`, 500 sem stack, `fieldErrors`, tradução PT-BR) e `body-parser.spec.ts`. São testes de qualidade, sem escopo funcional novo.
- **`argon2` não instalado:** o Dockerfile já tem o toolchain nativo (`python3 make g++`), mas o pacote entra só na Sprint 3 (autenticação). A compilação nativa ainda não foi exercitada.
- **Planejamento futuro com referência desatualizada:** `planning.md`, `sprint1.md` e `sprint7.md` ainda citam `init.sql`. Não editei arquivos de planejamento (papel do Planejador). O arquivo equivalente é `codebase/postgres/init/01-init-app-user.sh`.

### Build e testes

| Comando | Resultado |
| --- | --- |
| `npm test` (`codebase/backend`) | 4 suítes, **23 testes passando** (env `zod`: sucesso com `.env.example`, 17 variáveis, padrões, JWT curto, 6 obrigatórias ausentes, valor não exposto; `HealthController`: 200, 503 e timeout; filtro; body-parser) |
| `npm run build` (`codebase/backend`) | OK (`tsc -p tsconfig.build.json`, sem erros) |
| `npm test` (`codebase/frontend`) | 2 arquivos, **6 testes passando** (`ThemeService`: padrão `dark`, alternância para `light`, persistência, restauração, valor inválido; shell: botão de tema) |
| `npm run build` (`codebase/frontend`) | OK; bundle inicial 207,67 kB (57,26 kB transferidos) |
| `docker compose up --build -d` | 3 serviços `healthy` |
| `curl http://127.0.0.1:8080/health` | `200 {"status":"ok","database":"up",...}` |
| `docker compose stop postgres` + `/health` | `503` no formato padrão em ~3 s; após `start`, volta a `200` em ~10 s |
| `pg_roles` / `\du` | `shorter_app`: `rolsuper=f`, `rolcreatedb=f`, `rolcreaterole=f`; dono do banco `shorter` e das tabelas |
| Índices e constraints | `users_email_lower_uq`, `users_username_lower_uq`, `links_slug_uq`, `links_user_created_idx`, `links_clicks_check`, FK cascade; `slug` com collation `C`; migration `20261216000000_init` aplicada |
| Rotas do proxy | `/`, `/acesso`, `/login`, `/dashboard`, `/404`, `/500`, `/offline` → `index.html`; `/assets/fonts/*.woff2` e `main-*.js` → 200; `/abc123` → backend (404 JSON PT-BR, sem rota de slug ainda); nenhuma referência a `googleapis`/`gstatic` no HTML/CSS |
| Processos | backend como `node`, Nginx master/workers como `nginx` |
| Env inválido | `JWT_SECRET=curto COOKIE_SECURE=talvez` → boot recusado, lista "JWT_SECRET: deve ter no mínimo 32 caracteres" e "COOKIE_SECURE: deve ser \"true\" ou \"false\"" |

Observações do ambiente:

- No Windows com Docker Desktop, `curl http://localhost:8080/...` travou algumas vezes (tentativa via IPv6 `::1`); com `127.0.0.1` todas as respostas vieram em milissegundos. Não é problema da aplicação; ficou documentado no README e em `infra-devops-details.md` §7.
- Na primeira subida, o Compose recriou um container antigo `shorter-postgres` de um projeto anterior também chamado `shorter`. O volume antigo `shorter_postgres-data` **não foi tocado** e continua no Docker; este ambiente usa `shorter_pgdata`.
- O Angular CLI avisa que o Node 25 do host não é oficialmente suportado. Os builds Docker usam Node 22.

## 2026-12-17 — Ajustes após o code review (PR #1)

### Erros com código estável (Q-A11)

- `src/common/errors/error-codes.ts`: catálogo `ErrorCode` (`VALIDATION_ERROR`, `BAD_REQUEST`, `UNAUTHORIZED`, `INVALID_CREDENTIALS`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `INTERNAL_ERROR`, `SERVICE_UNAVAILABLE`) e `FieldErrorCode` (`INVALID`, `TAKEN`, `SHORTER_URL`, `RESERVED`).
- `src/common/errors/app.exception.ts`: `AppException(status, code, message, fieldErrors?)` para erros de negócio.
- `GlobalExceptionFilter`: payload `{ status, code, message, fieldErrors?, errorId? }`, com `message` em inglês. Exceções do Nest recebem o `code` pelo status. Removidos `DEFAULT_MESSAGES`, a tradução por regex e os campos `timestamp`/`error`. Só erros expostos do body-parser (`expose: true`) mantêm o status 4xx; qualquer outro erro vira 500. Com a resposta já enviada, o filtro só a encerra.
- `ValidationPipe`: `fieldErrors` com códigos (`INVALID` por padrão; um validador define outro via `context: { code }`).
- `GET /health`: registra no log a causa da falha do banco e responde `503 SERVICE_UNAVAILABLE`.
- Removido `src/common/middleware/body-parser.ts` (e a dependência explícita `express`): JSON malformado volta como `400 VALIDATION_ERROR`.
- Frontend: `src/app/core/errors/error-messages.ts` com `ERROR_MESSAGES` e `FIELD_ERROR_MESSAGES` em PT-BR (textos de `business-rules-details.md`). Será usado a partir da Sprint 2/3.

### Infra

- `docker-compose.yml`: `DATABASE_URL` montada a partir de `APP_DB_USER`, `APP_DB_PASSWORD` e `POSTGRES_DB` (saiu do `.env.example`, que passa a ter 16 variáveis); `restart: unless-stopped` nos 3 serviços.

### Decisões

| Decisão | Motivo | Aprovada por | Documento atualizado |
| --- | --- | --- | --- |
| API devolve `code` + `message` em inglês; tradução PT-BR no frontend por constante | Simplificar o tratamento de erros; a tradução por texto era frágil (achados 1 e 2 do review) | Humano (17/12) | `architecture-details.md` §5, §9, Q-A11; `layout.md` |
| Payload enxuto `{ status, code, message, fieldErrors?, errorId? }` | Menos campos sem uso no cliente | Humano (17/12) | `architecture-details.md` §5 |
| `fieldErrors`: `INVALID`/`TAKEN` + `SHORTER_URL` e `RESERVED` | Só os casos com mensagem própria na spec ganham código | Humano (17/12) | `architecture-details.md` §5 |
| Link de outro usuário responde `404` (sem `403`) | Um código a menos e não revela que o link existe | Humano (17/12) | `architecture-details.md` §5.7; `business-rules-details.md` §3.7 |
| Paginação inválida é normalizada, sem `400` | Remove um caso de erro | Humano (17/12) | `architecture-details.md` §5.6; `business-rules-details.md` §3.4 |
| `DATABASE_URL` montada no compose; `restart: unless-stopped` | Achados 4 e 6 do review (senha duplicada; backend não voltava após queda do banco) | Humano (17/12) | `architecture-details.md` §10; `infra-devops-details.md` §2 |
| Texto do slug reservado: "Esse apelido é reservado pelo sistema. Escolha outro." | A spec só dizia "informar que o apelido é reservado" | Programador (pendente de confirmação) | `error-messages.ts` |

### Pendências para o Planejador

- `sprint3_tasks.md`, `sprint4.md`, `sprint4_tasks.md` e `sprint5_tasks.md` ainda citam mensagens PT-BR vindas da API e o `403` na exclusão. A spec (`-details`) prevalece, mas convém atualizar esses arquivos antes das respectivas sprints.

### Build e testes

| Comando | Resultado |
| --- | --- |
| `npm test` (backend) | 4 suítes, **31 testes passando** (filtro: `AppException`, `code` por status, `ParseUUIDPipe`, 500 com `errorId`, erro exposto x não exposto, `headersSent`; `ValidationPipe` com `context.code`; health com log da causa) |
| `npm run build` (backend e frontend) | OK |
| `npm test` (frontend) | 6 testes passando |
| Docker | 3 serviços `healthy`; `/health` 200; JSON malformado → `400 VALIDATION_ERROR`; rota inexistente → `404 NOT_FOUND`; Postgres parado → `503 SERVICE_UNAVAILABLE` com a causa no log; volta a 200 após religar |

## Roteiro de validação humana

**Como subir:**

```bash
cp .env.example .env          # (já criado nesta sprint; ajuste senhas/JWT_SECRET se quiser)
docker compose up --build -d
docker compose ps
```

1. `docker compose ps` → `postgres`, `backend` e `frontend` com status `Up ... (healthy)`.
2. Abrir `http://localhost:8080/health` no navegador (ou `curl http://127.0.0.1:8080/health`) → HTTP `200` com `{"status":"ok","database":"up",...}`.
3. `docker compose exec postgres psql -U postgres -d shorter -c "\du"` → `shorter_app` sem atributos (sem `Superuser`, `Create role`, `Create DB`).
4. `docker compose exec postgres psql -U postgres -d shorter -c "\d links"` → coluna `slug` com collation `C`, índices `links_slug_uq` e `links_user_created_idx`, `links_clicks_check`, FK com `ON DELETE CASCADE`. Repetir com `\d users` → índices `users_email_lower_uq` e `users_username_lower_uq` em `lower(...)`.
5. Abrir `http://localhost:8080` com o DevTools → aba **Network** → recarregar → as fontes vêm de `localhost:8080/assets/fonts/*.woff2` e não há requisição para `fonts.googleapis.com` / `fonts.gstatic.com`.
6. Clicar no botão de tema (canto superior direito) → a página passa para o tema claro e o texto muda para `shorter_theme: light`. Recarregar (F5) → continua claro, sem "piscar" escuro. Em **Application → Local Storage**, `shorter_theme = light`.
7. `docker compose stop postgres` e chamar `/health` → HTTP `503` com `"message": "Serviço indisponível: banco de dados inacessível."`. Depois `docker compose start postgres` e, após ~10 s, `/health` volta a `200`.
8. (Opcional) Abrir `http://localhost:8080/acesso` e `/dashboard` → mostram o shell (SPA, rotas ainda vazias); `http://localhost:8080/qualquercoisa` → JSON `404` do backend (o `GET /:slug` real é da Sprint 5).

## Pendências e débitos

- DT-01: índices funcionais, `COLLATE "C"` e `CHECK` existem só no SQL da migration; migrations futuras precisam de revisão manual.
- DT-02: fontes só com o subconjunto `latin`.
- Fallback `try_files $uri @backend` no Nginx: aprovado junto com a sprint (17/12).

## Encerramento

- **Validado em:** 2026-12-17
- **Ajustes pedidos na validação:** remover comentários desnecessários do código (mantidos só os que explicam um "porquê" não óbvio) e mover o template inline do `App` para `app.html` (convenção: todo componente com `.html` e `.css` separados, registrada no `CLAUDE.md`). Testes e builds repetidos após os ajustes: backend 23/23, frontend 6/6.
- **Commit e tag:** branch `sprint-1`, tag `v0.1.0`, PR para `main` para code review.
