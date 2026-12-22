import questionsJson from '../data/enneagramQuestions.json';
import { AXIS_ORDER, INSTINCTS, CENTERS, MODALITIES, TYPE_NUMBERS } from '../data/axes';
import type {
  Analysis,
  AxisId,
  CenterId,
  InstinctId,
  LikertValue,
  Modality,
  Question,
  StoredResult,
  TypeAxisId,
  TypeNumber,
} from '../types/enneagram';
import { signResult } from './validation';
import { responseQuality } from './quality';

export const QUESTION_BANK = questionsJson as Question[];

const TIER_RANK: Record<Question['tier'], number> = { rapido: 0, medio: 1, completo: 2, reserva: 3 };
const MODALITY_RANK: Record<Modality, number> = { rapido: 0, medio: 1, completo: 2 };

/** Itens da modalidade (cumulativo: médio ⊃ rápido, completo ⊃ médio). */
export function questionsFor(modality: Modality, bank: Question[] = QUESTION_BANK): Question[] {
  return bank.filter((q) => TIER_RANK[q.tier] <= MODALITY_RANK[modality]);
}

/** PRNG determinístico (mulberry32) para embaralhar o quiz de forma reprodutível. */
export function seededShuffle<T>(items: T[], seed: number): T[] {
  const out = items.slice();
  let s = seed >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Pontuação 0–100 por eixo. Cada resposta vai de -2 a +2; itens invertidos
 * multiplicam por -1. Eixo sem respostas fica em 50 (neutro).
 */
export function computeScores(
  answers: Record<string, LikertValue>,
  questions: Question[],
): Record<AxisId, number> {
  const sum = {} as Record<AxisId, number>;
  const count = {} as Record<AxisId, number>;
  for (const a of AXIS_ORDER) {
    sum[a] = 0;
    count[a] = 0;
  }
  for (const q of questions) {
    const v = answers[String(q.id)];
    if (v === undefined) continue;
    sum[q.axis] += v * q.polarity;
    count[q.axis] += 1;
  }
  const scores = {} as Record<AxisId, number>;
  for (const a of AXIS_ORDER) {
    const n = count[a];
    scores[a] = n === 0 ? 50 : Math.round(((sum[a] + 2 * n) / (4 * n)) * 100);
  }
  return scores;
}

/** Nº de itens respondidos por eixo. */
export function itemCounts(answers: Record<string, LikertValue>, questions: Question[]): Record<AxisId, number> {
  const counts = {} as Record<AxisId, number>;
  for (const a of AXIS_ORDER) counts[a] = 0;
  for (const q of questions) if (answers[String(q.id)] !== undefined) counts[q.axis] += 1;
  return counts;
}

export const vectorFromScores = (scores: Record<AxisId, number>): number[] => AXIS_ORDER.map((a) => scores[a]);

export function scoresFromVector(vector: number[]): Record<AxisId, number> {
  const scores = {} as Record<AxisId, number>;
  AXIS_ORDER.forEach((a, i) => {
    scores[a] = vector[i] ?? 50;
  });
  return scores;
}

/** Vizinhos imediatos no anel cíclico módulo 9 (1 ↔ 9). */
export function neighbors(n: TypeNumber): [TypeNumber, TypeNumber] {
  const prev = (n === 1 ? 9 : n - 1) as TypeNumber;
  const next = (n === 9 ? 1 : n + 1) as TypeNumber;
  return [prev, next];
}

/** Empates resolvem pela ordem natural (determinístico). */
function rankBy<T>(items: T[], score: (x: T) => number): T[] {
  return items
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => score(b.item) - score(a.item) || a.idx - b.idx)
    .map((x) => x.item);
}

const AMBIGUOUS_GAP = 5;

