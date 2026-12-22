// Calibração do alerta de qualidade (src/lib/quality.ts) por simulação.
//
// Mede, para cada modalidade:
//  - falsos alarmes: % de respondentes que seguem o modelo (traço + ruído + tendência a concordar) e mesmo assim
//    recebem o alerta;
//  - detecção: % de respondentes "no automático" que recebem o alerta.
// Os respondentes "no automático" são modelos simples (todos concordam, todos discordam, mesma resposta em tudo,
// respostas ao acaso). Pessoas reais descuidadas serão mais variadas do que isso.
import type { LikertValue, Modality } from '../types/enneagram';
import { analyze, computeScores, questionsFor, refinementQuestions } from './psychometrics';
import { DEFAULT_PARAMS, clampLikert, drawProfile, gauss, mulberry32, type Params } from './simulation';
import { DEFAULT_THRESHOLDS, QUALITY_FLAG, responseQuality, type QualityThresholds } from './quality';

export type Careless = 'concordo-em-tudo' | 'discordo-de-tudo' | 'sempre-neutro' | 'ao-acaso';
export const CARELESS: Careless[] = ['concordo-em-tudo', 'discordo-de-tudo', 'sempre-neutro', 'ao-acaso'];

export interface Rates {
  any: number;
  uniform: number;
  contradictory: number;
}

export interface QualityMetrics {
  falseAlarm: Rates;
  /** Falso alarme olhando só as respostas do refinamento adaptativo (itens extras). */
  falseAlarmRefinement: Rates;
  detection: Record<Careless, Rates>;
  n: number;
}

const pct = (hit: number, n: number) => (100 * hit) / n;

function tally(flags: number[]): Rates {
  const n = flags.length;
  return {
    any: pct(flags.filter((f) => f !== 0).length, n),
    uniform: pct(flags.filter((f) => (f & QUALITY_FLAG.UNIFORM) !== 0).length, n),
    contradictory: pct(flags.filter((f) => (f & QUALITY_FLAG.CONTRADICTORY) !== 0).length, n),
  };
}

export function simulateQuality(
  modality: Modality,
  n: number,
  thresholds: QualityThresholds = DEFAULT_THRESHOLDS,
  params: Params = DEFAULT_PARAMS,
  seed = 20260101,
): QualityMetrics {
  const rand = mulberry32(seed);
  const questions = questionsFor(modality);

  const normal: number[] = [];
  const normalRefinement: number[] = [];
  for (let i = 0; i < n; i++) {
    const person = drawProfile(rand, params);
    const acq = gauss(rand) * params.acquiescence;
    const answers: Record<string, LikertValue> = {};
    for (const q of questions) {
      answers[String(q.id)] = clampLikert(person.theta[q.axis] * q.polarity + acq + gauss(rand) * params.itemNoise);
    }
    normal.push(responseQuality(answers, questions, thresholds).flags);

    const extraQuestions = refinementQuestions(analyze(computeScores(answers, questions)));
    const extra: Record<string, LikertValue> = {};
    for (const q of extraQuestions) {
      extra[String(q.id)] = clampLikert(person.theta[q.axis] * q.polarity + acq + gauss(rand) * params.itemNoise);
    }
    normalRefinement.push(responseQuality(extra, extraQuestions, thresholds).flags);
  }

  const detection = {} as Record<Careless, Rates>;
  for (const kind of CARELESS) {
    const flags: number[] = [];
    for (let i = 0; i < n; i++) {
      const answers: Record<string, LikertValue> = {};
      for (const q of questions) {
        let v: number;
        if (kind === 'concordo-em-tudo') v = 1.5 + gauss(rand) * 0.5;
        else if (kind === 'discordo-de-tudo') v = -1.5 + gauss(rand) * 0.5;
        else if (kind === 'sempre-neutro') v = 0;
        else v = Math.floor(rand() * 5) - 2;
        answers[String(q.id)] = clampLikert(v);
      }
      flags.push(responseQuality(answers, questions, thresholds).flags);
    }
    detection[kind] = tally(flags);
  }
  return { falseAlarm: tally(normal), falseAlarmRefinement: tally(normalRefinement), detection, n };
}
