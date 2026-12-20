import { AXIS_ORDER, CENTERS, centerOfType, INSTINCT_META, TYPE_NAMES } from '../data/axes';
import { TYPE_CONTENT } from '../data/typeContent';
import type { Analysis, AxisId } from '../types/enneagram';
import { neighbors } from './psychometrics';

export interface Comparison {
  /** 0–100: proximidade geral entre os dois vetores de 12 eixos. */
  similarity: number;
  relation: string;
  synergy: string[];
  friction: string[];
  axisDiff: { axis: AxisId; a: number; b: number; diff: number }[];
}

function relationOf(a: Analysis, b: Analysis): string {
  const A = a.mainType;
  const B = b.mainType;
  if (A === B) return `Mesmo tipo (${A}): vocês se reconhecem rápido — e também compartilham os mesmos pontos cegos.`;
  const [p, n] = neighbors(A);
  if (B === p || B === n) return `Tipos vizinhos (${A} e ${B}): um é a “asa” do outro; há afinidade de linguagem com focos diferentes.`;
  if (TYPE_CONTENT[A].growth === B || TYPE_CONTENT[B].growth === A) {
    return `Linha de integração (${A} ↔ ${B}): um aponta para o outro como direção de crescimento — pode ser inspirador.`;
  }
  if (TYPE_CONTENT[A].stress === B || TYPE_CONTENT[B].stress === A) {
    return `Linha de estresse (${A} ↔ ${B}): sob pressão, um assume traços do outro — comunicação precisa de cuidado.`;
  }
  if (centerOfType(A) === centerOfType(B)) {
    return `Mesmo centro (${CENTERS[centerOfType(A)].label.replace('Centro ', '')}): processam o mundo de forma parecida.`;
  }
  return `Centros diferentes (${A} e ${B}): processam e decidem de formas distintas — complementar quando há curiosidade.`;
}

const CENTER_STYLE: Record<string, string> = {
  instintivo: 'age pela intuição corporal e pelo senso de controle',
  emocional: 'decide pelas relações, pela imagem e pelo que sente',
  racional: 'decide analisando, antecipando e buscando segurança',
};

export function compare(a: Analysis, b: Analysis): Comparison {
  const axisDiff = AXIS_ORDER.map((axis) => ({
    axis,
    a: a.scores[axis],
    b: b.scores[axis],
    diff: Math.abs(a.scores[axis] - b.scores[axis]),
  }));
  const similarity = Math.round(100 - axisDiff.reduce((s, x) => s + x.diff, 0) / axisDiff.length);

  const ta = TYPE_CONTENT[a.mainType];
  const tb = TYPE_CONTENT[b.mainType];
  const na = `Tipo ${a.mainType} (${TYPE_NAMES[a.mainType]})`;
  const nb = `Tipo ${b.mainType} (${TYPE_NAMES[b.mainType]})`;

  const synergy: string[] = [
    `${na} oferece ${ta.gives}.`,
    `${nb} oferece ${tb.gives}.`,
    `Na relação afetiva, ${na} precisa de ${ta.needs}; ${nb} precisa de ${tb.needs}. Nomear isso em voz alta evita muita adivinhação.`,
  ];
  const friction: string[] = [
    `No trabalho, ${na} é ${ta.workStyle}. ${nb} é ${tb.workStyle}.`,
    `O que mais tira ${na} do eixo: ${ta.trigger}.`,
    `O que mais tira ${nb} do eixo: ${tb.trigger}.`,
  ];

  const ca = centerOfType(a.mainType);
  const cb = centerOfType(b.mainType);
  if (ca !== cb) {
    synergy.push(`Quem é do centro ${ca} ${CENTER_STYLE[ca]}; quem é do centro ${cb} ${CENTER_STYLE[cb]}. Isso amplia o repertório do par.`);
    friction.push(`Diferença de centro: ${CENTER_STYLE[ca]} versus ${CENTER_STYLE[cb]} — o ritmo de decidir pode destoar.`);
  }
  if (a.mainType === b.mainType) {
    friction.push('Mesmo tipo: tendem a reforçar o mesmo ponto cego em vez de se corrigirem.');
  }

  const da = a.instinctStack[0];
  const db = b.instinctStack[0];
  if (da === db) {
    synergy.push(`Instinto dominante em comum (${INSTINCT_META[da].label}): compartilham prioridades do dia a dia.`);
  } else {
    friction.push(
      `Instintos dominantes diferentes (${INSTINCT_META[da].label} × ${INSTINCT_META[db].label}): o que cada um considera “urgente” na vida tende a divergir.`,
    );
  }
  if (a.blindInstinct === db && b.blindInstinct !== da) {
    synergy.push(`O instinto dominante de ${nb} cobre o instinto cego de ${na}: boa chance de complementaridade.`);
  } else if (b.blindInstinct === da && a.blindInstinct !== db) {
    synergy.push(`O instinto dominante de ${na} cobre o instinto cego de ${nb}: boa chance de complementaridade.`);
  }

  return { similarity, relation: relationOf(a, b), synergy, friction, axisDiff };
}
