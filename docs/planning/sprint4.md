# Sprint 4: Encurtamento, listagem paginada e exclusão de links

## Objetivo

Implementar o núcleo funcional do produto no backend e integrá-lo ao Dashboard no frontend: criar links curtos com slug próprio ou gerado, listar links paginados por usuário, copiar URL curta completa e excluir links definitivamente.

## Escopo

- **Backend (`codebase/backend`, módulo `links`):**
  - `POST /api/v1/links`: normalização e validação de URL (`trim`, prefixo `https://` quando sem esquema, recusa de esquemas diferentes de `http`/`https`, limite `2048` chars, sem espaços internos, host válido com ponto, bloqueio de URLs do próprio Shorter `SHORT_BASE_URL` / `shorter.app` / `www.shorter.app`), validação de slug opcional (`^[a-zA-Z0-9_-]{3,32}$`, lista explícita de slugs reservados, unicidade global *case-sensitive* com `409`), geração automática de 6 chars via `crypto.randomInt` no alfabeto de 57 caracteres sem `0/O/1/l/I` (até 5 tentativas em caso de `P2002`), `clicks = 0` e permissão de mesma URL original com slugs diferentes.
  - `GET /api/v1/links`: paginação (`page >= 1`, `limit` 1..50, padrão `PAGE_SIZE_DEFAULT=10`), filtro exclusivo por `userId` da sessão, ordenação `created_at DESC, id DESC`, retorno `{ items, meta }`.
  - `DELETE /api/v1/links/:id`: validação de UUID (`400`), verificação de existência (`404`) e posse (`403` se pertencer a outro usuário), exclusão física liberando o slug imediatamente (`204 No Content`).
- **Frontend (`codebase/frontend`):**
  - `LinksService` substituindo definitivamente os dados simulados em memória.
  - Integração do formulário `"Encurte um novo link"` (loading, erros de campo `400`/`409`, destaque `.is-new` por `1800ms`, retorno à página 1 e incremento do contador global).
  - Listagem paginada no Dashboard com formatação `pt-BR` de cliques, data relativa + `title` completo, exibição do host sem protocolo (`Q-L07`), cópia da `shortUrl` completa para clipboard com fallback seguro (`RN-35`), modal `"Excluir link?"` + toast curto (`"Link /{slug} excluído"` sem `"Desfazer"`), ajuste automático para a página anterior ao excluir o último item de uma página `> 1` (`RN-39`) e sincronização graciosa em `404` ao excluir link já removido.

## Fora do escopo

- Redirecionamento público `GET /:slug`, incremento de cliques e página HTML `404` do backend (Sprint 5).
- `LoggingInterceptor` JSON estruturado, Swagger `/api/docs` e interceptor Angular de `/500` e `/offline` (Sprint 5).

## Dependências

- Sprint 3 validada e tagueada (`v0.3.0`), com autenticação JWT via cookie `HttpOnly` e tabela `links` migrada no PostgreSQL.

## Regras cobertas

- **Encurtar URL:** `RN-18`, `RN-19`, `RN-20`, `RN-21`, `RN-22`, `RN-23`, `RN-24`, `RN-25`, `RN-26`.
- **Listar links no Dashboard:** `RN-27`, `RN-28`, `RN-29`, `RN-30`, `RN-31`, `RN-32`.
- **Copiar link curto:** `RN-33`, `RN-34`, `RN-35`.
- **Excluir link:** `RN-36`, `RN-37`, `RN-38`, `RN-39`.

## Entregáveis

1. **Encurtamento validado e seguro:** Usuário autenticado encurta URLs com ou sem esquema (`exemplo.com/artigo`), vê bloqueio de `javascript:`/`ftp:` e de URLs do próprio Shorter, e recebe slug aleatório de 6 chars sem `0/O/1/l/I` ou usa slug customizado *case-sensitive* (`RN-18` a `RN-26`).
2. **Listagem isolada e paginada:** Usuário vê apenas seus próprios links ordenados do mais novo ao mais antigo, 10 por página, com contador global e estado vazio quando zerado (`RN-27` a `RN-32`).
3. **Cópia e exclusão definitiva:** Botão **Copiar** grava `{SHORT_BASE_URL}/{slug}` no clipboard sem alterar cliques; botão **Excluir** exige confirmação no modal, remove do banco validando posse (`403` para terceiros) e libera o slug imediatamente (`RN-33` a `RN-39`).

## Validação humana

- [ ] No Dashboard autenticado, encurtar `exemplo.com/artigo` sem slug → cria `https://exemplo.com/artigo` com slug de 6 chars (sem `0`, `O`, `1`, `l`, `I`), aparece no topo com `0 cliques` e destaque `.is-new`.
- [ ] Tentar encurtar `javascript:alert(1)` e `http://localhost:8080/abc` → ambos recusados com erro no campo URL (`"Isso não parece uma URL válida..."` e `"Esse já é um link do Shorter — não dá para encurtar de novo."`).
- [ ] Tentar criar slug reservado (`dashboard`, `api`, `login`) → recusado com erro `400`; criar `Promo` (Usuário A) e tentar `Promo` (Usuário B) → `409` `"O apelido “Promo” já está em uso. Escolha outro."`, mas `promo` é aceito (*case-sensitive*).
- [ ] Criar mais de 10 links → paginação aparece com `Página 1 de 2` e contador global correto; entrar com Usuário B → não vê links do Usuário A; tentar `DELETE /api/v1/links/{id_de_A}` como Usuário B → retorna `403 Forbidden`.
- [ ] Clicar em **Copiar** → URL curta completa é copiada e botão exibe `"Copiado!"` por ~2s sem mudar cliques; excluir o único item da página 2 → retorna automaticamente para a página 1 e libera o slug para novo uso.

**Após a validação: commit, tag `v0.4.0` e push.**
