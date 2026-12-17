# Detalhamento de Arquitetura - Shorter

Expande `architecture.md`. **Status:** Aprovado em 16/12/2026

## 1. Visão geral

```
[Navegador] ──▶ [Proxy / Frontend (Nginx + Angular SPA)] ──(REST/JSON /api/v1/*)──▶ [Backend (NestJS)] ──▶ [PostgreSQL]
      │                                                                                      ▲
      └──────────────────────────(Acesso a link curto GET /{slug})───────────────────────────┘
```

*(Nota: a exposição em mesma origem via proxy reverso vs portas separadas está detalhada em **Q-A01**.)*

| Componente | Responsabilidade | O que não faz |
| --- | --- | --- |
| **Frontend (Angular SPA)** | Renderizar telas de Acesso, Dashboard, 500, Sem conexão e rotas da SPA; validar formulários no cliente; consumir a API via REST/JSON; copiar URL curta e gerenciar tema claro/escuro. | Não acessa o banco de dados diretamente, não armazena tokens em `localStorage`/`sessionStorage`, não possui lógica de hash ou geração autoritativa de slugs, não consome APIs externas. |
| **Backend (NestJS)** | Expor API REST `/api/v1/*`; autenticar usuários e emitir/validar cookie `HttpOnly`; validar e persistir links; gerar slugs aleatórios; atender `GET /{slug}` incrementando cliques e redirecionando; gerar `errorId` e logs estruturados. | Não renderiza o Dashboard ou fluxo autenticado (SSR), não envia e-mails, não faz cache em memória/Redis, não consome APIs externas. |
| **PostgreSQL** | Persistir usuários e links; garantir unicidade de e-mail, username e slug via índices únicos; garantir incremento atômico de cliques. | Não executa lógica de apresentação ou geração de tokens. |

## 2. Stack e versões mínimas

| Camada | Tecnologia | Versão mínima | Motivo |
| --- | --- | --- | --- |
| **Frontend** | Angular + TypeScript | Angular 19+ (mín. 17) / TS 5.5+ — **adotado na Sprint 1: Angular 22.3 / TS 6.0, testes com Vitest** | Exigência da arquitetura (`architecture.md`), suporte moderno a standalone components, signals e roteamento CSR. O Angular 22 exige TS 6.0 e usa Vitest como runner padrão de testes. |
| **Servidor estático / Proxy** | Nginx (Alpine) | 1.27+ | Servir o build estático da SPA Angular e atuar como proxy reverso unificando origem com o backend (se aprovado em **Q-A01**). |
| **Backend** | NestJS + Node.js + TypeScript | NestJS 11+ (mín. 10) / Node 22 LTS (mín. 20 LTS) / TS 5.5+ — **adotado na Sprint 1: NestJS 11.2 / Node 22 / TS 6.0** | Exigência da arquitetura, estrutura modular com guards, pipes, filters e injeção de dependência. O NestJS 12 não foi adotado: é distribuído só como ESM e não roda no Jest em modo CommonJS (decisão de 16/12/2026). |
| **ORM e Migrações** | Prisma (`prisma` / `@prisma/client`) | 6.x (adotado: 6.19) | Tipagem ponta a ponta, migrações versionadas desde a Sprint 1 e incremento atômico nativo (`increment: 1`). *(Ver **Q-A06**.)* |
| **Validação** | `class-validator` + `class-transformer` + `zod` | 0.14+ / 0.5+ / 3.x (adotado: `zod` 3.25) | Validação declarativa dos DTOs no `ValidationPipe` global do NestJS e validação estrita das variáveis de ambiente no boot. |
| **Hash de senha** | `argon2` (Argon2id) | 0.41+ | Algoritmo recomendado pela OWASP com salt automático, resistente a GPU/ASIC e sem limite de 72 bytes. *(Ver **Q-A06**.)* |
| **Sessão / Token** | `@nestjs/jwt` + `cookie-parser` | 11+ / 1.4+ | Emissão e verificação de JWT assinado em cookie `HttpOnly`. *(Ver **Q-A03**.)* |
| **Documentação API** | `@nestjs/swagger` | 11+ (mín. 7) | Contrato OpenAPI interativo em `/api/docs` (desabilitável por variável de ambiente). *(Ver **Q-A07**.)* |
| **Banco de dados** | PostgreSQL | 16+ (Alpine) | Banco relacional exigido, com suporte robusto a índices funcionais (`LOWER(...)`), collation *case-sensitive* e transações ACID. |

## 3. Estrutura de pastas do código

Localização confirmada conforme `docs/project.md` e `architecture.md`:

