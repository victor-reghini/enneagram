// Auditoria estrutural e editorial do banco de questões (heurística, não substitui revisão humana).
// Usada por `npm run audit` (relatório) e por src/lib/__tests__/questionBank.test.ts (guarda de regressão).
import type { Question } from '../types/enneagram';

export interface NearDuplicate {
  a: number;
  b: number;
  sameAxis: boolean;
  similarity: number;
}

export interface BankAudit {
  total: number;
  perAxis: Record<string, { items: number; reversed: number; reserva: number }>;
  /** Eixos sem nenhum item invertido na modalidade (controle de aquiescência). */
  reversedPerModality: Record<'rapido' | 'medio' | 'completo', number>;
  longest: { id: number; length: number }[];
  /** Itens que juntam duas ideias ("e", "mas", ";") — candidatos a "pergunta dupla". */
  doubleBarreled: number[];
  /** Itens com absolutos que quase ninguém endossa (efeito teto/chão). */
  absolutes: number[];
  nearDuplicates: NearDuplicate[];
}

const STOP = new Set(
  'a o as os um uma de do da dos das em no na nos nas e ou que com para por se me meu minha meus minhas mais muito pouco como mas já só não eu sou tenho ter estou é são ao aos à às mesmo quando sem sobre entre até sinto sentir'.split(' '),
);

const ABSOLUTES = /\b(sempre|nunca|nenhum[a]?|nada|todo[s]?|toda[s]?|jamais|em tudo|tudo)\b/i;

function words(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP.has(w)),
  );
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

export function auditQuestions(bank: Question[], similarityThreshold = 0.25): BankAudit {
  const perAxis: BankAudit['perAxis'] = {};
  for (const q of bank) {
    const s = (perAxis[q.axis] ??= { items: 0, reversed: 0, reserva: 0 });
    s.items++;
    if (q.polarity === -1) s.reversed++;
    if (q.tier === 'reserva') s.reserva++;
  }

  const rank = { rapido: 0, medio: 1, completo: 2, reserva: 3 } as const;
  const reversedPerModality = {
    rapido: bank.filter((q) => rank[q.tier] <= 0 && q.polarity === -1).length,
    medio: bank.filter((q) => rank[q.tier] <= 1 && q.polarity === -1).length,
    completo: bank.filter((q) => rank[q.tier] <= 2 && q.polarity === -1).length,
  };

  const longest = [...bank]
    .sort((x, y) => y.text.length - x.text.length)
    .slice(0, 5)
    .map((q) => ({ id: q.id, length: q.text.length }));

  const doubleBarreled = bank
    .filter((q) => /;|,\s*(mas|e)\s|\s+mas\s+|\s+e\s+.*\s+e\s+/i.test(q.text) && q.text.length > 70)
    .map((q) => q.id);

  const absolutes = bank.filter((q) => ABSOLUTES.test(q.text)).map((q) => q.id);

  const tokens = bank.map((q) => words(q.text));
  const nearDuplicates: NearDuplicate[] = [];
  for (let i = 0; i < bank.length; i++) {
    for (let j = i + 1; j < bank.length; j++) {
      const similarity = jaccard(tokens[i], tokens[j]);
      if (similarity >= similarityThreshold) {
        nearDuplicates.push({ a: bank[i].id, b: bank[j].id, sameAxis: bank[i].axis === bank[j].axis, similarity: Math.round(similarity * 100) / 100 });
      }
    }
  }
  nearDuplicates.sort((x, y) => y.similarity - x.similarity);

  return { total: bank.length, perAxis, reversedPerModality, longest, doubleBarreled, absolutes, nearDuplicates };
}
