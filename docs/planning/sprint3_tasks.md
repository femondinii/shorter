# Tarefas da Sprint 3: Autenticação e gestão de sessão

> Cada task tem um resultado verificável e cita arquivo, rota ou regra. O Programador marca cada item ao concluir.

## 1. Backend (`codebase/backend`)

- [ ] Criar decorators `@Public()` e `@CurrentUser()` em `codebase/backend/src/common/decorators/`.
- [ ] Implementar `JwtAuthGuard` global em `codebase/backend/src/common/guards/jwt-auth.guard.ts` extraindo o JWT do cookie `shorter_session`, validando assinatura HS256/expiração, conferindo existência do usuário no banco e liberando apenas rotas com `@Public()` (`RN-14`, `RN-16`).
- [ ] Implementar validação CSRF de `Origin`/`Referer` contra `FRONTEND_ORIGIN` para requisições mutáveis (`POST`, `DELETE`) conforme `architecture-details.md` §6 e `Q-A04`.
- [ ] Criar DTOs e serviço do módulo `auth` (`codebase/backend/src/modules/auth/`) com validações exatas e mensagens PT-BR de `business-rules-details.md` §3.1–3.2:
  - `RegisterDto`: `username` (`trim`, `^[a-zA-Z0-9_.-]{3,24}$`, `RN-01`), `email` (`trim`, formato e-mail, máx. 255, `RN-03`), `password` (sem `trim`, mín. 8, máx. 128, `RN-05`), `confirmPassword` (igual a `password`, `RN-06`).
  - `LoginDto`: `email` (`trim`, formato válido, `RN-09`, `RN-10`) e `password` (obrigatória).
- [ ] Implementar `POST /api/v1/auth/register` (`@Public()`): normalizar `email` em lowercase para persistência mantendo `username` original (`RN-02`, `RN-04`), gerar hash `Argon2id`, tratar erro Prisma `P2002` retornando `409` com `fieldErrors.username` ou `fieldErrors.email`, emitir JWT `24h` em cookie `shorter_session` e retornar `201 Created` (`RN-07`, `RN-08`).
- [ ] Implementar `POST /api/v1/auth/login` (`@Public()`): buscar por `LOWER(email)` (`RN-10`), verificar senha com `Argon2id` (executando verificação dummy caso usuário não exista), retornar `401` genérico `"E-mail ou senha incorretos"` sem `fieldErrors` e sem bloqueio (`RN-11`, `RN-12`), ou emitir cookie `shorter_session` (`24h`) com `200 OK` (`RN-13`).
- [ ] Implementar `POST /api/v1/auth/logout` (`@Public()`) retornando `204 No Content` idempotente e limpando o cookie `shorter_session` (`Max-Age=0`) (`RN-17`).
- [ ] Implementar `GET /api/v1/auth/me` retornando `200 OK` com `{ user: { id, username, email } }` do `@CurrentUser()` (`RN-08`, `RN-14`).

## 2. Frontend (`codebase/frontend`)

- [ ] Implementar `AuthService` em `codebase/frontend/src/app/core/services/auth.service.ts` integrando `register`, `login`, `logout` e `me` (bootstrap de sessão) com estado reativo em memória (sem tokens em `localStorage`/`sessionStorage`).
- [ ] Implementar `credentialsInterceptor` em `codebase/frontend/src/app/core/interceptors/` garantindo `withCredentials: true` e tratando respostas `401` em rotas autenticadas para limpar sessão e navegar para `/acesso?reason=expired` (`RN-16`).
- [ ] Implementar `authGuard` e `guestGuard` em `codebase/frontend/src/app/core/guards/` protegendo `/dashboard` e redirecionando usuários já autenticados de `/acesso` para `/dashboard` (`RN-14`, `RN-15`).
- [ ] Conectar `AuthPageComponent` às chamadas reais de `AuthService`, exibindo erros `400`/`409` por campo (`fieldErrors`), erro `401` no alerta do topo (`"E-mail ou senha incorretos"`) e alerta fixo em `?reason=expired` (`"Sua sessão expirou. Entre novamente."`).
- [ ] Conectar o cabeçalho do `DashboardComponent` ao usuário real (`"Olá, {username}"`) e ao botão **Sair** (`POST /api/v1/auth/logout` → `/acesso`, `RN-17`).

## 3. Infra

- [ ] Confirmar funcionamento do proxy Nginx (`nginx.conf`) encaminhando `/api/v1/auth/*` com cabeçalhos `Host`, `Origin`, `Referer` e `Set-Cookie`/`Cookie` preservados na mesma origem (`http://localhost:8080`).

## 4. Testes

- [ ] Escrever testes unitários no backend cobrindo: regras de validação de `RegisterDto`/`LoginDto` (incluindo preservação de espaços na senha `RN-05`), hash/verificação `Argon2id`, unicidade *case-insensitive* de `username`/`email`, retorno genérico `401` e emissão/validação de JWT `24h`.
- [ ] Escrever testes de integração/E2E (`Supertest` + Postgres) cobrindo `register` → `me` → `logout` → `me (401)` → `login` → conflito `409` (`Joao` vs `joao` e `Ana@ex.com` vs `ana@ex.com`).
- [ ] Escrever testes unitários no frontend cobrindo `AuthService`, `authGuard`, `guestGuard` e redirecionamento `401` para `/acesso?reason=expired` no interceptor.

## 5. Finalização

- [ ] Build e testes passando: `npm test`, `npm run test:e2e` (ou suíte de integração auth) e `npm run build` em `codebase/backend` e `codebase/frontend`, além de validação no `docker compose up --build -d`.
- [ ] `-details`, `README.md` e `.env.example` conferidos com o implementado.
- [ ] `docs/tech-debts.md` atualizado (dar baixa no mock temporário de autenticação removido).
- [ ] `docs/planning/sprint3_logs.md` preenchido com arquivos alterados, saída de build/testes e roteiro de validação humana.