```
shorter/
├── .env.example
├── .gitignore
├── .gitattributes                      # eol=lf para *.sh e Dockerfile (Q-I07)
├── docker-compose.yml                  # Orquestração local (ver Q-A05)
├── docs/
└── codebase/
    ├── postgres/
    │   └── init/
    │       └── 01-init-app-user.sh     # Cria shorter_app no 1º boot do volume (Q-I01)
    ├── backend/
    │   ├── Dockerfile
    │   ├── entrypoint.sh               # prisma migrate deploy + start (Q-I03)
    │   ├── package.json
    │   ├── tsconfig.json
    │   ├── prisma/
    │   │   ├── schema.prisma
    │   │   └── migrations/
    │   ├── src/
    │   │   ├── main.ts
    │   │   ├── app.module.ts
    │   │   ├── config/                 # Schema de validação de env vars
    │   │   ├── common/
    │   │   │   ├── decorators/         # @Public(), @CurrentUser()
    │   │   │   ├── errors/             # Catálogo de códigos de erro e AppException
    │   │   │   ├── filters/            # GlobalExceptionFilter (code, errorId)
    │   │   │   ├── guards/             # JwtAuthGuard
    │   │   │   ├── interceptors/       # LoggingInterceptor
    │   │   │   ├── pipes/              # ValidationPipe global (fieldErrors com códigos)
    │   │   │   └── logger/             # Logger JSON estruturado
    │   │   ├── prisma/                 # PrismaModule / PrismaService
    │   │   └── modules/
    │   │       ├── auth/               # Cadastro, login, logout, /me
    │   │       ├── links/              # CRUD e validação de URL/slug
    │   │       ├── redirect/           # GET /:slug e 404 público
    │   │       └── health/             # GET /health
    │   └── test/                       # Testes unitários e e2e
    └── frontend/
        ├── Dockerfile
        ├── nginx.conf
        ├── package.json
        ├── angular.json
        └── src/
            ├── assets/                 # Fontes locais (Inter / JetBrains Mono)
            └── app/
                ├── app.config.ts
                ├── app.routes.ts
                ├── core/
                │   ├── errors/         # Tradução PT-BR dos códigos de erro da API
                │   ├── guards/         # authGuard, guestGuard
                │   ├── interceptors/   # credentialsInterceptor, errorInterceptor
                │   └── services/       # auth.service, links.service, theme.service
                ├── features/
                │   ├── auth/           # Acesso (Entrar / Criar conta)
                │   ├── dashboard/      # Formulário encurtar + lista paginada
                │   └── errors/         # Páginas 404, 500 e Sem conexão
                └── shared/             # Logo, botão de tema, paginação, modal confirmação
```

## 4. Modelagem de dados

### 4.1 `users`

| Campo | Tipo | Restrições | Descrição |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | Identificador único do usuário. |
| `username` | `VARCHAR(24)` | `NOT NULL` | Nome de exibição (`[a-zA-Z0-9_.-]{3,24}`). Grafia original preservada. |
| `email` | `VARCHAR(255)` | `NOT NULL` | E-mail normalizado (`trim` + `lowercase`). |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Hash Argon2id com salt embutido. Nunca retornado pela API. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Data/hora de criação da conta em UTC. |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Data/hora da última atualização. |

- **Índices:**
  - `users_pkey` (`id`)
  - `users_email_lower_uq`: `CREATE UNIQUE INDEX users_email_lower_uq ON users (LOWER(email));` (unicidade *case-insensitive*)
  - `users_username_lower_uq`: `CREATE UNIQUE INDEX users_username_lower_uq ON users (LOWER(username));` (unicidade *case-insensitive*, preservando a grafia original em `username`).
- **Exclusão:** Não há exclusão de usuário no escopo atual. Caso ocorra via manutenção, `links.user_id` usa `ON DELETE CASCADE`.
- **Migrações:** Prisma Migrate (`prisma/migrations/`) desde a primeira sprint de backend. Índices funcionais com `LOWER(...)` são adicionados via SQL na migration inicial.

### 4.2 `links`

