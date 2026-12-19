# Planejamento - Shorter

Fases de entrega, com validação humana ao fim de cada uma.

**Importante:** após a validação de cada sprint, faça commit, tag (`v0.X.0`) e push.

## Visão geral

| Sprint | Nome | Regras cobertas | Status |
| --- | --- | --- | --- |
| 1 | Setup inicial e ambiente Docker | — | Concluída (v0.1.0) |
| 2 | Interface e telas (Acesso, Dashboard e Erros) | — (protótipo visual e fluxos de UI) | Concluída (v0.2.0) |
| 3 | Autenticação e gestão de sessão | RN-01 a RN-17 | Planejada |
| 4 | Encurtamento, listagem paginada e exclusão de links | RN-18 a RN-39 | Planejada |
| 5 | Redirecionamento, contagem de cliques e observabilidade | RN-40 a RN-45 | Planejada |
| 6 | Polimento, acessibilidade e testes E2E | RN-01 a RN-45 (validação completa) | Planejada |
| 7 | Code review adversarial | — (auditoria de RN-01 a RN-45) | Planejada |
| 8 | Hardening (criada após aprovação dos achados da Sprint 7) | Achados aprovados do review | Planejada |

## Sprints

1. **Setup inicial e ambiente Docker:** estrutura do código (`codebase/backend`, `codebase/frontend`), `.env.example`, `.gitignore`, `.gitattributes` (`eol=lf`), `docker-compose.yml`, script `init.sql` (usuário não-superusuário `shorter_app`), Prisma schema + migration inicial (`users` e `links`), validação de variáveis de ambiente (`zod`), base do `GlobalExceptionFilter` (formato padrão de erro em PT-BR com `fieldErrors` e `errorId`), endpoint `GET /health` no NestJS, Nginx proxy reverso não-root (`:8080`) e shell Angular com fontes locais e tema escuro/claro.
    - **Entregável:** ambiente completo sobe com `docker compose up --build -d`, migration aplicada no Postgres, `GET http://localhost:8080/health` retorna `200 OK` e o shell do frontend abre em `http://localhost:8080`.
2. **Interface e telas (Acesso, Dashboard e Erros):** construção de todas as telas e componentes base no Angular fiéis ao `layout-details.md` (Acesso com abas Entrar/Criar conta, Dashboard responsivo com card de encurtar, lista de cards, estado vazio, paginação e modal de confirmação de exclusão, páginas `/404`, `/500` e `/offline`, alternância de tema persistida em `localStorage`), usando estado simulado temporário em memória apenas para validação visual e mobile antes da integração real.
    - **Entregável:** protótipo navegável fiel ao layout aprovado em desktop e mobile (`<= 720px` e `<= 640px`), sem nenhum item fora do escopo do `Shorter.html`.
3. **Autenticação e gestão de sessão:** implementação real de `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout` e `GET /api/v1/auth/me` com Argon2id, JWT em cookie `HttpOnly` (24h), proteção CSRF por `Origin`/`Referer`, `JwtAuthGuard` global e integração completa na tela de Acesso + guards/interceptors do Angular (incluindo aviso de sessão expirada).
    - **Entregável:** usuário real se cadastra, entra direto no Dashboard, sai, faz login por e-mail/senha, tem acesso negado ao Dashboard sem sessão e volta ao Acesso com aviso ao expirar a sessão (`RN-01` a `RN-17`).
4. **Encurtamento, listagem paginada e exclusão de links:** implementação real de `POST /api/v1/links` (normalização/validação de URL, bloqueio de URLs do Shorter e slugs reservados, slug customizado *case-sensitive* e geração aleatória de 6 chars sem `0/O/1/l/I`), `GET /api/v1/links` (paginado, 10 por página, ordenado do mais novo ao mais antigo) e `DELETE /api/v1/links/:id` (validação de posse `403`, exclusão física), integrados ao Dashboard (cópia para clipboard, modal de confirmação e toast curto).
    - **Entregável:** usuário autenticado cria links com ou sem slug, vê lista paginada isolada por usuário, copia URL curta completa e exclui links definitivamente liberando o slug (`RN-18` a `RN-39`).
5. **Redirecionamento, contagem de cliques e observabilidade:** implementação de `GET /:slug` com incremento atômico de `clicks` (sem incrementar em `HEAD`), resposta `302 Found` com `Cache-Control: no-store, no-cache, must-revalidate` e `Pragma: no-cache`, página HTML `404 — Link não encontrado` com status HTTP 404 real (lendo `shorter_theme` do `localStorage`), página HTML `500` para falhas no redirecionamento com `errorId`, atualização de cliques no Dashboard ao retornar foco à aba, `LoggingInterceptor` com logs JSON estruturados em `stdout`/`stderr`, Swagger em `/api/docs` (`ENABLE_SWAGGER`) e integração das telas `/500` e `/offline` via interceptor Angular.
    - **Entregável:** fluxo ponta a ponta completo funcionando no Docker Compose (incluindo contagem real de cliques, `404` ao acessar slug inexistente/excluído e diagnóstico com `errorId` em erro `500`) (`RN-40` a `RN-45`).
6. **Polimento, acessibilidade e testes E2E:** revisão de textos PT-BR, acessibilidade por teclado/leitores de tela, animações com `prefers-reduced-motion`, cobertura completa de testes unitários e E2E (`Supertest` + PostgreSQL real cobrindo `RN-01` a `RN-45`), atualização final de `README.md`, `.env.example` e `-details.md`.
    - **Entregável:** sistema estável, acessível e com suíte completa de testes automatizados passando.
7. **Code review adversarial:** análise crítica sem alteração de código (segurança, integridade de dados, concorrência, aderência às especificações).
    - **Entregável:** `docs/code-review.md` preenchido com achados classificados por gravidade e cenário de falha.
8. **Hardening:** criada após a Sprint 7 (conforme etapa 7 de `docs/prompts.md`) para correção dos achados aprovados de `docs/code-review.md` e registro de eventuais débitos remanescentes em `docs/tech-debts.md`.
    - **Entregável:** nenhum achado crítico ou alto em aberto, build e testes passando após correções.

## DETALHAMENTO

**Planejador:** crie os arquivos de cada sprint a partir de `_template/`, de forma iterativa: declare sua visão da sprint, aguarde a confirmação e só então crie os arquivos. Este é o último nível antes do código, portanto não deixe task com interpretação vaga.

**Programador:** siga a sprint passo a passo. Ao final, instrua o humano a validar cada entregável por conta própria.
