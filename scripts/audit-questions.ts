// npm run audit — relatório heurístico do banco de questões (ver docs/REVISAO_ITENS.md).
import bank from '../src/data/enneagramQuestions.json';
import { auditQuestions } from '../src/lib/questionAudit';
import type { Question } from '../src/types/enneagram';

const items = bank as Question[];
const byId = new Map(items.map((q) => [q.id, q]));
const a = auditQuestions(items);

console.log(`Itens: ${a.total}`);
console.log('Invertidos por modalidade acumulada:', a.reversedPerModality);
console.log('Mais longos:', a.longest.map((l) => `#${l.id} (${l.length})`).join(', '));
console.log(`\nPossíveis perguntas duplas (${a.doubleBarreled.length}):`, a.doubleBarreled.join(', '));
console.log(`Com termos absolutos (${a.absolutes.length}):`, a.absolutes.join(', '));
console.log(`\nPares muito parecidos (${a.nearDuplicates.length}):`);
for (const d of a.nearDuplicates) {
  console.log(` ${d.similarity.toFixed(2)} ${d.sameAxis ? 'mesmo eixo ' : 'EIXOS DIFERENTES'}  #${d.a} ${byId.get(d.a)!.axis}  ×  #${d.b} ${byId.get(d.b)!.axis}`);
}
