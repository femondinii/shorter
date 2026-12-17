# Detalhamento de Infraestrutura e DevOps - Shorter

Expande `infra-devops.md`. **Status:** Aprovado em 16/12/2026

## 1. Serviços

No estágio atual, a aplicação executa **apenas localmente via Docker Compose** (3 containers na mesma rede Docker privada `shorter_net`). O ambiente de produção (`shorter.app`) permanece **A DEFINIR**.

| Serviço | Plataforma | Porta | Acesso | Escala (mín / máx) |
| --- | --- | --- | --- | --- |
| **frontend** | Nginx 1.27 Alpine (servindo Angular SPA + proxy reverso) | Host `8080` → Container `8080` | Público local (`http://localhost:8080`) | Local: `1 / 1` · Prod: A DEFINIR |
| **backend** | Node 22 Alpine + NestJS | Interna `3000` *(exposição no host: ver Q-I04)* | Via proxy `/api/v1/*`, `/:slug` e `/health` | Local: `1 / 1` · Prod: A DEFINIR |
| **postgres** | PostgreSQL 16 Alpine | Interna `5432` *(exposição em `127.0.0.1:5432`: ver Q-I04)* | Privado (somente rede Docker `shorter_net`) | Local: `1 / 1` · Prod: A DEFINIR |

> **Nota de segurança em container:** o serviço `frontend` (Nginx) escuta na porta `8080` dentro do container (em vez da `80`) para permitir execução com usuário não-root sem privilégios elevados.

## 2. Ambientes e configuração

| Variável | Local | Produção | É segredo? |
| --- | --- | --- | --- |
| `POSTGRES_USER` | `.env` (`postgres`, bootstrap apenas) | Gerenciador de segredos (A DEFINIR) | Não / Config |
| `POSTGRES_PASSWORD` | `.env` | Gerenciador de segredos (A DEFINIR) | Sim |
| `POSTGRES_DB` | `.env` (`shorter`) | Gerenciador de segredos (A DEFINIR) | Não |
| `APP_DB_USER` | `.env` (`shorter_app`, não-superusuário) | Gerenciador de segredos (A DEFINIR) | Não / Config |
| `APP_DB_PASSWORD` | `.env` | Gerenciador de segredos (A DEFINIR) | Sim |
| `DATABASE_URL` | Montada no `docker-compose.yml` a partir de `APP_DB_USER`, `APP_DB_PASSWORD` e `POSTGRES_DB` (não fica no `.env`) | Gerenciador de segredos (A DEFINIR) | Sim |
| `PORT` | `.env` (padrão `3000`) | Variável da plataforma (A DEFINIR) | Não |
| `NODE_ENV` | `.env` (`development`) | `production` | Não |
| `JWT_SECRET` | `.env` (mín. 32 chars) | Gerenciador de segredos (A DEFINIR) | Sim |
| `JWT_EXPIRES_IN` | `.env` (`24h`) | `24h` | Não |
| `COOKIE_SECURE` | `.env` (`false`) | `true` | Não |
| `SHORT_BASE_URL` | `.env` (`http://localhost:8080`) | `https://shorter.app` | Não |
| `FRONTEND_ORIGIN` | `.env` (`http://localhost:8080`) | `https://shorter.app` | Não |
| `FRONTEND_PORT` | `.env` (`8080`) | — | Não |
| `PAGE_SIZE_DEFAULT` | `.env` (`10`) | `10` | Não |
| `ENABLE_SWAGGER` | `.env` (`true`) | `false` | Não |
| `LOG_LEVEL` | `.env` (`info`) | `info` ou `warn` | Não |

- **Regra de versionamento de segredos:** `.env` fica listado no `.gitignore` e nunca é commitado; `.env.example` é mantido atualizado e versionado no Git com valores de exemplo seguros.
- **Diferenças entre local e produção:**
  - **Protocolo e cookie:** local opera em HTTP (`COOKIE_SECURE=false`), enquanto produção exigirá HTTPS obrigatório com terminação TLS e `COOKIE_SECURE=true`.
  - **Domínios e CORS:** local usa `http://localhost:8080`; produção usará `https://shorter.app`.
  - **Ferramentas de dev:** Swagger (`/api/docs`) e logs detalhados ficam ativos apenas no local (`ENABLE_SWAGGER=true`), devendo ser desativados em produção (`ENABLE_SWAGGER=false`).
  - **Homologação e Produção:** provedor, região e pipeline estão fora do escopo atual (**Q-I06**).

## 3. Persistência

- **Onde os dados ficam:**
  - **Local:** volume nomeado Docker `shorter_pgdata` montado em `/var/lib/postgresql/data` no container `postgres`.
  - **Produção:** banco PostgreSQL gerenciado pelo provedor escolhido (A DEFINIR).
