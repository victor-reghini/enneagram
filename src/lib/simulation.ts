// Simulação Monte Carlo do motor psicométrico.
//
// O que isto É: uma medida reprodutível de quão bem o INSTRUMENTO (itens + pontuação) recupera o perfil
// LATENTE de respondentes sintéticos — isto é, o tipo/asa/tri-tipo/instintos que decorrem dos traços reais
// da própria pessoa (θ) — em cada modalidade. Sem ruído, a acurácia seria 100%: a perda vem só do ruído
// de resposta e do número de itens por eixo.
// O que isto NÃO É: validação psicométrica. Os respondentes seguem um modelo ASSUMIDO (ver `Params`);
// com pessoas reais a acurácia será diferente (provavelmente menor). Para validar de verdade é preciso
// coletar dados reais e medir teste-reteste / concordância com uma referência externa.

import { INSTINCTS, TYPE_NUMBERS, centerOfType } from '../data/axes';
import type { Analysis, AxisId, InstinctId, LikertValue, Modality, TypeNumber } from '../types/enneagram';
import {
  analyze,
  computeScores,
  itemCounts,
  neighbors,
  questionsFor,
  refinementQuestions,
  refineResult,
  scoresFromVector,
  vectorFromScores,
} from './psychometrics';
import { AXIS_ORDER } from '../data/axes';
import type { StoredResult } from '../types/enneagram';

export interface Params {
  /** Desvio-padrão do ruído de resposta por item (em pontos da escala -2..2). */
  itemNoise: number;
  /** Desvio-padrão da tendência individual a concordar (acquiescence), igual para todos os itens. */
  acquiescence: number;
  /** Variação do traço de cada pessoa em cada eixo (perfis reais nunca são "canônicos"). */
  personVariance: number;
}

export const DEFAULT_PARAMS: Params = { itemNoise: 1.0, acquiescence: 0.4, personVariance: 0.35 };

/** Níveis latentes médios (escala -2..2) do perfil verdadeiro. */
const LEVEL = { main: 1.0, wing: 0.5, triBoost: 0.6, base: 0, instinct: [0.9, 0.2, -0.6] as const };

