// Experimento (não altera dados): vale a pena ter 1 item invertido por eixo na modalidade Rápida?
// Variante B troca, em cada eixo, o item da posição 3 (positivo, Rápido) pelo da posição 5 (invertido, Médio).
// Médio e Completo não mudam (os conjuntos acumulados são os mesmos). Rodar: npx vite-node scripts/experiment-rapido-reversed.ts
import bank from '../src/data/enneagramQuestions.json';
import { simulate, DEFAULT_PARAMS } from '../src/lib/simulation';
import type { Question } from '../src/types/enneagram';

const N = Number(process.argv[2] ?? 6000);
const items = bank as Question[];
const original = items.map((q) => q.tier);

function applyVariantB() {
  const axes = [...new Set(items.map((q) => q.axis))];
  for (const axis of axes) {
    const ofAxis = items.filter((q) => q.axis === axis).sort((a, b) => a.id - b.id);
    const pos3 = ofAxis[2];
    const pos5 = ofAxis[4];
    if (pos3.tier !== 'rapido' || pos5.polarity !== -1 || pos5.tier !== 'medio') throw new Error(`estrutura inesperada em ${axis}`);
    pos3.tier = 'medio';
    pos5.tier = 'rapido';
  }
}
function restore() {
  items.forEach((q, i) => (q.tier = original[i]));
}

const f = (x: number) => `${x.toFixed(1)}%`.padStart(7);
for (const acquiescence of [0.4, 0.8, 1.2]) {
  const params = { ...DEFAULT_PARAMS, acquiescence };
  const a = simulate('rapido', N, 20260101, params);
  applyVariantB();
  const b = simulate('rapido', N, 20260101, params);
  restore();
  console.log(`tendência a concordar σ=${acquiescence}:`);
  console.log(`  A (atual, 0 invertidos)    tipo ${f(a.type)}  top-2 ${f(a.typeTop2)}  asa ${f(a.wing)}  inst.dom ${f(a.dominantInstinct)}`);
  console.log(`  B (1 invertido por eixo)   tipo ${f(b.type)}  top-2 ${f(b.typeTop2)}  asa ${f(b.wing)}  inst.dom ${f(b.dominantInstinct)}`);
}