- **Sobrevive a reinício e novo deploy?**
  - **Sim.** Parar/reiniciar containers (`docker compose stop`, `restart`, `down`, `up --build`) preserva `shorter_pgdata`. Apenas `docker compose down -v` remove o volume.
- **Escrita concorrente:**
  - Garantida pelo PostgreSQL com isolamento ACID, índices `UNIQUE` para unicidade de `email`, `username` e `slug`, e atualização atômica `clicks = clicks + 1` no redirecionamento.
  - Pool de conexões gerenciado pelo Prisma (padrão adequado para instância única local; ajustável via parâmetro `connection_limit` na `DATABASE_URL`).
- **Backup e restauração:**
  - **Local:** sob demanda via `docker compose exec -T postgres pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" > backup.sql` e restauração via `cat backup.sql | docker compose exec -T postgres psql -U "$POSTGRES_USER" "$POSTGRES_DB"`.
  - **Produção:** política de snapshots automáticos diários, retenção e rotina periódica de teste de restauração estão **A DEFINIR**.

## 4. Contas e permissões

| Conta | Usada por | Permissões | Motivo |
| --- | --- | --- | --- |
| `postgres` (bootstrap/admin) | Inicialização do container `postgres` (apenas setup inicial) | Superusuário interno na criação do cluster | Criar o banco e a conta restrita da aplicação via script de init *(ver **Q-I01**)*. |
| `shorter_app` (não superusuário) | Container `backend` (runtime e Prisma) | Acesso restrito apenas ao banco `shorter` e schema `public` (sem `SUPERUSER`, `CREATEDB` ou `CREATEROLE`) | Princípio do privilégio mínimo exigido em `infra-devops.md`. |
| `node` (UID não-root) | Processo NestJS no container `backend` | Somente leitura do bundle compilado em `/app` e rede; sem escrita no host | Evitar execução de processo Node como `root`. |
| `nginx` (UID não-root) | Processo Nginx no container `frontend` | Leitura dos estáticos do Angular e escrita apenas em `/tmp`/`/var/cache/nginx` | Evitar execução do proxy/servidor web como `root`. |
| Conta de serviço / CI-CD (prod) | Pipeline e runtime em produção | A DEFINIR (privilégio mínimo no provedor escolhido) | Escopo de produção futuro. |

## 5. Pipeline

No ambiente local, a execução é **manual**. O pipeline automatizado de CI/CD para produção está **A DEFINIR**.

**Fluxo local (documentado e reproduzível):**
1. **Testes e lint:** executar testes unitários, lint e build de verificação em `codebase/backend` e `codebase/frontend` (e testes e2e contra banco de teste quando aplicável).
2. **Build das imagens:** `docker compose build` gera as imagens multi-stage (`frontend` e `backend`).
3. **Subida do banco e healthcheck:** `docker compose up -d` inicia `postgres` e aguarda `pg_isready`.
4. **Migração do banco:** execução de `npx prisma migrate deploy` antes/no início do `backend` *(ver **Q-I03**)*.
5. **Subida da aplicação:** `backend` inicia após banco saudável e `frontend` inicia após `backend` saudável.
6. **Verificação pós-subida:** validar `GET http://localhost:8080/health` (`200 OK`) e fluxo principal na interface (`http://localhost:8080`).

- **Gatilho:** manual pelo desenvolvedor no ambiente local (`docker compose up --build -d`). CI/CD automático em push/PR e tags: **A DEFINIR**.
- **Rollback:**
  - **Local:** retornar ao commit/tag anterior (`git checkout <tag>`), reconstruir e subir (`docker compose up --build -d`). Caso uma migration irreversível tenha sido aplicada, restaurar o dump de backup antes de subir a versão anterior.
  - **Produção:** rollback de imagem/revisão no orquestrador (A DEFINIR).

## 6. Versionamento

- **Repositório:** `https://github.com/femondinii/shorter`
- **SemVer:** começa em `0.1.0`, incrementando uma tag por sprint validada pelo humano (`project.md` e `infra-devops.md`).
- **Formato das tags:** `v0.1.0`, `v0.2.0`, `v0.3.0`... (uma tag ao final de cada sprint validada; formato alternativo com sufixo em aberto em **Q-I02**).
- **Branches:** `main` como branch principal sempre funcional e tagueada ao fim de cada sprint *(uso de branches por sprint/feature a confirmar em **Q-I02**)*.

## 7. Observabilidade

- **Logs:**
  - Destino local: `stdout` e `stderr` em JSON estruturado, consultáveis via `docker compose logs -f`.
  - Retenção local: configurar driver `json-file` no `docker-compose.yml` com `max-size: "10m"` e `max-file: "3"` por container para evitar consumo excessivo de disco.
  - Destino e retenção em produção: A DEFINIR.
