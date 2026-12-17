#!/bin/sh
# A imagem do Postgres só executa este script quando o volume está vazio.
set -eu

: "${APP_DB_USER:?APP_DB_USER não definido}"
: "${APP_DB_PASSWORD:?APP_DB_PASSWORD não definido}"

psql -v ON_ERROR_STOP=1 \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  -v app_user="$APP_DB_USER" \
  -v app_password="$APP_DB_PASSWORD" \
  -v db_name="$POSTGRES_DB" <<'EOSQL'
CREATE ROLE :"app_user" WITH LOGIN PASSWORD :'app_password'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;

-- No PostgreSQL 15+ o schema public pertence a pg_database_owner,
-- então o dono do banco pode criar as tabelas das migrations.
ALTER DATABASE :"db_name" OWNER TO :"app_user";
EOSQL

echo "[init] Usuário da aplicação '$APP_DB_USER' criado como dono do banco '$POSTGRES_DB'."
