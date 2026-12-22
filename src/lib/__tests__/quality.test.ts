import { describe, expect, it } from 'vitest';
import { DEFAULT_THRESHOLDS, QUALITY_FLAG, hasQualityFlag, responseQuality } from '../quality';
import { buildResult, questionsFor, refineResult, refinementQuestions, analyze, scoresFromVector } from '../psychometrics';
import { decodeResult, encodeResult, isSignatureValid, parseStoredResult, signResult } from '../validation';
import { simulateQuality } from '../qualitySimulation';
import type { LikertValue, Modality } from '../../types/enneagram';

const allAnswers = (modality: Modality, fn: (polarity: 1 | -1, axis: string) => number) => {
  const answers: Record<string, LikertValue> = {};
  for (const q of questionsFor(modality)) answers[String(q.id)] = fn(q.polarity, q.axis) as LikertValue;
  return answers;
};

describe('responseQuality', () => {
  it('"concordo" em tudo é marcado como uniforme e contraditório, em todas as modalidades', () => {
    for (const m of ['rapido', 'medio', 'completo'] as const) {
      const r = responseQuality(allAnswers(m, () => 2), questionsFor(m));
      expect(r.sameShare, m).toBe(1);
      expect(r.flags, m).toBe(QUALITY_FLAG.UNIFORM | QUALITY_FLAG.CONTRADICTORY);
    }
  });

  it('tudo "neutro" é uniforme, mas não contraditório', () => {
    const r = responseQuality(allAnswers('medio', () => 0), questionsFor('medio'));
    expect(r.flags).toBe(QUALITY_FLAG.UNIFORM);
    expect(r.contradiction).toBe(0);
  });

  it('um respondente coerente (concorda com o eixo e discorda do invertido) não recebe alerta', () => {
    // T4, SX e T5 altos; os demais eixos variam de -2 a 0. Itens invertidos recebem a resposta oposta à do eixo.
    const high = new Set(['T4', 'SX', 'T5']);
    const low: Record<string, number> = { T1: -2, T2: -1, T3: 0, T6: -1, T7: -2, T8: -1, T9: 0, SP: -1, SO: -2 };
    const answers = allAnswers('medio', (polarity, axis) => (high.has(axis) ? 2 : low[axis]) * polarity);
    const r = responseQuality(answers, questionsFor('medio'));
    expect(r.flags).toBe(0);
    expect(r.contradiction).toBe(0);
  });

  it('não avalia com poucas respostas', () => {
    const qs = questionsFor('rapido').slice(0, 5);
    const answers: Record<string, LikertValue> = {};
    for (const q of qs) answers[String(q.id)] = 2;
    expect(responseQuality(answers, qs).flags).toBe(0);
  });

  it('hasQualityFlag lida com q ausente', () => {
    expect(hasQualityFlag(undefined, QUALITY_FLAG.UNIFORM)).toBe(false);
    expect(hasQualityFlag(3, QUALITY_FLAG.CONTRADICTORY)).toBe(true);
  });
});

describe('marcador q no resultado', () => {
  it('buildResult só grava q quando há alerta', () => {
    const lows = ['T1', 'T2', 'T3', 'T5', 'T6', 'T7', 'T8', 'T9', 'SP', 'SO', 'SX'];
    const ok = buildResult('medio', allAnswers('medio', (p, a) => (a === 'T4' ? 2 : [-2, -1, 0][lows.indexOf(a) % 3]) * p));
    expect('q' in ok).toBe(false);
    const bad = buildResult('medio', allAnswers('medio', () => 2));
    expect(bad.q).toBe(3);
  });

  it('assinatura cobre q; resultados antigos (sem q) continuam válidos', () => {
    const bad = buildResult('rapido', allAnswers('rapido', () => 2));
    expect(isSignatureValid(bad)).toBe(true);
    expect(isSignatureValid({ ...bad, q: 1 })).toBe(false); // adulterar q invalida a assinatura
    const { q: _q, ...legacy } = bad;
    expect(isSignatureValid({ ...legacy, sig: signResult(legacy) })).toBe(true);
    // resultado sem q, como gerado antes desta função existir
    const old = { v: 1 as const, id: 'abcdefghij', t: 1, m: 'medio' as const, n: 72, s: Array(12).fill(50), c: Array(12).fill(6) };
    expect(parseStoredResult({ ...old, sig: signResult(old) })).not.toBeNull();
  });

  it('sobrevive ao hash da URL (encode/decode)', () => {
    const bad = buildResult('rapido', allAnswers('rapido', () => 2));
    expect(decodeResult(encodeResult(bad))?.q).toBe(3);
  });

  it('o refinamento herda o alerta do teste original', () => {
    const prev = buildResult('rapido', allAnswers('rapido', () => 2));
    const analysis = analyze(scoresFromVector(prev.s));
    const extraQs = refinementQuestions(analysis);
    const extra: Record<string, LikertValue> = {};
    for (const q of extraQs) extra[String(q.id)] = (q.axis === 'T4' ? 2 : -1) * q.polarity as LikertValue;
    const refined = refineResult(prev, extraQs, extra);
    expect(refined.q).toBe(prev.q);
    expect(parseStoredResult(refined)).not.toBeNull();
  });
});

describe('calibração (simulação)', () => {
  it('poucos falsos alarmes em respondentes normais e detecção total de "concordo em tudo"', () => {
    for (const m of ['rapido', 'medio', 'completo'] as const) {
      const r = simulateQuality(m, 700, DEFAULT_THRESHOLDS);
      expect(r.falseAlarm.any, `${m} falso alarme`).toBeLessThanOrEqual(2);
      expect(r.falseAlarmRefinement.any, `${m} falso alarme refinamento`).toBeLessThanOrEqual(2);
      expect(r.detection['concordo-em-tudo'].any, m).toBeGreaterThanOrEqual(99);
      expect(r.detection['sempre-neutro'].any, m).toBe(100);
    }
  });
});
