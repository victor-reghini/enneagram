import { describe, expect, it } from 'vitest';
import bankJson from '../../data/enneagramQuestions.json';
import { AXIS_ORDER } from '../../data/axes';
import { auditQuestions } from '../questionAudit';
import type { Question } from '../../types/enneagram';

const bank = bankJson as Question[];
const audit = auditQuestions(bank, 0.3);

describe('banco de questões', () => {
  it('tem 240 itens com ids únicos e consecutivos', () => {
    expect(bank).toHaveLength(240);
    expect(bank.map((q) => q.id)).toEqual(Array.from({ length: 240 }, (_, i) => i + 1));
  });

  it('é balanceado: 20 itens por eixo, 4 invertidos, 8 reserva', () => {
    for (const axis of AXIS_ORDER) {
      expect(audit.perAxis[axis], axis).toEqual({ items: 20, reversed: 4, reserva: 8 });
    }
  });

  it('as modalidades são cumulativas: 3 / 6 / 12 itens por eixo', () => {
    const count = (tiers: string[]) => bank.filter((q) => q.axis === 'T1' && tiers.includes(q.tier)).length;
    expect(count(['rapido'])).toBe(3);
    expect(count(['rapido', 'medio'])).toBe(6);
    expect(count(['rapido', 'medio', 'completo'])).toBe(12);
  });

  it('nenhum item é longo demais para uma escala Likert (≤ 100 caracteres)', () => {
    for (const q of bank) expect(q.text.length, `#${q.id}`).toBeLessThanOrEqual(100);
  });

  it('não há textos repetidos nem pares quase idênticos entre eixos diferentes', () => {
    expect(new Set(bank.map((q) => q.text)).size).toBe(bank.length);
    const crossAxis = audit.nearDuplicates.filter((d) => !d.sameAxis && d.similarity >= 0.4);
    expect(crossAxis).toEqual([]);
  });

  it('limitação conhecida: a modalidade Rápida não tem itens invertidos', () => {
    // Documentado em docs/REVISAO_ITENS.md. Se alguém mover invertidos para o tier "rapido",
    // este teste falha de propósito para lembrar de refazer `npm run simulate`.
    expect(audit.reversedPerModality).toEqual({ rapido: 0, medio: 12, completo: 24 });
  });
});
