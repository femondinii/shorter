# Tarefas da Sprint 6: Polimento, acessibilidade e testes E2E

> Cada task tem um resultado verificável e cita arquivo, rota ou regra. O Programador marca cada item ao concluir.

## 1. Testes E2E e Unitários (Backend — `codebase/backend`)

- [ ] Estruturar e completar a suíte E2E em `codebase/backend/test/` (`Supertest` contra PostgreSQL real) cobrindo `RN-01` a `RN-17` (cadastro com `username`/`email` *case-insensitive*, preservação da grafia original no `me`, senha com espaço preservado, login apenas por e-mail sem bloqueio por tentativas, `401` genérico, logout `204`, validação CSRF `Origin`/`Referer`).
- [ ] Cobrir na suíte E2E `RN-18` a `RN-39` (normalização/validação de URL, bloqueio de `javascript:`/`ftp:` e de URLs do Shorter, slugs reservados, `Abc` vs `abc` *case-sensitive*, slug automático 6 chars sem `0/O/1/l/I`, mesma URL com slugs distintos, paginação `page`/`limit` e ordenação DESC, isolamento entre usuários, `403` vs `404` na exclusão física e reuso imediato do slug excluído).
- [ ] Cobrir na suíte E2E `RN-40` a `RN-45` (redirecionamento público `302` com `Cache-Control: no-store`, incremento atômico sob múltiplas requisições simultâneas `Promise.all`, `HEAD /:slug` sem incrementar cliques e resposta HTTP `404` HTML/JSON para slug inexistente ou excluído).

## 2. Polimento, Acessibilidade e Testes (Frontend — `codebase/frontend`)

- [ ] Auditar e corrigir acessibilidade em todas as telas e componentes compartilhados (`layout-details.md` §4): associação `label` (`for`/`id`), `aria-invalid`, `role="alert"` em erros, `role="status"` em avisos/toasts, `role="tablist"`/`role="tab"`/`aria-selected` nas abas do Acesso, `aria-label` descritivo nos botões de ícone (olho senha, tema, sair, copiar, excluir com slug), `:focus-visible` com `var(--ring)` e fechamento do modal com `Escape` + retorno de foco.
- [ ] Conferir todos os textos visíveis, placeholders, tooltips e mensagens de erro da interface contra `business-rules-details.md` e `layout-details.md` (100% PT-BR conforme especificado) e verificar `@media (prefers-reduced-motion: reduce)` em todas as animações.
- [ ] Completar cobertura de testes unitários no frontend (`Angular TestBed`) garantindo execução limpa de todos os componentes (`AuthPageComponent`, `DashboardComponent`, `NotFoundPageComponent`, `ServerErrorPageComponent`, `OfflinePageComponent`, `ConfirmDeleteModalComponent`, `PaginationComponent`), guards, interceptors e serviços.

## 3. Infra e Documentação

- [ ] Conferir `README.md` na raiz (pré-requisitos, configuração do `.env` a partir do `.env.example`, subida com `docker compose up --build -d`, comandos de testes unitários/E2E, backup/restauração local conforme `infra-devops-details.md` §3 e URL do `/api/docs`).
- [ ] Conferir `.env.example` e todos os documentos `docs/specification/*-details.md` garantindo que reflitam 100% do código construído.

## 4. Testes

- [ ] Executar `npm test`, `npm run test:e2e` e `npm run build` em `codebase/backend`, e `npm test` e `npm run build` em `codebase/frontend`, todos passando sem falhas ou testes pulados.
- [ ] Validar subida limpa com `docker compose down -v` seguido de `docker compose up --build -d` e teste completo dos fluxos principais no navegador.

## 5. Finalização

- [ ] Build e testes passando: comandos acima executados e saídas registradas no log.
- [ ] `-details`, `README.md` e `.env.example` atualizados.
- [ ] `docs/tech-debts.md` atualizado: novos registrados, resolvidos baixados.
- [ ] `docs/planning/sprint6_logs.md` preenchido com resultados dos testes, auditoria de acessibilidade e roteiro de validação humana.