| Campo | Tipo | Restrições | Descrição |
| --- | --- | --- | --- |
| `id` | `UUID` | `PK`, `DEFAULT gen_random_uuid()` | Identificador único do link. |
| `user_id` | `UUID` | `NOT NULL`, `FK → users(id)` | Proprietário do link. |
| `slug` | `VARCHAR(32)` | `NOT NULL`, `UNIQUE` | Apelido único global e *case-sensitive* (`[a-zA-Z0-9_-]{3,32}`). |
| `original_url` | `VARCHAR(2048)` | `NOT NULL` | URL de destino validada (`http` ou `https`). |
| `clicks` | `INTEGER` | `NOT NULL`, `DEFAULT 0`, `CHECK (clicks >= 0)` | Contador agregado de cliques. |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT now()` | Data/hora de criação em UTC. |

- **Índices:**
  - `links_pkey` (`id`)
  - `links_slug_uq`: `UNIQUE (slug)` — collation padrão (`en_US.utf8` / `C`) no PostgreSQL garante comparação exata e *case-sensitive* (`Abc` != `abc`) e acelera `GET /{slug}`. *(Na migration, garantir collation binária ou explícita se necessário para que não haja ambiguidade de locale; com `COLLATE "C"` garante ordenação/igualdade byte a byte.)*
  - `links_user_created_idx`: `CREATE INDEX links_user_created_idx ON links (user_id, created_at DESC, id DESC);` — otimiza listagem paginada do Dashboard.
- **Exclusão:** Exclusão física (`DELETE` definitivo), sem *soft delete*. O `slug` é liberado imediatamente.

## 5. Contrato da API

- **URL base da API:** `/api/v1` (rotas de redirecionamento e healthcheck ficam na raiz conforme indicado na tabela).
- **Paginação:** parâmetros de query `page` (inteiro `>= 1`, padrão `1`) e `limit` (inteiro `1..50`, padrão `10` conforme **Q-05**).
  - Resposta padrão:
    ```json
    {
      "items": [...],
      "meta": {
        "total": 42,
        "page": 1,
        "limit": 10,
        "totalPages": 5
      }
    }
    ```
- **Formato de erro padrão (decisão Q-A11):** a API devolve um `code` estável; o `message` fica em inglês e serve só para depuração. O frontend nunca exibe o `message`: traduz o `code` (e cada código de `fieldErrors`) pela constante `codebase/frontend/src/app/core/errors/error-messages.ts`.
  ```json
  {
    "status": 400,
    "code": "VALIDATION_ERROR",
    "message": "Invalid request data",
    "fieldErrors": { "url": "SHORTER_URL" }
  }
  ```
  - `errorId` aparece só nas respostas `500` (`req_` + 10 hex, correlacionado ao log do servidor).
  - `fieldErrors` aparece quando o erro é atribuível a campos (`400` ou `409`): `{ campo: código }`.

  | `code` | Status | Quando |
  | --- | --- | --- |
  | `VALIDATION_ERROR` | 400 | Corpo, parâmetro ou query inválidos (inclui JSON malformado e UUID inválido). |
  | `BAD_REQUEST` | outros 4xx | Demais erros do cliente sem código próprio (ex.: 405, 413). |
  | `UNAUTHORIZED` | 401 | Sem sessão, sessão expirada ou usuário inexistente. |
  | `INVALID_CREDENTIALS` | 401 | Login com e-mail ou senha incorretos (RN-11). |
  | `FORBIDDEN` | 403 | Requisição recusada pela checagem de `Origin`/`Referer` (Q-A04). |
  | `NOT_FOUND` | 404 | Rota ou recurso inexistente, inclusive link de outro usuário (§5.7). |
  | `CONFLICT` | 409 | Valor único já em uso; o campo vem em `fieldErrors` como `TAKEN`. |
  | `INTERNAL_ERROR` | 500 | Erro não tratado; sempre com `errorId`. |
  | `SERVICE_UNAVAILABLE` | 503 | Banco inacessível no `GET /health`. |

  | Código de campo | Uso |
  | --- | --- |
  | `INVALID` | Qualquer violação de formato, tamanho ou obrigatoriedade. |
  | `TAKEN` | `username`, `email` ou `slug` já em uso (com `code: CONFLICT`). |
  | `SHORTER_URL` | `url` aponta para o próprio Shorter (RN-21). |
  | `RESERVED` | `slug` está na lista de reservados (RN-22). |

| Método | Rota | Acesso | Regras | Descrição |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Público | RN-01..RN-08 | Cria conta, inicia sessão (cookie 24h) e retorna usuário. |
| `POST` | `/api/v1/auth/login` | Público | RN-09..RN-13 | Autentica por e-mail + senha, inicia sessão (cookie 24h). |
| `POST` | `/api/v1/auth/logout` | Público / Autenticado | RN-17 | Encerra sessão removendo o cookie. |
| `GET` | `/api/v1/auth/me` | Autenticado | RN-14, RN-16 | Retorna dados do usuário autenticado atual. |
| `POST` | `/api/v1/links` | Autenticado | RN-18..RN-26 | Cria novo link curto (slug customizado ou gerado). |
| `GET` | `/api/v1/links` | Autenticado | RN-27..RN-32 | Lista links do usuário atual, ordenados e paginados. |
| `DELETE` | `/api/v1/links/:id` | Autenticado | RN-36..RN-39 | Exclui fisicamente um link pertencente ao usuário atual. |
| `GET` | `/:slug` | Público | RN-40..RN-45 | Incrementa clique atomicamente e redireciona (ou 404). |
| `GET` | `/health` | Público | — | Healthcheck da aplicação e conexão com o PostgreSQL (`SELECT 1`, timeout 3s). `200`: `{ "status": "ok", "database": "up", "timestamp": "..." }`; `503`: `code: SERVICE_UNAVAILABLE` (a causa da falha é registrada no log). |

### 5.1 `POST /api/v1/auth/register`

- **Entrada:** `{ "username": string, "email": string, "password": string, "confirmPassword": string }`
  - `username`: obrigatório, `trim`, `^[a-zA-Z0-9_.-]{3,24}$`
  - `email`: obrigatório, `trim`, formato e-mail válido, máx. 255 chars
  - `password`: obrigatório, mín. 8 chars (máx. 128 chars)
  - `confirmPassword`: obrigatório, igual a `password`
- **Sucesso:** `201 Created` + header `Set-Cookie` com token de sessão (`24h`) + corpo:
  `{ "user": { "id": "uuid", "username": "luis_dev", "email": "luis@exemplo.com" } }`
- **Erros:**
  - `400 VALIDATION_ERROR`: campos inválidos (`fieldErrors` com `INVALID`)
  - `409 CONFLICT`: `username` ou `email` já em uso (`fieldErrors.username` ou `fieldErrors.email` = `TAKEN`)
  - `500 INTERNAL_ERROR`: erro interno com `errorId`
- **Transação e idempotência:** inserção única protegida por índices `UNIQUE`; em erro de constraint `P2002` do Prisma, traduzir para `409` indicando o campo conflitante. Não idempotente (segunda chamada retorna `409`).

### 5.2 `POST /api/v1/auth/login`

- **Entrada:** `{ "email": string, "password": string }`
- **Sucesso:** `200 OK` + header `Set-Cookie` (`24h`) + corpo:
  `{ "user": { "id": "uuid", "username": "luis_dev", "email": "luis@exemplo.com" } }`
- **Erros:**
  - `400 VALIDATION_ERROR`: campos vazios ou e-mail malformado (`fieldErrors` com `INVALID`)
  - `401 INVALID_CREDENTIALS`: e-mail ou senha incorretos, sem `fieldErrors` (o frontend exibe `"E-mail ou senha incorretos"`)
  - `500 INTERNAL_ERROR`: erro interno com `errorId`
- **Transação e idempotência:** operação somente leitura + verificação Argon2id; se usuário não existir, executar verificação dummy ou tempo constante para mitigar enumeração por timing.

### 5.3 `POST /api/v1/auth/logout`

- **Entrada:** sem corpo.
- **Sucesso:** `204 No Content` + header `Set-Cookie` expirando o cookie imediatamente (`Max-Age=0`).
- **Erros:** `500` apenas em falha inesperada.
- **Transação e idempotência:** totalmente idempotente (chamar sem cookie retorna `204` limpando o cookie).

### 5.4 `GET /api/v1/auth/me`

- **Entrada:** cookie de sessão válido.
- **Sucesso:** `200 OK` + `{ "user": { "id": "uuid", "username": "luis_dev", "email": "luis@exemplo.com" } }`
- **Erros:** `401` (sem cookie, expirado ou usuário inexistente no banco).

### 5.5 `POST /api/v1/links`

- **Entrada:** `{ "url": string, "slug"?: string }`
  - `url`: obrigatório, `trim`, máx. 2048 chars; se sem esquema, prefixa `https://`; esquema explícito deve ser `http:` ou `https:`; host com ponto; não pode apontar para `SHORT_BASE_URL` nem `shorter.app`.
  - `slug`: opcional (`trim`); se não vazio, `^[a-zA-Z0-9_-]{3,32}$` e fora da lista de slugs reservados.
