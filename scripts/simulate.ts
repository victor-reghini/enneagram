// npm run simulate  — imprime a acurácia simulada do motor por modalidade e nível de ruído.
import { MODALITY_ORDER } from '../src/data/axes';
import { NOISE_LEVELS, simulate } from '../src/lib/simulation';

const N = Number(process.argv[2] ?? 4000);
const f = (x: number) => `${x.toFixed(1)}%`.padStart(7);

console.log(`Simulação Monte Carlo — ${N} respondentes sintéticos por célula (semente fixa)\n`);
for (const { label, params } of NOISE_LEVELS) {
  console.log(`# ${label} (ruído por item σ=${params.itemNoise})`);
  console.log('modalidade   tipo  top-2   asa  tri-tipo  inst.dom  inst.cego |  tipo+ref  asa+ref  (+itens)');
  for (const m of MODALITY_ORDER) {
    const r = simulate(m, N, 20260101, params);
    console.log(`${m.padEnd(10)} ${f(r.type)} ${f(r.typeTop2)} ${f(r.wing)} ${f(r.triType)}  ${f(r.dominantInstinct)}   ${f(r.blindInstinct)} | ${f(r.typeRefined)} ${f(r.wingRefined)}   (+${r.extraItems.toFixed(0)})`);
  }
  console.log('');
}
