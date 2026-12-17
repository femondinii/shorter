# Sprint 6: Polimento, acessibilidade e testes E2E

## Objetivo

Consolidar a qualidade de entrega do Shorter com suíte E2E completa contra PostgreSQL real cobrindo `RN-01` a `RN-45`, cobertura completa de testes unitários no frontend, auditoria de acessibilidade e revisão final de textos PT-BR e documentação.

## Escopo

- **Testes E2E (`codebase/backend/test/`):** suíte completa (`Jest` + `Supertest` + PostgreSQL real) cobrindo todas as regras `RN-01` a `RN-45`, incluindo incremento atômico sob requisições concorrentes (`RN-42`), `HEAD` sem incremento, proteção CSRF (`Origin`/`Referer`), cookies `HttpOnly`, unicidade *case-insensitive* de usuário/e-mail vs *case-sensitive* de slug, reuso de slug após exclusão, isolamento de posse (`403`) e paginação.
- **Testes unitários no frontend (`codebase/frontend`):** cobertura dos fluxos faltantes em `Angular TestBed` (componentes compartilhados, formulários, guards, interceptors, tema, fallback de clipboard e telas de erro).
- **Polimento de UX e acessibilidade:** conferência de todos os rótulos e mensagens em PT-BR contra `layout-details.md` e `business-rules-details.md`, verificação de navegação completa por teclado (`Tab`, `Enter`, `Escape` no modal, `:focus-visible`), atributos ARIA (`label` `for`/`id`, `aria-invalid`, `role="alert"`, `role="status"`, `role="tablist"`/`tab`/`aria-selected`, `aria-label` nos botões de ícone) e `@media (prefers-reduced-motion: reduce)`.
- **Documentação final pré-review:** revisão final e sincronização de `README.md`, `.env.example` e dos documentos `*-details.md` com o comportamento efetivamente construído.

## Fora do escopo

- Novas funcionalidades fora de `docs/project.md` (ex.: confirmação de e-mail, admin, desfazer exclusão, rate limit).
- Code review adversarial (Sprint 7) e correções pós-review (Sprint 8).

## Dependências

- Sprint 5 validada e tagueada (`v0.5.0`), com fluxo ponta a ponta completo funcionando no Docker Compose.

## Regras cobertas

- **Validação E2E integral:** `RN-01` a `RN-45` (todas as regras de negócio).

## Entregáveis

1. **Suíte E2E completa passando:** `npm run test:e2e` no backend executa contra PostgreSQL real validando `RN-01` a `RN-45` (incluindo concorrência e isolamento de posse) sem testes pulados ou relaxados.
2. **Suíte unitária completa passando:** `npm test` e `npm run build` verdes no backend e no frontend.
3. **Acessibilidade e fidelidade PT-BR:** Todos os fluxos operáveis apenas por teclado, leitores de tela sinalizados corretamente (`ARIA`), animações respeitando `prefers-reduced-motion` e documentação (`README.md`, `.env.example`, `-details.md`) 100% sincronizada.

## Validação humana

- [ ] Executar `npm test` e `npm run test:e2e` no backend e `npm test` no frontend → todas as suítes passam com zero falhas ou skips.
- [ ] Percorrer toda a aplicação (Acesso → Cadastro → Dashboard → Encurtar → Copiar → Excluir no modal → Sair → Login → Redirecionamento → 404) usando apenas teclado (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`) → foco sempre visível e nenhuma armadilha de teclado.
- [ ] Conferir telas desktop (`1280px`) e mobile (`375px`) em tema escuro e claro → nenhum texto em inglês residual (exceto badges técnicos especificados como `HTTP 404 · Not Found`, `HTTP 500 · Internal Server Error` e `ERR_INTERNET_DISCONNECTED`), nenhum overflow horizontal e contraste legível.
- [ ] Seguir o `README.md` do zero (`docker compose down -v` → `docker compose up --build -d`) → aplicação sobe limpa e funciona ponta a ponta.

**Após a validação: commit, tag `v0.6.0` e push.**