export function analyze(scores: Record<AxisId, number>): Analysis {
  const typeScore = (n: TypeNumber) => scores[`T${n}` as AxisId];

  const ranked = rankBy(TYPE_NUMBERS, typeScore);
  const mainType = ranked[0];
  const typeGap = typeScore(ranked[0]) - typeScore(ranked[1]);

  const [prev, next] = neighbors(mainType);
  const wing = typeScore(prev) === typeScore(next) ? null : typeScore(prev) > typeScore(next) ? prev : next;

  const triType = (Object.keys(CENTERS) as CenterId[])
    .map((c) => rankBy(CENTERS[c].types, typeScore)[0])
    .sort((a, b) => typeScore(b) - typeScore(a) || a - b);

  const stack = rankBy<InstinctId>(INSTINCTS, (i) => scores[i]) as [InstinctId, InstinctId, InstinctId];
  const blindInstinct = stack[2];

  const badge = `${mainType}${wing ? `w${wing}` : ''} ${stack[0]}/${stack[1]}`;

  return {
    scores,
    mainType,
    wing,
    triType,
    instinctStack: stack,
    blindInstinct,
    badge,
    typeGap,
    ambiguous: typeGap < AMBIGUOUS_GAP,
  };
}

const ID_ALPHABET = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateId(length = 10): string {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ID_ALPHABET[b % ID_ALPHABET.length]).join('');
}

export function buildResult(
  modality: Modality,
  answers: Record<string, LikertValue>,
  now: number = Date.now(),
): StoredResult {
  const questions = questionsFor(modality);
  const scores = computeScores(answers, questions);
  const answered = questions.filter((q) => answers[String(q.id)] !== undefined).length;
  const flags = responseQuality(answers, questions).flags;
  const base = {
    v: 1 as const,
    id: generateId(),
    t: now,
    m: modality,
    n: answered,
    s: vectorFromScores(scores),
    c: AXIS_ORDER.map((a) => itemCounts(answers, questions)[a]),
    ...(flags ? { q: flags } : {}),
  };
  return { ...base, sig: signResult(base) };
}

// ---- Refinamento adaptativo -------------------------------------------------------------------
// Depois do resultado, perguntas extras (itens "reserva") só sobre os tipos que disputam o topo:
// os 3 mais pontuados + os 2 vizinhos do tipo principal (para decidir a asa).

export function refinementAxes(a: Analysis): TypeAxisId[] {
  const byScore = rankBy(TYPE_NUMBERS, (n) => a.scores[`T${n}` as AxisId]);
  const set = new Set<TypeNumber>([...byScore.slice(0, 3), ...neighbors(a.mainType)]);
  return [...set].map((n) => `T${n}` as TypeAxisId);
}

export function refinementQuestions(a: Analysis, bank: Question[] = QUESTION_BANK): Question[] {
  const axes = new Set<AxisId>(refinementAxes(a));
  return bank.filter((q) => q.tier === 'reserva' && axes.has(q.axis));
}

/** Combina o resultado anterior (pontuação + contagem por eixo) com as respostas do refinamento. */
export function refineResult(
  prev: StoredResult,
  extraQuestions: Question[],
  extraAnswers: Record<string, LikertValue>,
  now: number = Date.now(),
): StoredResult {
  const extraScores = computeScores(extraAnswers, extraQuestions);
  const extraCounts = itemCounts(extraAnswers, extraQuestions);
  const s: number[] = [];
  const c: number[] = [];
  AXIS_ORDER.forEach((axis, i) => {
    const n0 = prev.c[i];
    const n1 = extraCounts[axis];
    // pct = (soma + 2n) / 4n  →  pontos = pct/100 · 4n
    const pts = (prev.s[i] / 100) * 4 * n0 + (extraScores[axis] / 100) * 4 * n1;
    c.push(n0 + n1);
    s.push(n0 + n1 === 0 ? 50 : Math.round((pts / (4 * (n0 + n1))) * 100));
  });
  // O alerta se mantém: continua valendo o do teste original, somado ao das respostas do refinamento.
  const flags = (prev.q ?? 0) | responseQuality(extraAnswers, extraQuestions).flags;
  const base = { v: 1 as const, id: generateId(), t: now, m: prev.m, n: c.reduce((x, y) => x + y, 0), s, c, ...(flags ? { q: flags } : {}) };
  return { ...base, sig: signResult(base) };
}

export const precisionOf = (m: Modality) => MODALITIES[m].precision;
