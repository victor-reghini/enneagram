import type { LikertValue, Modality, StoredResult } from '../types/enneagram';
import { decodeResult, encodeResult, parseStoredResult } from './validation';

const KEYS = {
  latest: 'enneaaxes_latest_v1',
  byId: 'enneaaxes_by_id_v1',
  progress: 'enneaaxes_progress_v1',
};

// localStorage pode lançar (modo privado, cota) — mantém um espelho em memória.
const memory = new Map<string, string>();

function read(key: string): string | null {
  try {
    const v = localStorage.getItem(key);
    if (v !== null) return v;
  } catch {
    /* usa memória */
  }
  return memory.get(key) ?? null;
}

function write(key: string, value: string): void {
  memory.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {
    /* só memória */
  }
}

function remove(key: string): void {
  memory.delete(key);
  try {
    localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}

function readJson<T>(key: string): T | null {
  const raw = read(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

// ---- Progresso do quiz --------------------------------------------------------------------------

export interface QuizProgress {
  modality: Modality;
  seed: number;
  index: number;
  answers: Record<string, LikertValue>;
  updatedAt: number;
}

export const saveProgress = (p: QuizProgress) => write(KEYS.progress, JSON.stringify(p));
export const loadProgress = () => readJson<QuizProgress>(KEYS.progress);
export const clearProgress = () => remove(KEYS.progress);

// ---- Resultados ---------------------------------------------------------------------------------

/**
 * `asMine`: só o resultado de quem acabou de fazer o teste vira "o meu último resultado".
 * Resultados abertos por link de outras pessoas ficam apenas no cache por id.
 */
export function saveResultLocally(result: StoredResult, { asMine = false }: { asMine?: boolean } = {}): void {
  if (asMine) write(KEYS.latest, JSON.stringify(result));
  const map = readJson<Record<string, unknown>>(KEYS.byId) ?? {};
  map[result.id] = result;
  write(KEYS.byId, JSON.stringify(map));
}

export function getLatestResult(): StoredResult | null {
  return parseStoredResult(readJson(KEYS.latest));
}

export function getLocalResultById(id: string): StoredResult | null {
  const map = readJson<Record<string, unknown>>(KEYS.byId);
  return parseStoredResult(map?.[id] ?? null);
}

/**
 * Fase 1 + 2: guarda no navegador e, se o servidor tiver banco configurado,
 * também grava via Netlify Function e devolve a rota curta /r/{id}.
 * Sem banco (ou offline) o resultado continua 100% acessível pelo hash da URL.
 */
export async function persistResult(result: StoredResult): Promise<{ path: string; remote: boolean }> {
  saveResultLocally(result, { asMine: true });
  const hash = encodeResult(result);
  try {
    const res = await fetch('/api/results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(result),
    });
    if (res.ok) {
      const data = (await res.json()) as { saved?: boolean; id?: string };
      if (data.saved && data.id) return { path: `/r/${data.id}#data=${hash}`, remote: true };
    }
  } catch {
    /* sem rede ou sem /api: segue no modo local */
  }
  return { path: `/results#data=${hash}`, remote: false };
}

/** Resolve um resultado por hash (sem rede), por id local ou, por último, pelo banco. */
export async function resolveResult(params: { hash?: string; id?: string }): Promise<StoredResult | null> {
  if (params.hash) {
    const decoded = decodeResult(params.hash);
    if (decoded) {
      saveResultLocally(decoded);
      return decoded;
    }
  }
  if (params.id) {
    const local = getLocalResultById(params.id);
    if (local) return local;
    try {
      const res = await fetch(`/api/results?id=${encodeURIComponent(params.id)}`);
      if (res.ok) {
        const data = (await res.json()) as { result?: unknown };
        const parsed = parseStoredResult(data.result ?? null);
        if (parsed) {
          saveResultLocally(parsed);
          return parsed;
        }
      }
    } catch {
      /* offline */
    }
  }
  return null;
}