- **Sucesso:** `201 Created` + `{ "id": "uuid", "slug": "Abc123", "shortUrl": "{SHORT_BASE_URL}/Abc123", "originalUrl": "https://...", "clicks": 0, "createdAt": "2026-12-15T16:00:00.000Z" }`
- **Erros:**
  - `400 VALIDATION_ERROR`: `fieldErrors.url` = `INVALID` ou `SHORTER_URL`; `fieldErrors.slug` = `INVALID` ou `RESERVED`
  - `401 UNAUTHORIZED`: sem sessão ou expirada
  - `409 CONFLICT`: slug informado já em uso (`fieldErrors.slug` = `TAKEN`; o frontend exibe `"O apelido “{slug}” já está em uso. Escolha outro."`)
  - `500 INTERNAL_ERROR`: erro interno (ou falha após N tentativas de geração aleatória) com `errorId`
- **Transação e idempotência:** se `slug` omitido, tentar até 5 vezes gerar 6 caracteres aleatórios (com `crypto.randomInt`) e inserir; se ocorrer colisão `UNIQUE` (`P2002`), sortear novo slug; se `slug` foi informado e houver `P2002`, retornar `409`. Não idempotente.

### 5.6 `GET /api/v1/links`

- **Entrada:** query params `page` (default `1`, mín `1`), `limit` (default `10`, mín `1`, máx `50`). Valores ausentes, não numéricos ou fora da faixa são normalizados (`page` < 1 ou inválido → `1`; `limit` inválido → `10`; `limit` > 50 → `50`), sem erro. A `meta` reflete os valores efetivamente usados.
- **Sucesso:** `200 OK` com `{ "items": [...], "meta": { "total": number, "page": number, "limit": number, "totalPages": number } }` ordenado por `created_at DESC, id DESC`.
- **Erros:** `401 UNAUTHORIZED` (sem sessão).

### 5.7 `DELETE /api/v1/links/:id`

- **Entrada:** parâmetro de rota `id` (`UUID` válido).
- **Sucesso:** `204 No Content`.
- **Erros:**
  - `400 VALIDATION_ERROR`: `id` não é um UUID válido
  - `401 UNAUTHORIZED`: sem sessão
  - `404 NOT_FOUND`: link não encontrado **ou pertencente a outro usuário** (mesma resposta, para não revelar que o link existe)
- **Transação e idempotência:** executar `DELETE` físico filtrando `WHERE id = :id AND user_id = :userId`; se nenhuma linha for afetada → `404`. Segunda chamada sobre o mesmo `id` retorna `404`.

