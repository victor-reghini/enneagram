import { Link } from 'react-router-dom';
import { AxisBars } from '../components/AxisBars';
import { AXIS_BY_ID, GROUPS, MODALITIES, MODALITY_ORDER } from '../data/axes';
import { INSTINCT_CONTENT, TYPE_CONTENT } from '../data/typeContent';
import type { InstinctId, TypeNumber } from '../types/enneagram';
import { loadProgress } from '../lib/storage';
import { scoresFromVector } from '../lib/psychometrics';
import { useSeo } from '../lib/useSeo';

// Perfil ilustrativo (não é de ninguém): [T1..T9, SP, SO, SX]
const SAMPLE = scoresFromVector([42, 35, 28, 88, 72, 40, 30, 22, 45, 61, 34, 82]);

const FAQ = [
  {
    q: 'Quanto tempo leva?',
    a: 'De 5 a 25 minutos, conforme a modalidade. Você pode parar no meio: o progresso fica salvo no seu navegador.',
  },
  {
    q: 'Por que 12 eixos e não só “o seu número”?',
    a: 'Porque ninguém é um único tipo puro. Medimos os 9 tipos e os 3 instintos de forma independente, e a partir deles calculamos tipo principal, asa, tri-tipo e instinto cego.',
  },
  {
    q: 'Qual a base teórica?',
    a: 'O protocolo é inspirado na tradição do Eneagrama de personalidade (incluindo a lógica de testes como o RHETI) e na teoria das variantes instintivas de Claudio Naranjo. As afirmativas são originais.',
  },
  {
    q: 'O quanto posso confiar no resultado?',
    a: 'Use como ponto de partida para se observar, não como diagnóstico. As porcentagens mostradas vêm de uma simulação do motor (respondentes sintéticos), não de pessoas reais: indicam o quanto o teste recupera o perfil de quem responde, e não substituem validação estatística. Perfis disputados podem ser refinados com perguntas extras ao final.',
  },
  {
    q: 'Meus dados vão para algum servidor?',
    a: 'Não por padrão. Respostas e resultado ficam no seu navegador, e o resultado pode ser compartilhado por link (os dados vão no próprio link). Só há gravação em banco se o site estiver configurado para isso.',
  },
];

