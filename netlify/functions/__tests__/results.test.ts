import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LikertValue } from '../../../src/types/enneagram';

// Driver do Neon simulado: registra cada consulta e devolve linhas programadas.
const db = vi.hoisted(() => ({
  calls: [] as { text: string; values: unknown[] }[],
  rows: [] as unknown[],
  fail: false,
}));
vi.mock('@neondatabase/serverless', () => ({
  neon: () => (strings: TemplateStringsArray, ...values: unknown[]) => {
    db.calls.push({ text: strings.join('?'), values });
    return db.fail ? Promise.reject(new Error('boom')) : Promise.resolve(db.rows);
  },
}));

import { buildResult, questionsFor } from '../../../src/lib/psychometrics';
import { handler } from '../results';

// Respondente realista (T4 alto, demais eixos variados): sem alerta de qualidade, como os resultados anteriores ao alerta.
const LOW = [-2, -1, 0, -1];
const answers = Object.fromEntries(
  questionsFor('rapido').map((q, i) => [String(q.id), ((q.axis === 'T4' ? 2 : LOW[i % 4]) * q.polarity) as LikertValue]),
);
const result = buildResult('rapido', answers, 1_700_000_000_000);
// "Concordo" em tudo: gera o marcador q (alerta de qualidade).
const flagged = buildResult('rapido', Object.fromEntries(questionsFor('rapido').map((q) => [String(q.id), 2 as LikertValue])), 1_700_000_000_001);
const post = (body: unknown) => handler({ httpMethod: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) });
const get = (id: string) => handler({ httpMethod: 'GET', body: null, queryStringParameters: { id } });
const json = (r: { body: string }) => JSON.parse(r.body);

beforeEach(() => {
  db.calls = [];
  db.rows = [];
  db.fail = false;
  process.env.DATABASE_URL = 'postgres://user:pass@example.neon.tech/db';
  delete process.env.RESULT_SIGNING_SECRET;
});
afterEach(() => {
  delete process.env.DATABASE_URL;
  delete process.env.RESULT_SIGNING_SECRET;
});

describe('POST /api/results', () => {
  it('sem DATABASE_URL: não grava e avisa (app segue no modo local)', async () => {
    delete process.env.DATABASE_URL;
    const r = await post(result);
    expect(r.statusCode).toBe(200);
    expect(json(r)).toEqual({ saved: false, reason: 'database_not_configured' });
    expect(db.calls).toHaveLength(0);
  });

  it('rejeita JSON inválido, payload adulterado e payload grande', async () => {
    expect((await post('{nao-e-json')).statusCode).toBe(400);
    expect((await post({ ...result, s: result.s.map((v, i) => (i === 0 ? 100 : v)) })).statusCode).toBe(400);
    expect((await post('x'.repeat(5000))).statusCode).toBe(413);
    expect(db.calls).toHaveLength(0);
  });

  it('grava resultado válido (sem segredo: assinatura nula) e usa INSERT ... ON CONFLICT DO NOTHING', async () => {
    db.rows = [{ id: result.id }];
    const r = await post(result);
    expect(json(r)).toEqual({ saved: true, id: result.id });
    expect(db.calls).toHaveLength(1);
    expect(db.calls[0].text).toMatch(/ON CONFLICT \(id\) DO NOTHING/);
    expect(db.calls[0].values[0]).toBe(result.id);
    expect(db.calls[0].values[2]).toBeNull();
    expect(JSON.parse(db.calls[0].values[3] as string).mainType).toBe(4);
  });

  it('com RESULT_SIGNING_SECRET grava o HMAC esperado', async () => {
    process.env.RESULT_SIGNING_SECRET = 'segredo-de-teste';
    db.rows = [{ id: result.id }];
    await post(result);
    const canonical = `${result.id}|${result.t}|${result.m}|${result.n}|${result.s.join(',')}|${result.c.join(',')}`;
    expect(db.calls[0].values[2]).toBe(createHmac('sha256', 'segredo-de-teste').update(canonical).digest('hex'));
  });

  it('resultado com alerta de qualidade: q entra no HMAC; sem q o texto canônico não muda', async () => {
    expect(result.q).toBeUndefined();
    expect(flagged.q).toBe(3);
    process.env.RESULT_SIGNING_SECRET = 'segredo-de-teste';
    db.rows = [{ id: flagged.id }];
    await post(flagged);
    const canonical = `${flagged.id}|${flagged.t}|${flagged.m}|${flagged.n}|${flagged.s.join(',')}|${flagged.c.join(',')}|q3`;
    expect(db.calls[0].values[2]).toBe(createHmac('sha256', 'segredo-de-teste').update(canonical).digest('hex'));
    expect(JSON.parse(db.calls[0].values[1] as string).q).toBe(3);
  });

  it('id já existente: não sobrescreve', async () => {
    db.rows = [];
    expect(json(await post(result))).toEqual({ saved: false, reason: 'id_conflict' });
  });

  it('erro do banco → 502 sem vazar detalhes', async () => {
    db.fail = true;
    const r = await post(result);
    expect(r.statusCode).toBe(502);
    expect(r.body).not.toMatch(/boom|postgres|pass/);
  });
});

describe('GET /api/results', () => {
  it('valida o formato do id antes de consultar', async () => {
    expect((await get("x'; drop table enneagram_results;--")).statusCode).toBe(400);
    expect(db.calls).toHaveLength(0);
  });

  it('404 quando não existe', async () => {
    expect((await get('abcdef1234')).statusCode).toBe(404);
  });

  it('devolve resultado e meta', async () => {
    db.rows = [{ payload: result, signature: null, meta: { badge: '4 SX/SP' } }];
    const r = await get(result.id);
    expect(r.statusCode).toBe(200);
    expect(json(r).result).toEqual(result);
    expect(json(r).meta.badge).toBe('4 SX/SP');
  });

  it('com segredo: aceita HMAC correto e recusa linha adulterada no banco (409)', async () => {
    process.env.RESULT_SIGNING_SECRET = 'segredo-de-teste';
    const canonical = `${result.id}|${result.t}|${result.m}|${result.n}|${result.s.join(',')}|${result.c.join(',')}`;
    const good = createHmac('sha256', 'segredo-de-teste').update(canonical).digest('hex');

    db.rows = [{ payload: result, signature: good, meta: {} }];
    expect((await get(result.id)).statusCode).toBe(200);

    db.rows = [{ payload: result, signature: 'a'.repeat(64), meta: {} }];
    expect((await get(result.id)).statusCode).toBe(409);

    db.rows = [{ payload: result, signature: null, meta: {} }];
    expect((await get(result.id)).statusCode).toBe(409);
  });

  it('métodos não suportados → 405', async () => {
    expect((await handler({ httpMethod: 'DELETE', body: null })).statusCode).toBe(405);
  });
});