### 5.8 `GET /:slug`

- **Entrada:** parâmetro de rota `slug` (3 a 32 chars).
- **Sucesso:** `302 Found` com headers:
  - `Location: {originalUrl}`
  - `Cache-Control: no-store, no-cache, must-revalidate`
  - `Pragma: no-cache`
- **Erros:**
  - `404`: slug não encontrado (ou formato inválido de slug) → responde HTTP `404` com página HTML fiel ao layout **"404 — Link não encontrado"** (ou JSON 404 se `Accept: application/json`).
  - `500`: erro inesperado de banco → gera `errorId` no log e responde HTTP `500` com página HTML **"500 — Erro no servidor"** contendo o `errorId` (ou JSON 500 se `Accept: application/json`).
- **Transação e idempotência:** operação atômica única no banco:
  `UPDATE links SET clicks = clicks + 1 WHERE slug = $1 RETURNING original_url`
  (ou `prisma.link.update` com captura de `P2025` para não encontrado). Não é idempotente por definição (cada `GET` conta 1 clique). Requisições `HEAD` não devem incrementar cliques.

## 6. Autenticação e autorização

- **Emissão e validação:**
  - No `register` e `login`, o backend assina um JWT HS256 com `JWT_SECRET` contendo `{ sub: user.id, username: user.username }` e expiração `24h` (`86400s`).
  - Um `JwtAuthGuard` global valida o cookie em todas as rotas, liberando apenas rotas explicitamente anotadas com `@Public()`.
  - A validação verifica assinatura, expiração e extrai `userId` do `sub` (nunca confia em `userId` enviado pelo cliente).
- **Armazenamento no cliente:**
  - Cookie de nome `shorter_session` com atributos:
    - `HttpOnly: true` (invisível para JavaScript, mitiga XSS)
    - `Path: /`
    - `MaxAge: 86400` (24 horas)
    - `SameSite: Lax` (permite navegação normal e protege contra CSRF em requisições cross-site `POST`/`DELETE`)
    - `Secure`: `false` no ambiente local HTTP (`COOKIE_SECURE=false`), obrigatório `true` em produção HTTPS.
- **Expiração, renovação e logout:**
  - Expiração fixa em **24 horas** a partir da emissão (sem renovação automática/sliding).
  - Ao vencer, o backend retorna `401 Unauthorized` e o interceptor Angular redireciona o usuário para `/acesso?reason=expired`.
  - Logout limpa o cookie via `Set-Cookie` com `Max-Age=0`.
- **CORS, CSRF e rate limit:**
  - **CORS:** se frontend e backend rodarem na mesma origem via proxy reverso (recomendado em **Q-A01**), CORS fica desnecessário ou restrito; se separados no local, habilitar CORS no NestJS apenas para `FRONTEND_ORIGIN` com `credentials: true`.
  - **CSRF:** mitigado por `SameSite=Lax` + checagem de cabeçalho `Origin`/`Referer` para métodos não seguros (`POST`, `DELETE`) contra `FRONTEND_ORIGIN` *(alternativa com token CSRF explícito em **Q-A04**)*.
  - **Rate limit:** fora do escopo (`project.md` e `architecture.md`).
- **Rotas públicas explícitas:**
  1. `POST /api/v1/auth/register`
  2. `POST /api/v1/auth/login`
  3. `POST /api/v1/auth/logout`
  4. `GET /:slug`
  5. `GET /health`
  *(Todas as demais rotas exigem sessão válida.)*

## 7. Renderização das páginas

| Página | Rota | Estratégia | Motivo |
| --- | --- | --- | --- |
| **Acesso (Entrar / Criar conta)** | `/acesso` (alias `/login`) | CSR (Angular) | Tela interativa com abas e validação reativa; não necessita SSR. |
| **Dashboard** | `/dashboard` | CSR (Angular) | Área autenticada por cookie `HttpOnly` com operações dinâmicas (encurtar, paginar, copiar, excluir). |
| **404 — Link não encontrado** | `GET /:slug` (inexistente) / `/404` / `**` | Híbrido (HTML HTTP 404 no backend em `/:slug` + fallback SPA `/404` e `**`) | Garante status HTTP `404` real no navegador ao acessar link curto quebrado e fallback para rotas SPA inválidas. |
| **500 — Erro no servidor** | `/500` | CSR (Angular) | Exibida pelo interceptor de erro da SPA (e fallback HTML caso erro ocorra fora da SPA no redirecionamento). |
| **Sem conexão (Offline)** | `/offline` | CSR (Angular) | Exibida pelo interceptor quando o navegador está offline ou a API não responde (`status === 0`). |

## 8. Integrações externas

| Serviço | Uso | Cache | Timeout | Se estiver fora do ar |
| --- | --- | --- | --- | --- |
| *Nenhum* | A aplicação não consome APIs ou serviços externos (`architecture.md`). | — | — | — |

## 9. Erros, logs e testes

