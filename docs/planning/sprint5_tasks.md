# Tarefas da Sprint 5: Redirecionamento, contagem de cliques e observabilidade

> Cada task tem um resultado verificável e cita arquivo, rota ou regra. O Programador marca cada item ao concluir.

## 1. Backend (`codebase/backend`)

- [ ] Implementar `StructuredLogger` em `codebase/backend/src/common/logger/` emitindo JSON para `stdout`/`stderr` (`timestamp`, `level`, `context`, `message`, `method`, `path`, `statusCode`, `durationMs`, `errorId?`, `userId?`), respeitando `LOG_LEVEL` e filtrando estritamente `password`, `confirmPassword`, `passwordHash`, `Cookie`, `Set-Cookie` e segredos (`architecture-details.md` §9).
- [ ] Implementar `LoggingInterceptor` em `codebase/backend/src/common/interceptors/logging.interceptor.ts` e integrar o `StructuredLogger` ao `GlobalExceptionFilter` garantindo que todo `500` registre stack trace + `errorId` no log e devolva apenas o `errorId` ao cliente.
- [ ] Configurar `@nestjs/swagger` em `codebase/backend/src/main.ts` montando `/api/docs` apenas quando `ENABLE_SWAGGER=true` (`Q-A07`) e documentando DTOs e respostas dos endpoints `/api/v1/*` e `/health`.
- [ ] Implementar módulo `redirect` (`codebase/backend/src/modules/redirect/`) com rota `@Public()` `GET /:slug`:
  - Validar formato de slug (se inválido ou não encontrado no banco, responder `404`, `RN-45`).
  - Incrementar `clicks` atomicamente (`UPDATE links SET clicks = clicks + 1 WHERE slug = $1 RETURNING original_url` ou equivalente atômico no Prisma capturando `P2025`) **apenas** em requisições `GET`, nunca em `HEAD` (`RN-40`, `RN-41`, `RN-42`).
  - Responder `302 Found` com `Location: {originalUrl}`, `Cache-Control: no-store, no-cache, must-revalidate` e `Pragma: no-cache` (`RN-44`).
- [ ] Implementar renderização HTML pública para respostas `404` e `500` em `GET /:slug`:
  - `404`: status HTTP `404`, visual idêntico ao `layout-details.md` §3.3 (`{host}/{slug}` riscado, botão `"Criar meu link curto"` → `/acesso`, script inline lendo `shorter_theme` do `localStorage` conforme `Q-L04`), ou JSON `404` se `Accept: application/json` (`Q-A02`, `RN-45`).
  - `500`: status HTTP `500`, visual idêntico ao `layout-details.md` §3.4 exibindo `errorId` gerado e botão `"Voltar ao início"`, ou JSON `500` se `Accept: application/json`.

## 2. Frontend (`codebase/frontend`)

- [ ] Implementar `errorInterceptor` em `codebase/frontend/src/app/core/interceptors/` redirecionando respostas `>= 500` para `/500` (passando `errorId` para exibição/cópia) e erros `status === 0` (ou `navigator.onLine === false`) para `/offline` (preservando rota de origem).
- [ ] Conectar ações reais nas telas `ServerErrorPageComponent` (`/500` com `"Tentar novamente"` testando `GET /health` e voltando à rota anterior) e `OfflinePageComponent` (`/offline` com listener `window.online` + `GET /health` e contador de tentativas em `"Tentar reconectar"`).
- [ ] Adicionar listener de retorno de foco (`window.focus` / `visibilitychange`) no `DashboardComponent` para recarregar a página atual da lista quando o usuário abre um link curto em nova aba e retorna ao Dashboard (`RN-43`).

## 3. Infra

- [ ] Revisar `codebase/frontend/nginx.conf` garantindo proxy de `/api/docs` para `backend:3000` e encaminhamento correto de `GET`/`HEAD` `/:slug` ao backend preservando status `302`, `404` e `500` sem fallback da SPA.

## 4. Testes

- [ ] Escrever testes unitários/integração no backend cobrindo: redirecionamento `302` + headers `Cache-Control` (`RN-44`), busca *case-sensitive* `Abc` vs `abc` (`RN-41`), `HEAD /:slug` não incrementando cliques (`RN-42`), HTML `404` com slug riscado (`RN-45`), máscara de segredos/senhas/cookies no `StructuredLogger` e geração de `errorId` em `500`.
- [ ] Escrever testes unitários no frontend cobrindo `errorInterceptor` (`500` com `errorId` e `0` → `/offline`), reconexão via `GET /health` no `OfflinePageComponent` e refresh de cliques no retorno de foco do `DashboardComponent`.

## 5. Finalização

- [ ] Build e testes passando: `npm test` e `npm run build` em `codebase/backend` e `codebase/frontend`, além de validação ponta a ponta no `docker compose up --build -d`.
- [ ] `-details`, `README.md` e `.env.example` atualizados (incluindo instruções de acesso ao `/api/docs`).
- [ ] `docs/tech-debts.md` atualizado: novos registrados, resolvidos baixados.
- [ ] `docs/planning/sprint5_logs.md` preenchido com arquivos alterados, saída de build/testes e roteiro de validação humana.
