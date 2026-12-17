# Tarefas da Sprint 4: Encurtamento, listagem paginada e exclusão de links

> Cada task tem um resultado verificável e cita arquivo, rota ou regra. O Programador marca cada item ao concluir.

## 1. Backend (`codebase/backend/src/modules/links/`)

- [ ] Implementar utilitário de validação e normalização de URL em `codebase/backend/src/modules/links/` garantindo: `trim`, campo obrigatório (`"Cole uma URL para encurtar."`), adição de `https://` apenas quando não houver esquema explícito (`RN-18`), rejeição imediata de esquemas diferentes de `http:`/`https:` (`RN-19`), limite `2048` chars, ausência de espaços internos, `hostname` com ao menos um `.` válido (`RN-20`) e bloqueio do host de `SHORT_BASE_URL`, `shorter.app` e `www.shorter.app` com `"Esse já é um link do Shorter — não dá para encurtar de novo."` (`RN-21`).
- [ ] Implementar validação e geração de `slug`: regex `^[a-zA-Z0-9_-]{3,32}$` (`RN-22`), bloqueio da lista completa de slugs reservados (`acesso`, `login`, `cadastro`, `dashboard`, `api`, `health`, `healthz`, `assets`, `404`, `500`, `offline`, `favicon.ico`, `robots.txt`), preservação *case-sensitive* (`RN-23`) e gerador com `crypto.randomInt` de 6 caracteres sobre o alfabeto de 57 chars sem `0/O/1/l/I` (`RN-24`).
- [ ] Implementar `POST /api/v1/links`: aceitar `{ url, slug? }` do `@CurrentUser()`, permitir repetição da mesma `originalUrl` com slugs distintos (`RN-26`), iniciar com `clicks = 0` (`RN-25`), tratar `P2002` retornando `409` (`"O apelido “{slug}” já está em uso. Escolha outro."`, `fieldErrors.slug`) quando slug foi informado ou sortear novo slug (até 5 tentativas) quando omitido, e retornar `201 Created` com `shortUrl` montada a partir de `SHORT_BASE_URL`.
- [ ] Implementar `GET /api/v1/links`: validar query params `page` (int `>= 1`, padrão `1`) e `limit` (int `1..50`, padrão `PAGE_SIZE_DEFAULT`), filtrar por `userId: currentUser.id` (`RN-27`), ordenar por `createdAt DESC, id DESC` (`RN-28`) e retornar `{ items, meta: { total, page, limit, totalPages } }` (`RN-29`).
- [ ] Implementar `DELETE /api/v1/links/:id`: validar UUID (`400` se inválido), buscar link por `id` (`404` se inexistente), validar `link.userId === currentUser.id` (`403 Forbidden` se diferente, `RN-36`) e executar `DELETE` físico filtrando `id` e `userId` (`204 No Content`, `RN-37`, `RN-38`).

## 2. Frontend (`codebase/frontend`)

- [ ] Implementar `LinksService` em `codebase/frontend/src/app/core/services/links.service.ts` para `createLink`, `listLinks(page, limit)` e `deleteLink(id)`, removendo o serviço simulado temporário da Sprint 2.
- [ ] Integrar criação de link no `DashboardComponent`: desabilitar botão durante envio (`"Encurtando…"`), exibir `fieldErrors.url` ou `fieldErrors.slug` no rodapé do card, limpar formulário após `201`, navegar para página `1` (se em outra) e aplicar `.is-new` por `1800ms` no topo da lista.
- [ ] Integrar listagem paginada e estado vazio no `DashboardComponent`: exibir host sem protocolo (`Q-L07`), formatar cliques em `pt-BR`, formatar data relativa (`"agora mesmo"`, `"há 5 min"`, `"há 2 h"`, `"ontem"`, `"há 3 dias"`, `"há 1 mês"`) com tooltip completo, atualizar contador `"{N} link ativo"` / `"{N} links ativos"` (`RN-31`), exibir estado vazio quando `total === 0` (`RN-32`) e conectar `PaginationComponent` (`RN-29`).
- [ ] Integrar cópia no `DashboardComponent`: gravar `{shortUrl}` completa no clipboard (`RN-33`) mantendo cliques inalterados (`RN-34`), exibir `"Copiado!"` por `2000ms`, e tratar erro/negação de permissão de clipboard com fallback ou aviso discreto sem marcar falso sucesso (`RN-35`).
- [ ] Integrar exclusão no `DashboardComponent`: confirmar no `ConfirmDeleteModalComponent`, chamar `DELETE /api/v1/links/:id`, exibir toast `"Link /{slug} excluído"` (3s, sem `"Desfazer"`), recarregar página anterior se apagar o único item de página `> 1` (`RN-39`) e resincronizar listagem sem erro fatal caso a API devolva `404`.

## 3. Infra

- [ ] Confirmar funcionamento das chamadas autenticadas `POST /api/v1/links`, `GET /api/v1/links` e `DELETE /api/v1/links/:id` através do proxy Nginx (`http://localhost:8080/api/v1/links`) e leitura correta de `SHORT_BASE_URL` e `PAGE_SIZE_DEFAULT` no `.env`.

## 4. Testes

- [ ] Escrever testes unitários no backend cobrindo: normalização/validação de URL (`RN-18`..`RN-21`), validação de slug/reservados/alfabeto sem `0/O/1/l/I` (`RN-22`..`RN-24`), reintentativa em colisão `P2002` no slug automático, ordenação/paginação (`RN-27`..`RN-29`) e posse `403` vs `404` na exclusão (`RN-36`..`RN-38`).
- [ ] Escrever testes unitários no frontend cobrindo `LinksService`, formatação de data relativa/host sem protocolo, fallback de falha no clipboard (`RN-35`) e ajuste de página após exclusão do último item (`RN-39`).

## 5. Finalização

- [ ] Build e testes passando: `npm test` e `npm run build` em `codebase/backend` e `codebase/frontend`, além de validação via `docker compose up --build -d`.
- [ ] `-details`, `README.md` e `.env.example` conferidos com o implementado.
- [ ] `docs/tech-debts.md` atualizado (dar baixa no mock temporário de links removido).
- [ ] `docs/planning/sprint4_logs.md` preenchido com arquivos alterados, saída dos testes e roteiro de validação humana.