- **Erros:**
  - `GlobalExceptionFilter` centralizado no NestJS captura todas as exceções.
  - Erros de negócio são lançados como `AppException(status, code, message, fieldErrors?)`; exceções do próprio Nest recebem o `code` pelo status (§5). Nenhum stack trace vai ao cliente.
  - Exceções não tratadas (`500`) geram `errorId` único (`req_` + 10 hex aleatórios, ex.: `req_8f3a2b9c1d`), registram o erro completo no log com esse `errorId` e devolvem apenas `{ status: 500, code: "INTERNAL_ERROR", message, errorId }`.
  - Se a resposta já tiver sido enviada (ex.: erro depois de um redirect), o filtro só encerra a resposta.
  - No frontend, as mensagens exibidas vêm da tradução do `code` (§5). Um `HttpInterceptor` central trata `401 UNAUTHORIZED` (redireciona ao login com aviso de sessão expirada; `INVALID_CREDENTIALS` fica com o formulário de login), erro de rede `status === 0` (tela Sem conexão) e `>= 500` (tela 500 exibindo e permitindo copiar o `errorId`).
- **Logs:**
  - Formato **JSON estruturado** enviado para `stdout` / `stderr` (padrão container-friendly capturado pelo Docker Compose; ver **Q-A08**).
  - Campos mínimos: `timestamp`, `level` (`INFO` | `WARN` | `ERROR`), `context`, `message`, `method`, `path`, `statusCode`, `durationMs`, `errorId` (quando houver), `userId` (quando autenticado, opcional).
  - Níveis conforme `architecture.md`:
    - `INFO`: inicialização, requisições HTTP bem-sucedidas, criação/exclusão de links (sem dados sensíveis).
    - `WARN`: falhas esperadas de autenticação (`401`), conflitos (`409`), validações suspeitas/rotas não encontradas.
    - `ERROR`: exceções não tratadas (`500`), falha de conexão com banco, acompanhadas de `errorId` e stack trace.
  - **Proibição estrita:** nunca registrar `password`, `confirmPassword`, `passwordHash`, cookies (`Set-Cookie` / `Cookie`) ou segredos de ambiente nos logs.
- **Testes:**
  - **Backend — Unitários (`npm test` / Jest):**
    - Validação e normalização de URLs (sem esquema, esquemas proibidos, host sem ponto, bloqueio de URLs do Shorter, limite 2048 chars).
    - Validação de `slug` (tamanho, caracteres, slugs reservados, alfabeto aleatório de 6 chars sem `0/O/1/l/I`).
    - Regras de autenticação (hash/verificação Argon2id, retorno genérico em login inválido, emissão JWT 24h).
    - Regras de posse na exclusão e formatação de erros (`code`, `fieldErrors`, `errorId`).
  - **Backend — Integração / E2E (`npm run test:e2e` / Jest + Supertest + PostgreSQL):**
    - Fluxo completo: `register` → `me` → `POST /links` → `GET /links` (paginação e ordenação DESC) → `GET /:slug` (302 + incremento atômico de `clicks`) → `DELETE /links/:id` → `GET /:slug` (404) → reuso do mesmo `slug` por outro usuário → isolamento de posse (`404` ao tentar excluir link alheio).
  - **Frontend — Unitários (`npm test` / Angular TestBed, executado pelo Vitest):**
    - Formulários reativos de Acesso (Entrar / Criar conta) e Encurtar URL.
    - Guards de rota (`authGuard`, `guestGuard`) e interceptors (`401`, `500`, `0`/offline).
    - Alternância de tema claro/escuro e ação de copiar link.

## 10. Runtime e variáveis de ambiente

- **Containers locais (Docker Compose):**
  - `postgres`: imagem `postgres:16-alpine`, porta interna `5432` (exposta localmente opcionalmente em `5432`), volume nomeado `shorter_pgdata`, healthcheck `pg_isready`.
  - `backend`: imagem multi-stage baseada em `node:22-alpine`, usuário não-root (`node`), porta interna `3000`, executa migrations no entrypoint ou via comando documentado, healthcheck em `/health`.
  - `frontend`: imagem multi-stage (`node:22-alpine` para `ng build` → `nginx:1.27-alpine` para servir estáticos), usuário não-root `nginx`, escutando na porta `8080` do container (porta do host configurável por `FRONTEND_PORT`, padrão `8080` → `8080`).

