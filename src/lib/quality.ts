// Qualidade das respostas: sinaliza resultados pouco confiáveis por respostas "no automático".
//
// Dois sinais, calculados no fim do quiz (onde as respostas existem) e guardados como um marcador
// compacto opcional `q` no resultado:
//  - UNIFORM: uma mesma resposta domina (ex.: "concordo" em quase tudo, ou tudo "neutro").
//  - CONTRADICTORY: dentro do mesmo eixo, a pessoa concorda (ou discorda) ao mesmo tempo da afirmação e da
//    sua versão invertida. Só é possível medir porque todas as modalidades têm itens invertidos.
//
// É um sinal de ATENÇÃO, não um veredito: nunca bloqueia o resultado. Os limites abaixo foram calibrados por
// simulação (`npm run calibrate`) para dar poucos falsos alarmes em respondentes que seguem o modelo;
// com pessoas reais as taxas serão diferentes.
import type { LikertValue, Question } from '../types/enneagram';

export const QUALITY_FLAG = { UNIFORM: 1, CONTRADICTORY: 2 } as const;

export interface QualityThresholds {
  /** Fração mínima de respostas idênticas para marcar UNIFORM. */
  uniformShare: number;
  /** Índice mínimo de contradição (0–1) para marcar CONTRADICTORY. */
  contradiction: number;
  /** Mínimo de respostas para avaliar. */
  minAnswers: number;
}

export const DEFAULT_THRESHOLDS: QualityThresholds = { uniformShare: 0.6, contradiction: 0.3, minAnswers: 12 };

export interface QualityReport {
  /** Fração das respostas iguais à resposta mais frequente. */
  sameShare: number;
  /** 0–1: média, nos eixos avaliáveis, da concordância simultânea com itens opostos. */
  contradiction: number;
  /** Máscara de bits de QUALITY_FLAG (0 = sem alerta). */
  flags: number;
}

export function responseQuality(
  answers: Record<string, LikertValue>,
  questions: Question[],
  t: QualityThresholds = DEFAULT_THRESHOLDS,
): QualityReport {
  const answered = questions.filter((q) => answers[String(q.id)] !== undefined);
  if (answered.length < t.minAnswers) return { sameShare: 0, contradiction: 0, flags: 0 };

  const freq = new Map<number, number>();
  for (const q of answered) {
    const v = answers[String(q.id)];
    freq.set(v, (freq.get(v) ?? 0) + 1);
  }
  const sameShare = Math.max(...freq.values()) / answered.length;

  // Por eixo: média CRUA (sem inverter) dos itens positivos e dos invertidos. Quem é consistente concorda com um
  // lado e discorda do outro, então posMean e revMean têm sinais opostos. Mesmo sinal = contradição.
  const byAxis = new Map<string, { pos: number[]; rev: number[] }>();
  for (const q of answered) {
    const slot = byAxis.get(q.axis) ?? { pos: [], rev: [] };
    (q.polarity === 1 ? slot.pos : slot.rev).push(answers[String(q.id)]);
    byAxis.set(q.axis, slot);
  }
  let total = 0;
  let evaluated = 0;
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  for (const { pos, rev } of byAxis.values()) {
    if (pos.length === 0 || rev.length === 0) continue;
    total += Math.max(0, mean(pos) * mean(rev)) / 4;
    evaluated += 1;
  }
  const contradiction = evaluated === 0 ? 0 : total / evaluated;

  let flags = 0;
  if (sameShare >= t.uniformShare) flags |= QUALITY_FLAG.UNIFORM;
  if (contradiction >= t.contradiction) flags |= QUALITY_FLAG.CONTRADICTORY;
  return { sameShare, contradiction, flags };
}

export const hasQualityFlag = (q: number | undefined, flag: number): boolean => ((q ?? 0) & flag) !== 0;
