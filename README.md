# Shorter

Encurtador de URLs web: cadastre-se, encurte links (com apelido próprio ou gerado) e acompanhe os cliques no dashboard.

> Estado atual: **Sprint 2 — interface e telas**. Acesso, Dashboard, 404, 500 e Sem conexão estão prontas, mas contas e links são **simulados em memória** (recarregar a página descarta tudo). A autenticação real entra na Sprint 3 e os links, na Sprint 4 (`docs/planning/planning.md`).
>
> Conta de demonstração: `demo@exemplo.com` / `12345678`.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Frontend | Angular 22 (standalone, TS 6.0) servido por Nginx 1.27 (não-root, porta 8080) |
| Backend | NestJS 11 + Node 22, Prisma 6 (PostgreSQL), validação de ambiente com `zod` |
| Banco | PostgreSQL 16 |
| Ambiente | Docker Compose (`postgres`, `backend`, `frontend` na rede `shorter_net`) |

O Nginx é o único ponto de entrada (`http://localhost:8080`): serve a SPA e encaminha `/api/*`, `/health` e `/:slug` ao backend.

## Subir localmente

Pré-requisito: Docker Desktop (ou Docker Engine + Compose v2).

```bash
cp .env.example .env        # troque senhas e JWT_SECRET (mín. 32 caracteres)
docker compose up --build -d
docker compose ps           # os 3 serviços devem ficar "healthy"
```

- Aplicação: <http://localhost:8080>
- Healthcheck: <http://localhost:8080/health> → `200 {"status":"ok","database":"up",...}` (ou `503` se o banco estiver fora)
- Postgres para depuração: `127.0.0.1:5432` (usuário da aplicação `shorter_app`)

Notas:

- O usuário `shorter_app` é criado por `codebase/postgres/init/01-init-app-user.sh` **apenas na primeira subida** (volume `shorter_pgdata` vazio). Para recriar do zero: `docker compose down -v` (apaga os dados).
- As migrations do Prisma rodam automaticamente no start do backend (`entrypoint.sh` → `npx prisma migrate deploy`).
- No Windows, `curl http://localhost:8080` pode travar de vez em quando (Docker Desktop tenta IPv6 primeiro); use `http://127.0.0.1:8080`.

Comandos úteis:

```bash
docker compose logs -f backend                                  # logs
docker compose exec postgres psql -U postgres -d shorter        # psql como admin
docker compose down                                             # para (mantém dados)
```

## Desenvolvimento sem Docker

```bash
# Backend
cd codebase/backend
npm install
npx prisma generate
npm test            # testes unitários (Jest)
npm run build       # compila para dist/

# Frontend
cd codebase/frontend
npm install
npm test            # testes unitários (Vitest + TestBed)
npm run build       # build de produção em dist/frontend/browser
```

## Estrutura

```
.env.example            variáveis de ambiente documentadas
docker-compose.yml      ambiente local
codebase/backend/       API NestJS + Prisma (schema e migrations em prisma/)
codebase/frontend/      SPA Angular + nginx.conf
codebase/postgres/init/ script de criação do usuário da aplicação
docs/                   especificações, planejamento e logs das sprints
```
