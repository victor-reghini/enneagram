// npm run calibrate — varre limites do alerta de qualidade e mostra falsos alarmes x detecção por modalidade.
// Uso: npm run calibrate [N] ; os limites finais ficam em DEFAULT_THRESHOLDS (src/lib/quality.ts).
import { MODALITY_ORDER } from '../src/data/axes';
import { CARELESS, simulateQuality } from '../src/lib/qualitySimulation';
import { DEFAULT_THRESHOLDS, type QualityThresholds } from '../src/lib/quality';
import { DEFAULT_PARAMS, NOISE_LEVELS } from '../src/lib/simulation';

const N = Number(process.argv[2] ?? 3000);
const f = (x: number) => `${x.toFixed(1)}%`.padStart(6);

console.log(`Calibração do alerta de qualidade — ${N} respondentes por célula\n`);

console.log('# Varredura de limites (ruído padrão). falso alarme / detecção de "ao acaso"');
console.log('uniforme contradição | modalidade  falso-alarme  ao-acaso  concordo-tudo');
for (const uniformShare of [0.5, 0.6, 0.7]) {
  for (const contradiction of [0.15, 0.2, 0.25, 0.3, 0.4]) {
    const t: QualityThresholds = { ...DEFAULT_THRESHOLDS, uniformShare, contradiction };
    for (const m of MODALITY_ORDER) {
      const r = simulateQuality(m, N, t);
      console.log(`${uniformShare.toFixed(2).padStart(8)} ${contradiction.toFixed(2).padStart(9)} | ${m.padEnd(9)} ${f(r.falseAlarm.any)}  ${f(r.detection['ao-acaso'].any)}  ${f(r.detection['concordo-em-tudo'].any)}`);
    }
  }
}

console.log(`\n# Limites atuais: uniforme ≥ ${DEFAULT_THRESHOLDS.uniformShare}, contradição ≥ ${DEFAULT_THRESHOLDS.contradiction}`);
for (const { label, params } of [...NOISE_LEVELS, { label: 'tendência a concordar alta (σ=0.8)', params: { ...DEFAULT_PARAMS, acquiescence: 0.8 } }]) {
  console.log(`\n## respondentes normais: ${label}`);
  for (const m of MODALITY_ORDER) {
    const r = simulateQuality(m, N, DEFAULT_THRESHOLDS, params);
    console.log(`${m.padEnd(9)} falso alarme ${f(r.falseAlarm.any)} (uniforme ${f(r.falseAlarm.uniform)}, contradição ${f(r.falseAlarm.contradictory)}) | só no refinamento ${f(r.falseAlarmRefinement.any)}`);
  }
}
console.log('\n## respondentes no automático (detecção, qualquer alerta)');
console.log('modalidade  ' + CARELESS.map((c) => c.padEnd(18)).join(''));
for (const m of MODALITY_ORDER) {
  const r = simulateQuality(m, N, DEFAULT_THRESHOLDS);
  console.log(m.padEnd(11) + CARELESS.map((c) => f(r.detection[c].any).padEnd(18)).join(''));
}
