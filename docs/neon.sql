-- Fase 2 — tabela usada pela Netlify Function /api/results (Neon Postgres).
-- Aplicar com:  npm run db:migrate   (lê DATABASE_URL do ambiente ou do .env)
-- A função conecta pelo driver serverless do Neon usando DATABASE_URL (somente no servidor).

create table if not exists enneagram_results (
  id          text primary key,
  payload     jsonb       not null,          -- StoredResult validado (zod + assinatura de integridade)
  signature   text,                          -- HMAC-SHA256 (RESULT_SIGNING_SECRET); nulo se o segredo não estiver definido
  meta        jsonb       not null,          -- {badge, mainType, typeName} para as metatags (edge function)
  created_at  timestamptz not null default now()
);

create index if not exists enneagram_results_created_at_idx on enneagram_results (created_at desc);