- **Healthcheck:**
  - `postgres`: `pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}` (intervalo `10s`, timeout `5s`, retries `5`).
  - `backend`: `GET /health` na porta `3000` validando conectividade com o PostgreSQL (`SELECT 1`).
  - `frontend`: `GET /healthz` no Nginx na porta `8080`.
  - **Atenção (Windows / Docker Desktop):** `curl http://localhost:8080` pode travar de forma intermitente ao tentar IPv6 (`::1`) primeiro; use `http://127.0.0.1:8080` em scripts de verificação (navegadores costumam recorrer ao IPv4 automaticamente).
- **Alertas:**
  - Local: nenhum alerta automatizado; diagnósticos via logs correlacionados pelo `errorId` exibido na tela `500`.
  - Produção: alertas de disponibilidade, taxa de erro `5xx` e saturação do banco (A DEFINIR).

## 8. Custos e limites

- **Local:** custo financeiro `$0` (execução local via Docker Desktop / Docker Engine). Limite de disco protegido pela rotação de logs (`30 MB` máx. por serviço).
- **Produção (`shorter.app`):** estimativa mensal, cotas de conexão do banco e limites de tráfego estão **A DEFINIR** após definição do provedor de hospedagem.

## 9. Dúvidas, conflitos e riscos

| ID | Descrição | Opções e recomendação | Decisão |
| --- | --- | --- | --- |
| **Q-I01** | **Privilégio mínimo no PostgreSQL vs Prisma Migrate:** `infra-devops.md` exige que a aplicação acesse o PostgreSQL com usuário próprio sem ser superusuário. Se `POSTGRES_USER` for o usuário padrão da imagem oficial, a imagem cria esse usuário com papel `SUPERUSER`. | **Recomendação:** **(A)** Manter `POSTGRES_USER=postgres` como admin inicial e montar um script `init.sql` em `/docker-entrypoint-initdb.d/` criando `shorter_app` (`APP_DB_USER`) sem `SUPERUSER`, como `OWNER` do banco `shorter`. | Aprovado (A) em 16/12/2026. **Ajuste aprovado na Sprint 1 (16/12/2026):** implementado como script shell `codebase/postgres/init/01-init-app-user.sh` (e não `init.sql`), pois um `.sql` puro não lê `APP_DB_USER`/`APP_DB_PASSWORD` do ambiente. |
| **Q-I02** | **Conflito sutil de formato de tag e política de branches:** `infra-devops.md` define "versionamento semântico, começando em `0.1.0`" e "uma tag por sprint validada"; o esqueleto sugere `v0.1.0-sprint1`. | **Recomendação:** **(A)** Tags SemVer limpas por sprint (`v0.1.0` na Sprint 1, `v0.2.0` na Sprint 2...) na branch `main`. | Aprovado (A) em 16/12/2026 |
| **Q-I03** | **Execução de migrations no Docker Compose:** Ao rodar `docker compose up` pela primeira vez (ou após nova sprint), as tabelas precisam existir no banco antes do backend receber requisições. | **Recomendação:** **(A)** Executar `npx prisma migrate deploy` no entrypoint do container `backend` antes de iniciar a aplicação. | Aprovado (A) em 16/12/2026 |
| **Q-I04** | **Exposição das portas `3000` e `5432` no host local:** Com o proxy reverso Nginx em `:8080` (**Q-A01**), apenas a porta `8080` precisa estar exposta para o usuário usar o sistema. | **Recomendação:** **(A)** Expor `8080` para a aplicação (e `127.0.0.1:5432` apenas loopback se útil para depuração; `backend:3000` apenas rede interna Docker). | Aprovado (A) em 16/12/2026 |
| **Q-I05** | **Risco de ordem de boot e cache DNS no Nginx:** Se o container `backend` demorar para subir ou reiniciar, o Nginx pode falhar no boot ao tentar resolver `backend` no `proxy_pass` ou retornar `502`. | **Recomendação:** Configurar `depends_on` com `condition: service_healthy` no `docker-compose.yml` (`postgres` → `backend` → `frontend`) e usar `resolver 127.0.0.11 valid=30s` no `nginx.conf`. | Aprovado em 16/12/2026 |
| **Q-I06** | **Lacunas intencionais de produção (`A DEFINIR`):** Provedor de nuvem, região, homologação, Secret Manager, registro de imagens, pipeline CI/CD, backup gerenciado e custos permanecem em aberto conforme `project.md` e `infra-devops.md`. | **Recomendação:** Manter fora das primeiras sprints locais e abrir uma especificação específica de produção quando o provedor para `shorter.app` for escolhido. | Aprovado em 16/12/2026 |
| **Q-I07** | **Risco de quebra de linha `CRLF` no Windows ao buildar containers Linux:** O ambiente de desenvolvimento atual é Windows; scripts `.sh` (ex.: `entrypoint.sh` do backend) salvos com `CRLF` falham dentro de containers Alpine. | **Recomendação:** Adicionar `.gitattributes` na raiz forçando `eol=lf` para `*.sh` e `Dockerfile`. | Aprovado em 16/12/2026 |
