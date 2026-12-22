export type TypeNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type InstinctId = 'SP' | 'SO' | 'SX';
export type TypeAxisId = `T${TypeNumber}`;
export type AxisId = TypeAxisId | InstinctId;

export type Modality = 'rapido' | 'medio' | 'completo';
export type LikertValue = -2 | -1 | 0 | 1 | 2;

export type CenterId = 'instintivo' | 'emocional' | 'racional';
export type GroupId = CenterId | 'instintos';

export interface Question {
  id: number;
  axis: AxisId;
  /** 1 = concordar indica o eixo; -1 = item invertido. */
  polarity: 1 | -1;
  /** Menor modalidade que inclui o item ('reserva' = fora das 3 modalidades). */
  tier: Modality | 'reserva';
  text: string;
}

/** Formato persistido / serializado no hash da URL (compacto de propósito). */
export interface StoredResult {
  v: 1;
  /** id curto (também usado em /r/{id}). */
  id: string;
  /** timestamp (ms) de criação. */
  t: number;
  /** modalidade. */
  m: Modality;
  /** quantidade de afirmativas respondidas. */
  n: number;
  /** 12 eixos (0–100), na ordem de AXIS_ORDER: T1..T9, SP, SO, SX. */
  s: number[];
  /** Nº de afirmativas respondidas em cada eixo (mesma ordem). Permite combinar com um refinamento. */
  c: number[];
  /** Alerta de qualidade das respostas (máscara de bits, ver lib/quality.ts). Ausente = sem alerta. */
  q?: number;
  /** assinatura de integridade (ver lib/validation.ts). */
  sig: string;
}

export interface Analysis {
  scores: Record<AxisId, number>;
  mainType: TypeNumber;
  wing: TypeNumber | null;
  /** Maior pontuação de cada centro, ordenado do mais alto ao mais baixo. */
  triType: TypeNumber[];
  /** Instintos do mais forte ao mais fraco. */
  instinctStack: [InstinctId, InstinctId, InstinctId];
  blindInstinct: InstinctId;
  /** Ex.: "4w5 SX/SP". */
  badge: string;
  /** Diferença (pontos) entre o 1º e o 2º tipo: indica o quão nítido é o perfil. */
  typeGap: number;
  /** true se o perfil é pouco discriminante (tipo principal quase empatado). */
  ambiguous: boolean;
}