export function mulberry32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gauss(rand: () => number): number {
  const u = Math.max(rand(), 1e-12);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

export interface TrueProfile {
  /** Traços latentes (-2..2) por eixo. */
  theta: Record<AxisId, number>;
  /** Perfil que decorre dos traços latentes, pela MESMA regra de `analyze`. */
  truth: Analysis;
}

export function drawProfile(rand: () => number, p: Params): TrueProfile {
  const pick = <T>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
  const main = pick(TYPE_NUMBERS);
  const wing = pick(neighbors(main));
  const tri = new Set<TypeNumber>([main]);
  // população: principal + 1 tipo sorteado de cada um dos outros dois centros ganha reforço (tri-tipo "nominal"): o tipo principal + 1 tipo sorteado de cada um dos outros dois centros
  const others = (['instintivo', 'emocional', 'racional'] as const).filter((c) => c !== centerOfType(main));
  for (const c of others) tri.add(pick(TYPE_NUMBERS.filter((t) => centerOfType(t) === c)));

  const order = [...INSTINCTS].sort(() => rand() - 0.5) as [InstinctId, InstinctId, InstinctId];
  const theta = {} as Record<AxisId, number>;
  for (const t of TYPE_NUMBERS) {
    let v = LEVEL.base;
    if (t === main) v = LEVEL.main;
    else if (t === wing) v = LEVEL.wing;
    else if (tri.has(t)) v = LEVEL.triBoost;
    theta[`T${t}` as AxisId] = v + gauss(rand) * p.personVariance;
  }
  order.forEach((ins, i) => {
    theta[ins] = LEVEL.instinct[i] + gauss(rand) * p.personVariance;
  });
  return { theta, truth: analyze(theta) };
}

export const clampLikert = (x: number) => Math.max(-2, Math.min(2, Math.round(x))) as LikertValue;

export interface Metrics {
  /** Tipo principal correto. */
  type: number;
  /** Tipo verdadeiro está entre os 2 tipos mais pontuados. */
  typeTop2: number;
  /** Tipo principal correto APÓS o refinamento adaptativo (e nº médio de itens extras). */
  typeRefined: number;
  wingRefined: number;
  extraItems: number;
  /** Asa correta (dado o perfil completo). */
  wing: number;
  /** Tri-tipo (conjunto) correto. */
  triType: number;
  /** Instinto dominante correto. */
  dominantInstinct: number;
  /** Instinto cego correto. */
  blindInstinct: number;
  n: number;
}

export function simulate(modality: Modality, n: number, seed = 20260101, params: Params = DEFAULT_PARAMS): Metrics {
  const rand = mulberry32(seed);
  const questions = questionsFor(modality);
  const hits = { type: 0, typeTop2: 0, typeRefined: 0, wingRefined: 0, wing: 0, triType: 0, dominantInstinct: 0, blindInstinct: 0 };
  let extraTotal = 0;

  for (let i = 0; i < n; i++) {
    const person = drawProfile(rand, params);
    const acq = gauss(rand) * params.acquiescence;
    const answers: Record<string, LikertValue> = {};
    for (const q of questions) {
      answers[String(q.id)] = clampLikert(person.theta[q.axis] * q.polarity + acq + gauss(rand) * params.itemNoise);
    }
    const scores = computeScores(answers, questions);
    const a = analyze(scores);
    const t = person.truth;
    if (a.mainType === t.mainType) hits.type++;
    const top2 = [...TYPE_NUMBERS].sort((x, y) => scores[`T${y}` as AxisId] - scores[`T${x}` as AxisId] || x - y).slice(0, 2);
    if (top2.includes(t.mainType)) hits.typeTop2++;

    // refinamento adaptativo: itens "reserva" só dos tipos que disputam o topo
    const extraQs = refinementQuestions(a);
    const extraAnswers: Record<string, LikertValue> = {};
    for (const q of extraQs) {
      extraAnswers[String(q.id)] = clampLikert(person.theta[q.axis] * q.polarity + acq + gauss(rand) * params.itemNoise);
    }
    const counts = itemCounts(answers, questions);
    const prev = { v: 1, id: 'sim', t: 0, m: modality, n: 0, s: vectorFromScores(scores), c: AXIS_ORDER.map((x) => counts[x]), sig: '' } as StoredResult;
    const refined = analyze(scoresFromVector(refineResult(prev, extraQs, extraAnswers, 0).s));
    extraTotal += extraQs.length;
    if (refined.mainType === t.mainType) hits.typeRefined++;
    if (refined.mainType === t.mainType && refined.wing === t.wing) hits.wingRefined++;
    if (a.mainType === t.mainType && a.wing === t.wing) hits.wing++;
    if (a.triType.length === t.triType.length && new Set(t.triType).size === new Set([...t.triType, ...a.triType]).size) hits.triType++;
    if (a.instinctStack[0] === t.instinctStack[0]) hits.dominantInstinct++;
    if (a.blindInstinct === t.blindInstinct) hits.blindInstinct++;
  }
  const pct = (x: number) => (x / n) * 100;
  return {
    type: pct(hits.type),
    typeTop2: pct(hits.typeTop2),
    typeRefined: pct(hits.typeRefined),
    wingRefined: pct(hits.wingRefined),
    extraItems: extraTotal / n,
    wing: pct(hits.wing),
    triType: pct(hits.triType),
    dominantInstinct: pct(hits.dominantInstinct),
    blindInstinct: pct(hits.blindInstinct),
    n,
  };
}

export const NOISE_LEVELS: { label: string; params: Params }[] = [
  { label: 'ruído baixo', params: { ...DEFAULT_PARAMS, itemNoise: 0.8 } },
  { label: 'ruído padrão', params: DEFAULT_PARAMS },
  { label: 'ruído alto', params: { ...DEFAULT_PARAMS, itemNoise: 1.2 } },
];