export function HomePage() {
  useSeo({
    title: 'Enneagram Axes — Mapeamento dos 9 Tipos e Variantes Instintivas',
    description: 'Teste de Eneagrama em 12 eixos: 9 tipos + 3 instintos. Descubra tipo, asa, tri-tipo e instinto cego.',
  });
  const progress = loadProgress();
  const pending = progress ? Object.keys(progress.answers).length : 0;

  return (
    <div className="space-y-16 sm:space-y-24">
      <section className="animate-rise">
        <p className="eyebrow">Eneagrama · 12 eixos simultâneos</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl">
          Seus 9 tipos e 3 instintos, <span className="text-racional">medidos ao mesmo tempo.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-mute">
          Em vez de apontar um único número, o Enneagram Axes mostra quanto de cada tipo e de cada instinto existe em você — e a partir
          disso calcula tipo principal, asa, tri-tipo e instinto cego.
        </p>
        <div className="mt-8 max-w-xl space-y-3">
          {MODALITY_ORDER.map((m, i) => {
            const info = MODALITIES[m];
            return (
              <Link
                key={m}
                to={`/quiz?m=${m}`}
                className={`card group flex items-center justify-between gap-4 p-4 transition hover:-translate-y-0.5 hover:border-racional/60 ${
                  m === 'medio' ? 'border-racional/50' : ''
                }`}
              >
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-3xl font-extrabold tabular-nums text-white">{info.questions}</span>
                  <span>
                    <span className="flex items-center gap-2 text-sm font-bold text-white">
                      {info.label}
                      {m === 'medio' && (
                        <span className="rounded-full bg-racional px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-bg">
                          Recomendado
                        </span>
                      )}
                    </span>
                    <span className="block text-xs text-mute">afirmativas · ~{info.time}</span>
                  </span>
                </span>
                <span className="flex items-center gap-4">
                  <span className="hidden items-center gap-1 sm:flex" aria-label={`Profundidade ${i + 1} de 3`}>
                    {[0, 1, 2].map((d) => (
                      <span key={d} className={`h-1.5 w-5 rounded-full ${d <= i ? 'bg-racional' : 'bg-line'}`} />
                    ))}
                  </span>
                  <span className="text-lg text-racional transition group-hover:translate-x-0.5" aria-hidden="true">
                    →
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-mute">
          {['Anônimo, sem cadastro', 'Resultado imediato', 'Fica no seu navegador'].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emocional" />
              {t}
            </li>
          ))}
        </ul>
        {progress && pending > 0 && (
          <Link
            to={`/quiz?m=${progress.modality}`}
            className="card mt-6 flex max-w-xl items-center justify-between gap-4 p-4 text-sm transition hover:border-racional/60"
          >
            <span>
              <strong className="text-white">Você tem um teste em andamento</strong>
              <span className="block text-mute">
                Modalidade {MODALITIES[progress.modality].label} · {pending} respostas
              </span>
            </span>
            <span className="font-semibold text-racional">Continuar →</span>
          </Link>
        )}
      </section>

      <section aria-labelledby="preview">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Seu resultado</p>
            <h2 id="preview" className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              É assim que ele aparece
            </h2>
          </div>
          <span className="rounded-full border border-line px-3 py-1 font-mono text-xs text-mute">exemplo ilustrativo</span>
        </div>
        <AxisBars scores={SAMPLE} highlight={['T4', 'SX']} />
        <p className="mt-3 text-sm text-mute">
          Cores por centro: <span className="text-instintivo">instintivo (8·9·1)</span>,{' '}
          <span className="text-emocional">emocional (2·3·4)</span>, <span className="text-racional">racional (5·6·7)</span> e os
          instintos <span className="text-sp">SP</span> · <span className="text-so">SO</span> · <span className="text-sx">SX</span>.
        </p>
      </section>

      <section id="modalidades" aria-labelledby="modalidades-h" className="scroll-mt-20">
        <p className="eyebrow">Escolha a profundidade</p>
        <h2 id="modalidades-h" className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Três modalidades, o mesmo mapa
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {MODALITY_ORDER.map((m) => {
            const info = MODALITIES[m];
            return (
              <Link
                key={m}
                to={`/quiz?m=${m}`}
                className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-racional/60"
              >
                <span className="text-lg font-bold text-white">{info.label}</span>
                <span className="mt-1 font-mono text-sm text-mute">
                  {info.questions} afirmativas · {info.time}
                </span>
                <span className="mt-4 text-sm leading-relaxed text-mute">{info.blurb}</span>
                <span className="mt-5 border-t border-line/60 pt-4 text-sm">
                  <span className="flex justify-between text-mute">
                    Tipo exato <strong className="font-mono text-ink">~{info.precision}%</strong>
                  </span>
                  <span className="flex justify-between text-mute">
                    Entre os 2 mais prováveis <strong className="font-mono text-ink">~{info.precisionTop2}%</strong>
                  </span>
                  <span className="mt-3 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-mute">simulado</span>
                    <span className="font-semibold text-racional transition group-hover:translate-x-0.5">Iniciar →</span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="como">
        <p className="eyebrow">Como funciona</p>
        <h2 id="como" className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Do número bruto ao perfil completo
        </h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ['01', 'Responda às afirmativas', 'Uma por vez, de “discordo totalmente” a “concordo totalmente”. Não há resposta certa: vale o que é mais natural para você.'],
            ['02', 'Análise em 12 eixos', 'Cada resposta soma em um dos 9 tipos ou em um dos 3 instintos, de forma independente — sem forçar a escolha de um só.'],
            ['03', 'Receba o seu perfil', 'Tipo principal, asa, tri-tipo, subtipo e instinto cego, com cartões para compartilhar e comparação com outra pessoa.'],
          ].map(([n, t, d]) => (
            <li key={n} className="card p-5">
              <span className="font-mono text-sm font-bold text-racional">{n}</span>
              <h3 className="mt-2 font-semibold text-white">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="eixos-sig">
        <p className="eyebrow">Os 12 eixos</p>
        <h2 id="eixos-sig" className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          O que significa cada eixo?
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {GROUPS.map((g) => (
            <div key={g.id} className="card p-5">
              <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: g.color }}>
                {g.label}
              </h3>
              <ul className="mt-3 space-y-3 text-sm">
                {g.axes.map((id) => {
                  const meta = AXIS_BY_ID[id];
                  const desc = id.startsWith('T')
                    ? TYPE_CONTENT[Number(id.slice(1)) as TypeNumber].tagline
                    : INSTINCT_CONTENT[id as InstinctId].focus;
                  return (
                    <li key={id}>
                      <span className="font-semibold text-white">
                        {meta.short}
                        {id.startsWith('T') ? ` · ${meta.label}` : ` · ${meta.label}`}
                      </span>
                      <span className="block leading-relaxed text-mute">{desc}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="faq">
        <p className="eyebrow">Perguntas frequentes</p>
        <h2 id="faq" className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Antes de começar
        </h2>
        <div className="mt-6 space-y-3">
          {FAQ.map((item) => (
            <details key={item.q} className="card group p-5 open:border-racional/40">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-white">
                {item.q}
                <span className="font-mono text-mute transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-mute">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