| Variável | Componente | Obrigatória | Exemplo (local) | Descrição |
| --- | --- | --- | --- | --- |
| `POSTGRES_USER` | postgres | Sim | `postgres` | Usuário bootstrap/admin do container Postgres (usado apenas na inicialização e no script `codebase/postgres/init/01-init-app-user.sh`). |
| `POSTGRES_PASSWORD` | postgres | Sim | `trocar_em_dev_admin` | Senha do usuário bootstrap do Postgres. |
| `POSTGRES_DB` | postgres | Sim | `shorter` | Nome do banco de dados da aplicação. |
| `APP_DB_USER` | postgres / backend | Sim | `shorter_app` | Usuário não-superusuário da aplicação (owner do banco `shorter`), criado pelo script `codebase/postgres/init/01-init-app-user.sh`. |
| `APP_DB_PASSWORD` | postgres / backend | Sim | `trocar_em_dev_app` | Senha do usuário `shorter_app`. |
| `DATABASE_URL` | backend | Sim | `postgresql://shorter_app:trocar_em_dev_app@postgres:5432/shorter?schema=public` | String de conexão usada pelo Prisma com usuário não-superusuário. **Não fica no `.env`:** o `docker-compose.yml` monta a URL a partir de `APP_DB_USER`, `APP_DB_PASSWORD` e `POSTGRES_DB` (por isso a senha deve usar só letras, números, `_` ou `-`). |
| `PORT` | backend | Não (padrão `3000`) | `3000` | Porta HTTP onde o NestJS escuta dentro do container. |
| `NODE_ENV` | backend | Sim | `development` | Ambiente de execução (`development` \| `production` \| `test`). |
| `JWT_SECRET` | backend | Sim | `chave-secreta-local-min-32-chars` | Segredo para assinatura HMAC-SHA256 dos tokens de sessão. |
| `JWT_EXPIRES_IN` | backend | Não (padrão `24h`) | `24h` | Tempo de expiração da sessão. |
| `COOKIE_SECURE` | backend | Sim | `false` | Define flag `Secure` do cookie (`false` em HTTP local, `true` em HTTPS produção). |
| `SHORT_BASE_URL` | backend | Sim | `http://localhost:8080` | URL base pública usada pelo backend para montar `shortUrl`, renderizar `404` e bloquear re-encurtamento do próprio Shorter. |
| `FRONTEND_ORIGIN` | backend | Sim | `http://localhost:8080` | Origem permitida para CORS/validação de origem. |
| `FRONTEND_PORT` | frontend | Não (padrão `8080`) | `8080` | Porta exposta no host pelo Nginx/proxy reverso no `docker-compose.yml`. |
| `PAGE_SIZE_DEFAULT` | backend | Não (padrão `10`) | `10` | Tamanho padrão da página na listagem de links. |
| `ENABLE_SWAGGER` | backend | Não (padrão `true` em dev) | `true` | Habilita ou desabilita `/api/docs`. |
| `LOG_LEVEL` | backend | Não (padrão `info`) | `info` | Nível mínimo de log (`info` \| `warn` \| `error`). |

## 11. Dúvidas, conflitos e riscos

