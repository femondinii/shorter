# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project and workflow

Shorter is a minimal URL shortener (Angular SPA + NestJS API + PostgreSQL, run locally with Docker Compose). Work is spec-driven and sprint-based; the docs are the source of truth and are written in PT-BR (UI text and docs stay in PT-BR).

- Read `docs/project.md` first: scope, out-of-scope items, working rules, agent roles (Planejador / Programador / Humano) and the sprint "definition of done".
- Specs live in `docs/specification/`: each summary `{name}.md` has an approved `{name}-details.md`. Conflict precedence: `project.md` → `-details` → summary → `sprint{n}.md` → `sprint{n}_tasks.md`. Point out conflicts even when precedence resolves them.
- Sprints: `docs/planning/planning.md` (roadmap), `sprint{n}.md` (scope), `sprint{n}_tasks.md` (checklist to mark), `sprint{n}_logs.md` (what was done and why: decisions, deviations, command output, human validation script). Read previous logs before a sprint.
- Ask the user before deciding anything the spec does not define, before scope/architecture changes, and before doing work outside the current sprint. When an approved decision changes a spec, update the `-details` file in the same sprint and record it in the log.
- No commit/tag/push until the human validates the sprint; then tag `v0.{n}.0` on `main`. Track debts in `docs/tech-debts.md`.
- Business rules are numbered `RN-01..RN-45` (`business-rules-details.md`); open questions/decisions are `Q-A*` (architecture), `Q-I*` (infra), `Q-L*` (layout), `Q-0*` (business) and are referenced in code comments.

## Commands

Environment (from repo root; `.env` is created from `.env.example`):

```bash
docker compose up --build -d        # postgres -> backend -> frontend, each waits for the previous to be healthy
docker compose ps                   # all three should be (healthy)
curl http://127.0.0.1:8080/health   # use 127.0.0.1: on Windows/Docker Desktop, "localhost" can hang (IPv6)
docker compose logs -f backend
docker compose down -v              # wipes the DB volume (re-runs the init script on next up)
```

Backend (`codebase/backend`, Jest + ts-jest):

```bash
npm test                                         # all unit tests (src/**/*.spec.ts, test/**/*.spec.ts)
npx jest src/config/env.schema.spec.ts           # single file
npx jest -t "falha com JWT_SECRET"               # single test by name
npm run build                                    # tsc -p tsconfig.build.json -> dist/
npx prisma generate                              # required after install / schema changes
```

Frontend (`codebase/frontend`, Angular CLI 22, unit tests run by Vitest with TestBed):

```bash
npm test                                                                      # ng test --watch=false
npx ng test --watch=false --include src/app/core/services/theme.service.spec.ts   # single file
npm run build                                                                 # -> dist/frontend/browser
```

There is no linter configured.

## Architecture

**Single origin via Nginx.** The `frontend` container (Nginx, non-root, port 8080) is the only entry point. `codebase/frontend/nginx.conf` serves explicit SPA routes (`/`, `/acesso`, `/login`, `/dashboard`, `/404`, `/500`, `/offline`, `/assets/`), proxies `/api/` and `/health` to `backend:3000`, and everything else goes through `try_files $uri @backend`: existing static files (Angular puts hashed `main-*.js`/`styles-*.css` at the root) are served, any other path is a short link handled by the backend's `GET /:slug`. Any new SPA route must be added to `nginx.conf` **and** to the reserved-slug list (RN-22 / Q-04). `proxy_pass` uses a variable plus `resolver 127.0.0.11` so Nginx resolves `backend` at request time.

**Backend bootstrap (`src/main.ts`).** Env vars are validated with `zod` (`src/config/env.schema.ts`) before Nest starts; failure exits listing variable names only (never values). The validated env is injected via the `APP_ENV` token (`ConfigModule.forRoot(env)`, wired through `AppModule.forRoot(env)`). Global prefix is `api/v1`, with root-level routes excluded (`/health` now, `/:slug` from Sprint 5).

**Error contract.** The API returns `{ status, code, message, fieldErrors?, errorId? }`. `code` comes from the catalog in `src/common/errors/error-codes.ts`; `message` is English and for debugging only; the frontend shows PT-BR text by translating `code` and each `fieldErrors` code through `src/app/core/errors/error-messages.ts` (keep both catalogs in sync). Throw business errors as `AppException(status, code, message, fieldErrors?)`; plain Nest exceptions get a `code` from their status. `fieldErrors` codes are `INVALID` by default; a class-validator rule sets a specific one with `context: { code: FieldErrorCode.RESERVED }`. Unhandled errors become 500 `INTERNAL_ERROR` with `errorId` (`req_` + 10 hex) logged with the stack. Catalog and per-endpoint errors: `architecture-details.md` §5 and Q-A11.

**Database.** Prisma 6 (`prisma/schema.prisma`). Some constraints cannot be expressed in Prisma and exist only in SQL in `prisma/migrations/20261216000000_init/migration.sql`: unique `LOWER(email)` / `LOWER(username)` indexes, `links.slug COLLATE "C"` (case-sensitive slugs) and `CHECK (clicks >= 0)`. Any generated migration must be reviewed so it does not drop them (DT-01). Migrations are applied by `codebase/backend/entrypoint.sh` (`npx prisma migrate deploy`) on container start. The app connects as the non-superuser `shorter_app`, created by `codebase/postgres/init/01-init-app-user.sh`, which runs only when the `shorter_pgdata` volume is empty.

**Frontend.** Standalone Angular 22 app, signals, `OnPush`. Every component keeps its template in a separate `.html` file (`templateUrl`) and styles in `.css` (`styleUrl`); no inline templates. Theme: an inline script in `src/index.html` applies `theme-dark`/`theme-light` on `<html>` from `localStorage.shorter_theme` before first paint; `core/services/theme.service.ts` owns state and persistence. All design tokens (CSS custom properties for both themes) and local `@font-face` declarations are in `src/styles.css`; fonts are bundled in `src/assets/fonts/` (no external requests). The visual reference is `docs/specification/files/Shorter.html` (a bundled prototype; several of its screens are explicitly out of scope, see `layout-details.md` Q-L06).

## Version constraints

- Stay on **NestJS 11**: NestJS 12 is ESM-only and breaks Jest in CommonJS mode, which the spec requires.
- Angular 22 requires **TypeScript 6.0**, used in both projects. TS 6 defaults `types` to `[]`, so tsconfigs list `types` explicitly (`node`, `jest`, `vitest/globals`).
- Prisma is pinned to 6.x and `zod` to 3.x by the spec.
- Docker images use `node:22-alpine`; the backend build stage already includes `python3 make g++` for `argon2` (Sprint 3).

 ## Rules
- Don't add many comments in the code. Add just the necessary, like a documentation.
- Code is in English: files, folders, classes, types, variables and functions. UI text, user-visible URLs (e.g. `/acesso`), docs and test descriptions stay in PT-BR.
