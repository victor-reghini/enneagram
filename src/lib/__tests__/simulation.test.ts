import { describe, expect, it } from 'vitest';
import { MODALITIES, MODALITY_ORDER } from '../../data/axes';
import { DEFAULT_PARAMS, simulate } from '../simulation';

// Mantém as porcentagens exibidas na UI (MODALITIES.precision*) honestas: se o banco de itens ou o
// motor mudarem, estes testes falham até os números serem recalculados com `npm run simulate`.
const N = 2500;
const TOL = 4; // pontos percentuais (erro-padrão da simulação ≈ 1 p.p. com N=2500)

describe('acurácia simulada por modalidade', () => {
  const results = Object.fromEntries(MODALITY_ORDER.map((m) => [m, simulate(m, N, 20260101, DEFAULT_PARAMS)])) as Record<
    (typeof MODALITY_ORDER)[number],
    ReturnType<typeof simulate>
  >;

  for (const m of MODALITY_ORDER) {
    it(`${m}: valores exibidos na UI batem com a simulação (±${TOL} p.p.)`, () => {
      expect(Math.abs(results[m].type - MODALITIES[m].precision)).toBeLessThanOrEqual(TOL);
      expect(Math.abs(results[m].typeTop2 - MODALITIES[m].precisionTop2)).toBeLessThanOrEqual(TOL);
    });
  }

  it('mais itens → mais acerto (rápido < médio < completo)', () => {
    expect(results.rapido.type).toBeLessThan(results.medio.type);
    expect(results.medio.type).toBeLessThan(results.completo.type);
  });

  it('top-2 sempre ≥ tipo exato', () => {
    for (const m of MODALITY_ORDER) expect(results[m].typeTop2).toBeGreaterThanOrEqual(results[m].type);
  });

  it('refinamento adaptativo melhora o tipo em todas as modalidades (≥ +5 p.p.)', () => {
    for (const m of MODALITY_ORDER) expect(results[m].typeRefined - results[m].type).toBeGreaterThanOrEqual(5);
  });

  it('refinar o Rápido (36+~36 itens) supera o Médio (72 itens fixos)', () => {
    expect(results.rapido.typeRefined).toBeGreaterThan(results.medio.type);
  });
});