| ID | Descrição | Opções e recomendação | Decisão |
| --- | --- | --- | --- |
| **Q-A01** | **A DEFINIR (`architecture.md`) — Origem única via proxy vs hosts/portas separados:** O frontend (Angular) e o redirecionamento `GET /{slug}` (NestJS) podem rodar atrás de um proxy reverso na mesma origem (`http://localhost:8080`) ou em portas distintas (`4200`/`8080` para SPA e `3000` para API/redirecionamento). | **Opções:**<br>(A) **Mesma origem via Nginx proxy** (`:8080`): Nginx serve `/`, `/acesso`, `/dashboard`, `/404`, `/500`, `/offline` e encaminha `/api/*` e `/:slug` ao NestJS (exige lista de slugs reservados de **Q-04**). Vantagens: URL curta mais limpa (`localhost:8080/abc`), zero problema de cookie cross-port/CORS, igual ao domínio futuro `shorter.app`.<br>(B) **Portas separadas**: Frontend em `:8080` e Backend/Redirecionamento em `:3000`, com CORS e `credentials: true`.<br>**Recomendação:** **(A)** Mesma origem via Nginx proxy no Docker Compose (e configurar `proxy.conf.json` no `ng serve` se rodar fora do Docker), pois elimina atritos de cookie/CORS e replica fielmente a arquitetura do `shorter.app`. | Aprovado (A) em 16/12/2026 |
| **Q-A02** | **Página `404 — Link não encontrado` com status HTTP 404 real:** Quando um visitante acessa `GET /{slug}` inexistente diretamente no navegador, `architecture.md` diz que o backend "responde a página 404 quando o slug não existe", enquanto `layout.md` descreve a tela 404 baseada em `Shorter.html`. Numa SPA pura servida por Nginx, rotas desconhecidas retornam `index.html` com HTTP `200` a menos que haja tratamento. | **Opções:**<br>(A) No endpoint `GET /:slug`, quando não encontrar o slug, o backend responde **HTTP `404`** com HTML estático/template leve fiel ao design da tela 404 do Shorter (incluindo o slug tentado e link `"Criar meu link curto"` para `/acesso`), **ou** se `Accept: application/json` retornar JSON 404 (aplicando o mesmo princípio para HTTP `500` em `GET /:slug`).<br>(B) Backend redireciona (`302`) para `/404?slug=...` na SPA Angular (perde o status HTTP 404 real na URL original).<br>**Recomendação:** **(A)** responder HTTP `404` real pelo backend em `GET /:slug` com página HTML idêntica ao guia de estilo (e também manter rota `/404` e curinga `**` na SPA). | Aprovado (A) em 16/12/2026 |
| **Q-A03** | **A DEFINIR (`architecture.md`) — Formato da sessão (JWT stateless vs sessão no banco):** `architecture.md` deixou aberto entre JWT assinado ou sessão armazenada no PostgreSQL. | **Opções:**<br>(A) **JWT assinado em cookie `HttpOnly` (24h)**: stateless, zero tabela/query extra por requisição, simples.<br>(B) **Tabela `sessions` no PostgreSQL (token opaco em cookie `HttpOnly`)**: permite revogação imediata no servidor ao clicar em "Sair".<br>**Recomendação:** **(A)** JWT em cookie `HttpOnly` para manter o MVP o mais simples possível (no logout o cookie é apagado do navegador); se revogação server-side imediata for requisito de segurança obrigatório, adotar **(B)**. | Aprovado (A) em 16/12/2026 |
| **Q-A04** | **A DEFINIR (`architecture.md`) — Proteção CSRF:** Uso de cookie `HttpOnly` para autenticação exige mitigação de CSRF em `POST` e `DELETE`. | **Opções:**<br>(A) `SameSite=Lax` + validação do header `Origin`/`Referer` (quando presente) contra `FRONTEND_ORIGIN` nas rotas mutáveis.<br>(B) `SameSite=Lax` + padrão Double-Submit CSRF Token (`X-XSRF-TOKEN` lido pelo Angular `HttpClient`).<br>**Recomendação:** **(A)** com mesma origem via proxy (**Q-A01** = A). | Aprovado (A) em 16/12/2026 |
| **Q-A05** | **Confirmação (`project.md`) — Localização do `docker-compose.yml`:** `project.md` lista `./docker-compose.yml` com nota "localização: confirmar no -details". | **Opções:** (A) Manter `./docker-compose.yml` na raiz do repositório; (B) Colocar em `./infra/docker-compose.yml`.<br>**Recomendação:** **(A)** na raiz `./docker-compose.yml`. | Aprovado (A) em 16/12/2026 |
| **Q-A06** | **Escolha de ORM e algoritmo de hash (`architecture.md`):** `architecture.md` pede para definir ORM e algoritmo de hash (Argon2id ou bcrypt). | **Recomendação:** **Prisma + Argon2id**. *(Risco de build no Alpine: `argon2` requer compilação nativa ou pré-compilado musl; garantir `python3/make/g++` no estágio de build na imagem `node:22-alpine`).* | Aprovado em 16/12/2026 |
| **Q-A07** | **A DEFINIR (`architecture.md`) — Documentação da API (Swagger/OpenAPI):** `architecture.md` marcou como `A DEFINIR`. | **Opções:** (A) Incluir `@nestjs/swagger` em `/api/docs` controlado por `ENABLE_SWAGGER=true` em dev; (B) Não incluir Swagger.<br>**Recomendação:** **(A)** incluir em `/api/docs` (com `api` na lista de slugs reservados). | Aprovado (A) em 16/12/2026 |
| **Q-A08** | **A DEFINIR (`architecture.md`) — Destino dos logs:** `architecture.md` marcou o destino dos logs como `A DEFINIR`. | **Opções:** (A) JSON estruturado em `stdout`/`stderr`; (B) `stdout` + arquivo rotacionado em volume.<br>**Recomendação:** **(A)** `stdout`/`stderr` em JSON no local. | Aprovado (A) em 16/12/2026 |
| **Q-A09** | **Risco — Fontes externas offline e `SHORT_BASE_URL` no build do Angular:** `Shorter.html` referencia Google Fonts com fallback/embed; se o container rodar offline, chamadas externas para `fonts.googleapis.com` falham. | **Recomendação:**<br>1. Hospedar **Inter** e **JetBrains Mono** localmente em `frontend/src/assets/fonts/` (ou `@fontsource`).<br>2. `SHORT_BASE_URL` fica restrita ao backend (que devolve `shortUrl` pronta nos endpoints de links), dispensando config runtime no frontend. | Aprovado em 16/12/2026 |
| **Q-A10** | **Risco — Colisão de rotas no Nginx proxy (`GET /:slug` vs rotas da SPA):** Com proxy na mesma origem (**Q-A01**), qualquer path de 1 segmento como `/acesso`, `/dashboard`, `/500` ou `/offline` precisa ser servido pela SPA Angular e **nunca** cair em `GET /:slug` no backend. | **Recomendação:** Configurar explicitamente no `nginx.conf` rotas exatas da SPA (`/`, `/acesso`, `/login`, `/dashboard`, `/404`, `/500`, `/offline`, `/assets/`, `/api/`, `/health`, `/favicon.ico`) antes do fallback para `GET /:slug` no backend **E** bloquear esses nomes na lista de slugs reservados (**Q-04**). | Aprovado em 16/12/2026 |
| **Q-A11** | **Idioma e formato das mensagens de erro da API:** o formato original exigia mensagens PT-BR vindas da API, e o filtro precisava adivinhar e traduzir as mensagens padrão do Nest. | **Decisão:** a API devolve `code` estável + `message` em inglês (só depuração) + `fieldErrors` com códigos; o frontend traduz por constante. Catálogo enxuto (§5); `403` de posse unificado em `404`; paginação inválida normalizada sem erro. As páginas HTML públicas do backend (`404`/`500` de `GET /:slug`) continuam em PT-BR. | Aprovado em 17/12/2026 |
