import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { AXIS_ORDER } from '../../data/axes';
import type { AxisId, LikertValue, Modality } from '../../types/enneagram';
import { sha256Hex } from '../hash';
import {
  QUESTION_BANK,
  analyze,
  buildResult,
  computeScores,
  neighbors,
  questionsFor,
  refinementAxes,
  refinementQuestions,
  refineResult,
  scoresFromVector,
  seededShuffle,
} from '../psychometrics';
import { decodeResult, encodeResult, extractHashFromInput, parseStoredResult } from '../validation';

/** Responde "concordo totalmente" aos itens dos eixos em `high` e "discordo" aos demais. */
function answersFor(modality: Modality, high: Partial<Record<AxisId, number>>): Record<string, LikertValue> {
  const out: Record<string, LikertValue> = {};
  for (const q of questionsFor(modality)) {
    const level = (high[q.axis] ?? -2) as LikertValue; // valor "positivo" desejado no eixo
    out[String(q.id)] = (level * q.polarity) as LikertValue;
  }
  return out;
}

describe('banco de questões', () => {
  it('tem >= 240 itens, 20 por eixo, balanceados', () => {
    expect(QUESTION_BANK.length).toBeGreaterThanOrEqual(240);
    for (const axis of AXIS_ORDER) {
      const items = QUESTION_BANK.filter((q) => q.axis === axis);
      expect(items).toHaveLength(20);
      expect(items.filter((q) => q.polarity === -1)).toHaveLength(4);
    }
  });

  it('ids são únicos e textos não se repetem', () => {
    expect(new Set(QUESTION_BANK.map((q) => q.id)).size).toBe(QUESTION_BANK.length);
    expect(new Set(QUESTION_BANK.map((q) => q.text)).size).toBe(QUESTION_BANK.length);
  });

  it('modalidades têm 36 / 72 / 144 afirmativas (3 / 6 / 12 por eixo)', () => {
    expect(questionsFor('rapido')).toHaveLength(36);
    expect(questionsFor('medio')).toHaveLength(72);
    expect(questionsFor('completo')).toHaveLength(144);
    for (const axis of AXIS_ORDER) {
      expect(questionsFor('rapido').filter((q) => q.axis === axis)).toHaveLength(3);
      expect(questionsFor('medio').filter((q) => q.axis === axis)).toHaveLength(6);
      expect(questionsFor('completo').filter((q) => q.axis === axis)).toHaveLength(12);
    }
  });
});

describe('pontuação', () => {
  it('concordar totalmente com um eixo dá 100 e discordar dá 0', () => {
    const scores = computeScores(answersFor('medio', { T4: 2 }), questionsFor('medio'));
    expect(scores.T4).toBe(100);
    expect(scores.T1).toBe(0);
  });

  it('itens invertidos contam ao contrário', () => {
    const qs = questionsFor('completo').filter((q) => q.axis === 'T1');
    const allAgree = Object.fromEntries(qs.map((q) => [String(q.id), 2 as LikertValue]));
    const scores = computeScores(allAgree, qs);
    // 12 itens, 2 invertidos (posições 5 e 10): soma = 10*2 - 2*2 = 16 de 24 → (16+24)/48 = 83%
    expect(scores.T1).toBe(83);
  });

  it('eixo sem respostas fica neutro (50)', () => {
    expect(computeScores({}, questionsFor('rapido')).T3).toBe(50);
  });
});

describe('análise', () => {
  it('tipo principal, asa, tri-tipo e instinto cego', () => {
    const scores = scoresFromVector([40, 20, 30, 90, 70, 10, 20, 50, 60, 85, 60, 30]);
    // T4=90 principal; vizinhos T3=30 e T5=70 → asa 5
    // Centros: instintivo (8,9,1) → 9(60); emocional (2,3,4) → 4(90); racional (5,6,7) → 5(70)
    const a = analyze(scores);
    expect(a.mainType).toBe(4);
    expect(a.wing).toBe(5);
    expect(a.triType).toEqual([4, 5, 9]);
    expect(a.instinctStack).toEqual(['SP', 'SO', 'SX']);
    expect(a.blindInstinct).toBe('SX');
    expect(a.badge).toBe('4w5 SP/SO');
    expect(a.ambiguous).toBe(false);
  });

  it('anel módulo 9: vizinhos do 1 são 9 e 2; do 9 são 8 e 1', () => {
    expect(neighbors(1)).toEqual([9, 2]);
    expect(neighbors(9)).toEqual([8, 1]);
  });

  it('asa do tipo 9 pode ser o tipo 1 (ciclo)', () => {
    const scores = scoresFromVector([80, 10, 10, 10, 10, 10, 10, 40, 95, 50, 40, 30]);
    const a = analyze(scores);
    expect(a.mainType).toBe(9);
    expect(a.wing).toBe(1);
  });

  it('empate de vizinhos → sem asa; perfil quase empatado → ambíguo', () => {
    const a = analyze(scoresFromVector([50, 50, 10, 10, 10, 10, 10, 50, 52, 50, 40, 30]));
    expect(a.wing).toBeNull();
    expect(a.ambiguous).toBe(true);
    expect(a.badge).toBe('9 SP/SO');
  });

  it('fluxo completo: respostas → resultado assinado → hash → decodifica igual', () => {
    const result = buildResult('completo', answersFor('completo', { T8: 2, T7: 1, SX: 2, SP: 0, SO: -1 }), 1_700_000_000_000);
    const a = analyze(scoresFromVector(result.s));
    expect(a.mainType).toBe(8);
    expect(a.wing).toBe(7);
    expect(a.instinctStack[0]).toBe('SX');
    expect(a.blindInstinct).toBe('SO');
    expect(result.n).toBe(144);
    expect(decodeResult(encodeResult(result))).toEqual(result);
  });
});

