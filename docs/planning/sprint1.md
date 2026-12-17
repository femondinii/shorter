# Sprint 1: Setup inicial e ambiente Docker

## Objetivo

Estruturar o repositório de código (`codebase/backend` e `codebase/frontend`), configurar a orquestração local com PostgreSQL não-superusuário, Prisma Migrate, proxy reverso Nginx em mesma origem e shell Angular com fontes locais e temas escuro/claro.

## Escopo

- Configuração raiz do ambiente local: `.env.example`, `.gitignore`, `.gitattributes` (`eol=lf` para `*.sh` e `Dockerfile`), `docker-compose.yml` (serviços `postgres`, `backend` e `frontend` na rede `shorter_net`, rotação de logs `json-file` e healthchecks).
- Script `init.sql` criando usuário não-superusuário `shorter_app` (`APP_DB_USER`) como owner do banco `shorter`.
- Backend NestJS inicial (`codebase/backend`): validação estrita de variáveis de ambiente com `zod`, `PrismaService`, schema Prisma + migration inicial (`users` e `links` com índices funcionais `LOWER(email)` / `LOWER(username)` e `slug` *case-sensitive*), `ValidationPipe` global, base do `GlobalExceptionFilter` (formato padrão em PT-BR com `fieldErrors` e `errorId`), `cookie-parser` e endpoint `GET /health`.
- Container `backend` (`node:22-alpine`, build com suporte nativo ao `argon2`, execução como usuário não-root `node` e `entrypoint.sh` rodando `npx prisma migrate deploy`).
- Frontend Angular inicial (`codebase/frontend`): estrutura standalone, fontes locais `Inter` e `JetBrains Mono` em `src/assets/fonts/`, tokens CSS de tema escuro (`.theme-dark`, padrão) e claro (`.theme-light`), `ThemeService` com persistência em `localStorage` (`shorter_theme`) aplicada antes da primeira pintura.
- Container `frontend` (`nginx:1.27-alpine` não-root na porta `8080`) com `nginx.conf` atuando como proxy reverso unificado (`/api/`, `/health`, `/healthz`, rotas explícitas da SPA e fallback `/:slug` preparado para o backend).

## Fora do escopo

- Telas completas de Acesso, Dashboard e páginas de erro (Sprint 2).
- Endpoints de autenticação (`register`, `login`, `logout`, `me`) e guards de sessão (Sprint 3).
- Endpoints e UI de encurtamento, listagem paginada e exclusão de links (Sprint 4).
- Endpoint `GET /:slug`, logs JSON estruturados e Swagger `/api/docs` (Sprint 5).

## Dependências

- Especificações aprovadas em `docs/project.md` e `docs/specification/*-details.md`.
- Docker Engine / Docker Compose disponíveis no ambiente local.

## Regras cobertas

- `—` (fundação de banco, segurança de container, tokens visuais e saúde da aplicação preparatórios para `RN-01` a `RN-45`).

## Entregáveis

1. **Ambiente Docker funcional:** `docker compose up --build -d` sobe `postgres`, `backend` e `frontend` com status `healthy`, `init.sql` cria `shorter_app` sem `SUPERUSER` e `npx prisma migrate deploy` cria as tabelas `users` e `links` com seus índices e constraints.
2. **Healthcheck via proxy:** `GET http://localhost:8080/health` retorna `200 OK` confirmando conexão com o PostgreSQL (`SELECT 1`).
3. **Shell Angular offline-ready:** `http://localhost:8080` abre o shell inicial carregando fontes locais (`Inter` / `JetBrains Mono`) sem chamadas externas e alternando entre `.theme-dark` e `.theme-light` com persistência em `localStorage`.

## Validação humana

- [ ] Executar `cp .env.example .env` (ajustando se necessário) e rodar `docker compose up --build -d` → todos os 3 containers sobem e `docker compose ps` mostra estado `healthy`.
- [ ] Consultar `GET http://localhost:8080/health` → retorna HTTP `200` com indicação de banco saudável.
- [ ] Inspecionar o papel do usuário `shorter_app` no Postgres (`\du`) → não possui `SUPERUSER`, `CREATEDB` nem `CREATEROLE`.
- [ ] Abrir `http://localhost:8080` no navegador com a aba Network aberta → carrega fontes locais sem requisições para `fonts.googleapis.com` e respeita o tema salvo.
- [ ] Derrubar o container `postgres` (`docker compose stop postgres`) e chamar `GET http://localhost:8080/health` → backend responde erro controlado (HTTP `503`), não `200`. (Religar com `docker compose start postgres` ao final.)

**Após a validação: commit, tag `v0.1.0` e push.**
