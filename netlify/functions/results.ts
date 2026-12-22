// Fase 2 — persistência opcional no Neon (Postgres serverless).
//
//   POST /api/results        grava um resultado → { saved: true, id }
//   GET  /api/results?id=…   lê um resultado    → { result, meta }
//
// Sem DATABASE_URL a função responde { saved: false } e o app segue 100% client-side (Fase 1).
// Esquema da tabela: docs/neon.sql (aplicar com `npm run db:migrate`).

import { neon } from '@neondatabase/serverless';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { TYPE_NAMES } from '../../src/data/axes';
import { analyze, scoresFromVector } from '../../src/lib/psychometrics';
import { parseStoredResult } from '../../src/lib/validation';

interface FnEvent {
  httpMethod: string;
  body: string | null;
  queryStringParameters?: Record<string, string | undefined> | null;
}
interface FnResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

const MAX_BODY_BYTES = 4 * 1024;

const reply = (statusCode: number, data: unknown): FnResponse => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(data),
});

const db = () => (process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null);

/** HMAC no servidor: único selo que o cliente não consegue forjar. */
function hmac(canonical: string): string | null {
  const secret = process.env.RESULT_SIGNING_SECRET;
  return secret ? createHmac('sha256', secret).update(canonical).digest('hex') : null;
}

// `q` só entra quando existe: linhas gravadas antes do alerta de qualidade mantêm o mesmo HMAC.
const canonicalOf = (r: { id: string; t: number; m: string; n: number; s: number[]; c: number[]; q?: number }) =>
  `${r.id}|${r.t}|${r.m}|${r.n}|${r.s.join(',')}|${r.c.join(',')}${r.q ? `|q${r.q}` : ''}`;

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export const handler = async (event: FnEvent): Promise<FnResponse> => {
  const sql = db();

  if (event.httpMethod === 'POST') {
    if (!sql) return reply(200, { saved: false, reason: 'database_not_configured' });
    if (Buffer.byteLength(event.body ?? '') > MAX_BODY_BYTES) return reply(413, { error: 'Payload muito grande.' });

    let raw: unknown;
    try {
      raw = JSON.parse(event.body ?? '');
    } catch {
      return reply(400, { error: 'JSON inválido.' });
    }
    const result = parseStoredResult(raw); // schema (zod) + assinatura de integridade
    if (!result) return reply(400, { error: 'Resultado inválido ou adulterado.' });

    const a = analyze(scoresFromVector(result.s));
    const meta = { badge: a.badge, mainType: a.mainType, typeName: TYPE_NAMES[a.mainType] };
    try {
      // Nunca sobrescreve: um id existente (já compartilhado) permanece intacto.
      const rows = await sql`
        INSERT INTO enneagram_results (id, payload, signature, meta)
        VALUES (${result.id}, ${JSON.stringify(result)}::jsonb, ${hmac(canonicalOf(result))}, ${JSON.stringify(meta)}::jsonb)
        ON CONFLICT (id) DO NOTHING
        RETURNING id`;
      if (rows.length === 0) return reply(200, { saved: false, reason: 'id_conflict' });
      return reply(200, { saved: true, id: result.id });
    } catch {
      return reply(502, { saved: false, reason: 'database_error' });
    }
  }

  if (event.httpMethod === 'GET') {
    const id = event.queryStringParameters?.id ?? '';
    if (!/^[A-Za-z0-9_-]{6,24}$/.test(id)) return reply(400, { error: 'id inválido.' });
    if (!sql) return reply(404, { error: 'database_not_configured' });

    let row: { payload: unknown; signature: string | null; meta: unknown } | undefined;
    try {
      const rows = await sql`SELECT payload, signature, meta FROM enneagram_results WHERE id = ${id} LIMIT 1`;
      row = rows[0] as typeof row;
    } catch {
      return reply(502, { error: 'database_error' });
    }
    const result = row ? parseStoredResult(row.payload) : null;
    if (!row || !result) return reply(404, { error: 'not_found' });

    const expected = hmac(canonicalOf(result));
    if (expected && (!row.signature || !safeEqual(expected, row.signature))) {
      return reply(409, { error: 'integrity_check_failed' });
    }
    return reply(200, { result, meta: row.meta });
  }

  return { ...reply(405, { error: 'Método não permitido.' }), headers: { Allow: 'GET, POST', 'Content-Type': 'application/json' } };
};
