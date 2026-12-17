#!/bin/sh
set -eu

echo "[entrypoint] Aplicando migrations (prisma migrate deploy)..."
npx prisma migrate deploy

echo "[entrypoint] Iniciando o backend..."
exec "$@"
