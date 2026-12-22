import { z } from 'zod';
import { sha256Hex } from './hash';
import type { StoredResult } from '../types/enneagram';

export const ModalitySchema = z.enum(['rapido', 'medio', 'completo']);

export const LikertValueSchema = z.number().int().min(-2).max(2);

/** Payload enviado pelo quiz ao finalizar (validado antes de qualquer cálculo). */
export const QuizSubmissionSchema = z.object({
  modality: ModalitySchema,
  answers: z.record(z.string().regex(/^\d+$/), LikertValueSchema),
});

const unsignedShape = {
  v: z.literal(1),
  id: z.string().regex(/^[A-Za-z0-9_-]{6,24}$/),
  t: z.number().int().positive(),
  m: ModalitySchema,
  n: z.number().int().min(1).max(240),
  s: z.array(z.number().int().min(0).max(100)).length(12),
  c: z.array(z.number().int().min(0).max(20)).length(12),
  q: z.number().int().min(1).max(3).optional(),
};

export const StoredResultSchema = z.object({ ...unsignedShape, sig: z.string().regex(/^[0-9a-f]{16}$/) });

type Unsigned = Omit<StoredResult, 'sig'>;

/**
 * Assinatura de integridade do resultado.
 *
 * LIMITE (importante): o sal abaixo é público (vai no bundle). Isso detecta
 * edição acidental/casual do hash da URL, mas NÃO impede quem lê o código de
 * forjar uma assinatura. A garantia forte é a assinatura HMAC feita no servidor
 * (RESULT_SIGNING_SECRET) para resultados gravados no banco — Fase 2.
 */
const PUBLIC_SALT = 'enneaaxes/v1';

export function signResult(r: Unsigned): string {
  // `q` só entra na assinatura quando existe: resultados antigos (sem q) continuam válidos.
  const quality = r.q ? `|q${r.q}` : '';
  return sha256Hex(`${PUBLIC_SALT}|${r.v}|${r.id}|${r.t}|${r.m}|${r.n}|${r.s.join(',')}|${r.c.join(',')}${quality}`).slice(0, 16);
}

export function isSignatureValid(r: StoredResult): boolean {
  return signResult(r) === r.sig;
}

/** Valida estrutura + assinatura. Retorna null se inválido/adulterado. */
export function parseStoredResult(value: unknown): StoredResult | null {
  const parsed = StoredResultSchema.safeParse(value);
  if (!parsed.success) return null;
  return isSignatureValid(parsed.data) ? parsed.data : null;
}

// ---- Base64 URL-safe (cabe em /results#data=...) -------------------------------------------------

export function encodeResult(r: StoredResult): string {
  const bytes = new TextEncoder().encode(JSON.stringify(r));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeResult(raw: string): StoredResult | null {
  try {
    const cleaned = raw.trim().replace(/^#?data=/, '');
    const b64 = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return parseStoredResult(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}

/** Aceita: hash puro, "#data=...", ou um link completo de resultado. */
export function extractHashFromInput(input: string): string | null {
  const trimmed = input.trim();
  const m = trimmed.match(/[#&?]data=([A-Za-z0-9_-]+)/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{40,}$/.test(trimmed) ? trimmed : null;
}

/** IDs do banco são curtos; hashes são longos. */
export const looksLikeId = (v: string) => /^[A-Za-z0-9_-]{6,24}$/.test(v);