describe('refinamento adaptativo', () => {
  const prev = buildResult('rapido', answersFor('rapido', { T4: 2, T5: 1, T9: 0, SX: 2 }), 1_700_000_000_000);
  const a = analyze(scoresFromVector(prev.s));

  it('pergunta só sobre os tipos em disputa, com itens reserva', () => {
    const axes = refinementAxes(a);
    expect(axes.length).toBeGreaterThanOrEqual(3);
    expect(axes.length).toBeLessThanOrEqual(5);
    const qs = refinementQuestions(a);
    expect(qs.every((q) => q.tier === 'reserva' && axes.includes(q.axis as never))).toBe(true);
    expect(qs.length).toBe(axes.length * 8);
  });

  it('combina com o resultado anterior: novo id, contagem somada, assinatura válida, eixos fora da disputa intactos', () => {
    const qs = refinementQuestions(a);
    const extra = Object.fromEntries(qs.map((q) => [String(q.id), (2 * q.polarity) as LikertValue]));
    const refined = refineResult(prev, qs, extra, 1_700_000_100_000);
    expect(refined.id).not.toBe(prev.id);
    expect(refined.n).toBe(prev.n + qs.length);
    expect(parseStoredResult(refined)).not.toBeNull();
    const untouched = AXIS_ORDER.findIndex((ax) => !qs.some((q) => q.axis === ax));
    expect(refined.s[untouched]).toBe(prev.s[untouched]);
    expect(refined.c[untouched]).toBe(prev.c[untouched]);
  });

  it('média ponderada correta: 3 itens a 100% + 8 itens a 100% continua 100%', () => {
    const qs = refinementQuestions(a);
    const extra = Object.fromEntries(qs.map((q) => [String(q.id), (2 * q.polarity) as LikertValue]));
    const refined = refineResult(prev, qs, extra);
    expect(a.mainType).toBe(4);
    const i = AXIS_ORDER.indexOf('T4');
    expect(refined.c[i]).toBe(prev.c[i] + 8);
    expect(refined.s[i]).toBe(100);
  });
});

describe('integridade do hash', () => {
  const base = buildResult('rapido', answersFor('rapido', { T2: 2 }), 1_700_000_000_000);

  it('rejeita pontuação alterada manualmente', () => {
    const forged = { ...base, s: base.s.map((v, i) => (i === 0 ? 100 : v)) };
    expect(parseStoredResult(forged)).toBeNull();
    expect(decodeResult(encodeResult(forged))).toBeNull();
  });

  it('rejeita lixo e valores fora da faixa', () => {
    expect(decodeResult('isso-nao-e-base64!!')).toBeNull();
    expect(parseStoredResult({ ...base, s: [...base.s.slice(0, 11), 101] })).toBeNull();
    expect(parseStoredResult({ ...base, s: base.s.slice(0, 11) })).toBeNull();
  });

  it('extrai o hash de um link completo', () => {
    const h = encodeResult(base);
    expect(extractHashFromInput(`https://site.app/results#data=${h}`)).toBe(h);
    expect(extractHashFromInput(h)).toBe(h);
    expect(extractHashFromInput('oi')).toBeNull();
  });
});

describe('utilitários', () => {
  it('sha256 confere com o do Node', () => {
    for (const s of ['', 'abc', 'enneaaxes/v1|ação|ñ', 'x'.repeat(200)]) {
      expect(sha256Hex(s)).toBe(createHash('sha256').update(s).digest('hex'));
    }
  });

  it('embaralhamento é determinístico por seed e preserva os itens', () => {
    const qs = questionsFor('rapido');
    const a = seededShuffle(qs, 42).map((q) => q.id);
    expect(a).toEqual(seededShuffle(qs, 42).map((q) => q.id));
    expect(a).not.toEqual(seededShuffle(qs, 43).map((q) => q.id));
    expect([...a].sort((x, y) => x - y)).toEqual(qs.map((q) => q.id).sort((x, y) => x - y));
  });
});
