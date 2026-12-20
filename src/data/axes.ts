import type { AxisId, CenterId, GroupId, InstinctId, Modality, TypeNumber } from '../types/enneagram';

export const TYPE_NUMBERS: TypeNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const INSTINCTS: InstinctId[] = ['SP', 'SO', 'SX'];

/** Ordem do vetor de 12 eixos usado em toda a aplicação (e no hash da URL). */
export const AXIS_ORDER: AxisId[] = [...TYPE_NUMBERS.map((n) => `T${n}` as AxisId), ...INSTINCTS];

export const CENTERS: Record<CenterId, { label: string; types: TypeNumber[]; color: string }> = {
  instintivo: { label: 'Centro Instintivo', types: [8, 9, 1], color: '#e0674a' },
  emocional: { label: 'Centro Emocional', types: [2, 3, 4], color: '#34d399' },
  racional: { label: 'Centro Racional', types: [5, 6, 7], color: '#38bdf8' },
};

export const INSTINCT_META: Record<InstinctId, { label: string; short: string; color: string }> = {
  SP: { label: 'Autopreservação', short: 'SP', color: '#f59e0b' },
  SO: { label: 'Social', short: 'SO', color: '#a78bfa' },
  SX: { label: 'Sexual / Transmissão', short: 'SX', color: '#e879f9' },
};

export function centerOfType(n: TypeNumber): CenterId {
  return (Object.keys(CENTERS) as CenterId[]).find((c) => CENTERS[c].types.includes(n))!;
}

export const TYPE_NAMES: Record<TypeNumber, string> = {
  1: 'Perfeccionista',
  2: 'Ajudante',
  3: 'Realizador',
  4: 'Individualista',
  5: 'Investigador',
  6: 'Leal',
  7: 'Entusiasta',
  8: 'Desafiador',
  9: 'Pacificador',
};

export interface AxisMeta {
  id: AxisId;
  label: string;
  /** Rótulo curto exibido nas barras. */
  short: string;
  group: GroupId;
  color: string;
}

export const AXES: AxisMeta[] = AXIS_ORDER.map((id) => {
  if (id === 'SP' || id === 'SO' || id === 'SX') {
    return { id, label: INSTINCT_META[id].label, short: id, group: 'instintos', color: INSTINCT_META[id].color };
  }
  const n = Number(id.slice(1)) as TypeNumber;
  const center = centerOfType(n);
  return { id, label: TYPE_NAMES[n], short: `Tipo ${n}`, group: center, color: CENTERS[center].color };
});

export const AXIS_BY_ID = Object.fromEntries(AXES.map((a) => [a.id, a])) as Record<AxisId, AxisMeta>;

/** Grupos na ordem de exibição das barras. */
export const GROUPS: { id: GroupId; label: string; color: string; axes: AxisId[] }[] = [
  { id: 'instintivo', label: CENTERS.instintivo.label + ' · 8 · 9 · 1', color: CENTERS.instintivo.color, axes: ['T8', 'T9', 'T1'] },
  { id: 'emocional', label: CENTERS.emocional.label + ' · 2 · 3 · 4', color: CENTERS.emocional.color, axes: ['T2', 'T3', 'T4'] },
  { id: 'racional', label: CENTERS.racional.label + ' · 5 · 6 · 7', color: CENTERS.racional.color, axes: ['T5', 'T6', 'T7'] },
  { id: 'instintos', label: 'Instintos · SP · SO · SX', color: '#a78bfa', axes: ['SP', 'SO', 'SX'] },
];

export const MODALITIES: Record<
  Modality,
  {
    label: string;
    perAxis: number;
    questions: number;
    time: string;
    /** % de acerto do tipo EXATO — SIMULADO (ver src/lib/simulation.ts; garantido por teste). */
    precision: number;
    /** % em que o tipo verdadeiro está entre os 2 mais pontuados — SIMULADO. */
    precisionTop2: number;
    blurb: string;
  }
> = {
  rapido: {
    label: 'Rápido',
    perAxis: 3,
    questions: 36,
    time: '5–6 min',
    precision: 42,
    precisionTop2: 65,
    blurb: 'Triagem inicial: uma boa primeira hipótese do seu tipo.',
  },
  medio: {
    label: 'Médio',
    perAxis: 6,
    questions: 72,
    time: '10–12 min',
    precision: 52,
    precisionTop2: 74,
    blurb: 'Definição confiável de tipo e asa.',
  },
  completo: {
    label: 'Completo',
    perAxis: 12,
    questions: 144,
    time: '22–25 min',
    precision: 62,
    precisionTop2: 84,
    blurb: 'Resolução do tri-tipo e do instinto cego.',
  },
};

export const MODALITY_ORDER: Modality[] = ['rapido', 'medio', 'completo'];
