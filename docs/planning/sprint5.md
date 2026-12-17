# Sprint 5: Redirecionamento, contagem de cliques e observabilidade

## Objetivo

Completar o fluxo ponta a ponta do Shorter com redirecionamento público `GET /:slug`, incremento atômico de cliques, página HTML `404` / `500` servida pelo backend, logs JSON estruturados, Swagger em desenvolvimento e integração real das telas `/500` e `/offline` no Angular.

## Escopo

- **Backend (`codebase/backend`):**
  - Módulo `redirect` (`GET /:slug` anotado com `@Public()`): busca exata *case-sensitive* pelo slug, incremento atômico no banco (`clicks = clicks + 1`) sem incrementar em requisições `HEAD`, resposta `302 Found` com `Location: {originalUrl}`, `Cache-Control: no-store, no-cache, must-revalidate` e `Pragma: no-cache`.
  - Respostas HTML públicas do backend para `GET /:slug`: HTTP `404` com página fiel ao layout **"404 — Link não encontrado"** (exibindo `{host}/{slug}` riscado, link `"Criar meu link curto"` para `/acesso` e leitura de `shorter_theme` do `localStorage` conforme `Q-L04`, ou JSON 404 se `Accept: application/json`) e HTTP `500` com página **"500 — Erro no servidor"** exibindo `errorId` (ou JSON 500 se `Accept: application/json`).
  - Observabilidade: `Logger` JSON estruturado em `stdout`/`stderr` (`timestamp`, `level`, `context`, `message`, `method`, `path`, `statusCode`, `durationMs`, `errorId?`, `userId?`) respeitando `LOG_LEVEL` e garantindo proibição estrita de logar senhas, hashes, cookies ou segredos; `LoggingInterceptor` registrando requisições e consolidando correlação com `GlobalExceptionFilter`.
  - Documentação OpenAPI/Swagger (`@nestjs/swagger`) exposta em `/api/docs` quando `ENABLE_SWAGGER=true` (`Q-A07`).
- **Frontend (`codebase/frontend`):**
  - `errorInterceptor`: redirecionar respostas `>= 500` para `/500` (passando `errorId`) e falhas de rede `status === 0` / offline para `/offline` (com listener `window.online` + ping em `GET /health` para retorno automático à rota de origem).
  - Atualização da listagem no Dashboard ao retornar o foco à aba depois de abrir um link curto em nova aba (`RN-43`).
- **Infra (`nginx.conf`):**
  - Garantir roteamento de `/api/docs` para o backend e passagem limpa de `GET /:slug` (incluindo `HEAD` e status `302`/`404`/`500` vindos do NestJS sem interceptação indevida).

## Fora do escopo

- Cobertura E2E completa de regressão de todas as 45 RNs e auditoria final de acessibilidade (Sprint 6).
- Code review adversarial e hardening (Sprints 7 e 8).

## Dependências

- Sprint 4 validada e tagueada (`v0.4.0`), com links sendo criados, listados e excluídos no PostgreSQL.

## Regras cobertas

- **Redirecionamento e contagem de cliques:** `RN-40`, `RN-41`, `RN-42`, `RN-43`, `RN-44`, `RN-45`.

## Entregáveis

1. **Redirecionamento e contagem atômica:** Qualquer visitante (anônimo ou autenticado) acessa `http://localhost:8080/{slug}`, recebe `302 Found` com `Cache-Control: no-store` para a URL original, e `clicks` sobe em `+1` no banco sem condição de corrida (e sem contar em `HEAD`) (`RN-40` a `RN-44`).
2. **404 real e atualização no Dashboard:** Acessar slug inexistente ou recém-excluído retorna HTTP `404` real com a página `"Link não encontrado"` exibindo o slug tentado; clicar no link curto dentro do Dashboard abre em nova aba e atualiza os cliques ao voltar o foco (`RN-43`, `RN-45`).
3. **Observabilidade e falhas:** `docker compose logs backend` exibe logs JSON estruturados sem dados sensíveis, `/api/docs` publica o contrato OpenAPI quando `ENABLE_SWAGGER=true`, e falhas `500` / perda de rede direcionam a SPA para `/500` (com `errorId`) e `/offline` (com reconexão).

## Validação humana

- [ ] Em aba anônima (sem login), acessar `http://localhost:8080/{slug}` criado no Dashboard → redireciona (HTTP `302` + `Cache-Control: no-store` no DevTools Network) para a URL original e incrementa `+1` clique no Dashboard.
- [ ] Clicar no link curto dentro do card do Dashboard → abre em nova aba, redireciona e, ao voltar para a aba do Dashboard, a contagem de cliques aparece atualizada.
- [ ] Acessar `http://localhost:8080/{SLUG_COM_CAIXA_TROCADA}` (ex.: `/abc` quando existe `/Abc`) ou um slug excluído → navegador recebe HTTP `404` real exibindo a página `"Link não encontrado"` com o slug riscado e respeitando o tema salvo; clicar em `"Criar meu link curto"` leva a `/acesso`.
- [ ] Executar `curl -I http://localhost:8080/{slug}` (`HEAD`) → não incrementa o contador de cliques.
- [ ] Simular backend offline (`docker compose stop backend`) e tentar uma ação no Dashboard → SPA vai para `/offline`; religar o backend e clicar em `"Tentar reconectar"` (ou aguardar retorno) → volta ao Dashboard. Inspecionar `docker compose logs backend` → JSON estruturado sem senhas, hashes nem cookies.

**Após a validação: commit, tag `v0.5.0` e push.**
