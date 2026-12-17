-- Trechos marcados com "Manual" não são representáveis no schema.prisma.

CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "username" VARCHAR(24) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- Manual: COLLATE "C" em slug (igualdade byte a byte, Abc != abc) e CHECK em clicks.
CREATE TABLE "links" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "slug" VARCHAR(32) COLLATE "C" NOT NULL,
    "original_url" VARCHAR(2048) NOT NULL,
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "links_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "links_clicks_check" CHECK ("clicks" >= 0)
);

-- Manual: unicidade case-insensitive de e-mail e username (grafia original preservada).
CREATE UNIQUE INDEX "users_email_lower_uq" ON "users"(LOWER("email"));
CREATE UNIQUE INDEX "users_username_lower_uq" ON "users"(LOWER("username"));

-- Manual: COLLATE "C" explícito.
CREATE UNIQUE INDEX "links_slug_uq" ON "links"("slug" COLLATE "C");

CREATE INDEX "links_user_created_idx" ON "links"("user_id", "created_at" DESC, "id" DESC);

ALTER TABLE "links" ADD CONSTRAINT "links_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
