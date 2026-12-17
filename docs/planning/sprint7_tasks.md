# Tarefas da Sprint 7: Code review adversarial

> Esta sprint é executada pelo agente **Planejador** (em sessão nova, conforme `docs/prompts.md` etapa 6). **Não alterar código-fonte durante esta sprint.**

## 1. Preparação e Leitura de Contexto

- [ ] Ler `docs/project.md`, todas as especificações `docs/specification/*-details.md` e os logs `docs/planning/sprint1_logs.md` a `sprint6_logs.md`.
- [ ] Registrar em `docs/code-review.md` a data do review e a tag/commit revisado (`v0.6.0` ou commit correspondente).

## 2. Auditoria de Segurança e Infraestrutura

- [ ] **Autenticação e sessão:** verificar emissão, assinatura, expiração `24h`, flags do cookie `shorter_session` (`HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure`), `JwtAuthGuard` global, logout e mitigação CSRF (`Origin`/`Referer`) em `codebase/backend/`.
- [ ] **Autorização e posse:** confirmar que `userId` nunca vem do corpo/query e que `GET /api/v1/links` e `DELETE /api/v1/links/:id` validam posse no servidor (`403` para link de terceiro).
- [ ] **Validação de entradas e XSS:** tentar burlar normalização de URL (`javascript:`, `data:`, URLs do Shorter com variações de caixa/porta/subdomínio, >2048 chars), validação de slug (reservados, regex, *case-sensitivity*) e renderização HTML `404`/`500` do backend (risco de XSS via `{slug}` ou `{host}`).
- [ ] **Segredos e containers:** inspecionar código, logs (`StructuredLogger`), `.env.example`, histórico Git e Dockerfiles/Nginx (`shorter_app` sem superusuário, processos não-root `node`/`nginx`, portas expostas).

## 3. Auditoria de Integridade, Concorrência e Performance

- [ ] **Integridade e concorrência:** auditar incremento atômico `clicks = clicks + 1`, `HEAD /:slug`, tratamento de `P2002` em cadastro e geração de slug aleatório, e comportamento em exclusão dupla (`404` sem `500`).
- [ ] **Performance e banco:** verificar índices (`LOWER(email)`, `LOWER(username)`, `slug` `COLLATE "C"`, `links_user_created_idx`), paginação (`limit` máx. `50`), ausência de N+1 e tratamento de erros inesperados (`errorId`).

## 4. Auditoria de Interface e Aderência à Spec

- [ ] **Frontend e mobile:** auditar `codebase/frontend/` quanto a estados de loading/vazio/erro, fallback de clipboard, interceptors `401`/`500`/`0`, acessibilidade, mobile `<= 720px` e `<= 640px`, e ausência dos itens fora do escopo (`Q-L06`).
- [ ] **Aderência total:** checar item a item a cobertura e o comportamento exato de `RN-01` a `RN-45`.

## 5. Finalização

- [ ] Consolidar todos os achados em `docs/code-review.md` com arquivo, gravidade, cenário de falha e recomendação, definindo a conclusão (`apto para produção` | `requer hardening`).
- [ ] Confirmar que nenhum arquivo de código (`codebase/`, `docker-compose.yml`, etc.) foi alterado.
- [ ] Preencher `docs/planning/sprint7_logs.md` listando o resumo dos achados e orientando o humano a aprovar os `CR-XX` para gerar a Sprint 8 (Hardening, etapa 7 de `docs/prompts.md`).
