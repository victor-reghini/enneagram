import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AxisBars } from '../components/AxisBars';
import { AXIS_BY_ID, TYPE_NAMES } from '../data/axes';
import { compare } from '../lib/compare';
import { analyze, scoresFromVector } from '../lib/psychometrics';
import { getLatestResult, resolveResult } from '../lib/storage';
import { useSeo } from '../lib/useSeo';
import { extractHashFromInput, looksLikeId } from '../lib/validation';
import type { StoredResult } from '../types/enneagram';

/** Aceita hash (comparação por links) ou id curto (resultado salvo no banco). */
async function resolveArg(value: string | null): Promise<StoredResult | null> {
  if (!value) return null;
  const hash = extractHashFromInput(value);
  if (hash) return resolveResult({ hash });
  return looksLikeId(value) ? resolveResult({ id: value }) : null;
}

export function ComparePage() {
  useSeo({ title: 'Comparar perfis · Enneagram Axes' });
  const [params, setParams] = useSearchParams();
  const a = params.get('a');
  const b = params.get('b');
  const [people, setPeople] = useState<{ A: StoredResult | null; B: StoredResult | null; loading: boolean }>({
    A: null,
    B: null,
    loading: true,
  });
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const mine = getLatestResult();
      let A = await resolveArg(a);
      let B = await resolveArg(b);
      // Sem `a`, quem abre é a pessoa A. Com só `a` (link de convite), o resultado local vira B.
      if (!A && !a) A = mine;
      if (A && !B && !b && mine && mine.id !== A.id) B = mine;
      if (!cancelled) setPeople({ A, B, loading: false });
    })();
    return () => {
      cancelled = true;
    };
  }, [a, b]);

  const { A, B } = people;
  const result = useMemo(() => {
    if (!A || !B) return null;
    const aa = analyze(scoresFromVector(A.s));
    const bb = analyze(scoresFromVector(B.s));
    return { aa, bb, cmp: compare(aa, bb) };
  }, [A, B]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = await resolveArg(input.trim());
    if (!found) {
      setInputError('Não reconheci esse link. Cole o link completo do resultado (ou o código do resultado).');
      return;
    }
    setInputError('');
    const hash = extractHashFromInput(input) ?? input.trim();
    const next = new URLSearchParams(params);
    if (A) next.set('b', hash);
    else next.set('a', hash);
    setParams(next);
    setInput('');
  };

  if (people.loading) return <p className="text-mute">Carregando…</p>;

  return (
    <div className="space-y-10">
      <header className="animate-rise">
        <p className="eyebrow">Comparador de personalidades</p>
        <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">Sinergia e atrito entre dois perfis</h1>
        <p className="mt-3 max-w-2xl text-mute">
          Cruzamos os 12 eixos das duas pessoas. Funciona só com os links de resultado — nenhum dado é enviado a servidor.
        </p>
      </header>

      {!result && (
        <section className="card max-w-2xl p-6">
          {!A && !B ? (
            <p className="text-ink">
              Faça o teste primeiro ou cole o link de resultado da primeira pessoa.{' '}
              <Link to="/quiz" className="font-semibold text-racional">
                Fazer o teste →
              </Link>
            </p>
          ) : (
            <p className="text-ink">
              {A ? 'Falta a outra pessoa.' : 'Falta a primeira pessoa.'} Cole abaixo o link de resultado dela ou{' '}
              <Link to="/quiz" className="font-semibold text-racional">
                faça o teste para comparar o seu →
              </Link>
            </p>
          )}
          <form onSubmit={submit} className="mt-5 flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="link">
              Link do resultado
            </label>
            <input
              id="link"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="https://…/results#data=…"
              className="min-w-0 flex-1 rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink placeholder:text-mute focus:border-racional focus:outline-none"
            />
            <button type="submit" className="btn-primary" disabled={!input.trim()}>
              Adicionar
            </button>
          </form>
          {inputError && <p className="mt-3 text-sm text-instintivo">{inputError}</p>}
        </section>
      )}

      {result && A && B && (
        <>
          <section className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
            <Person label="Pessoa A" badge={result.aa.badge} type={result.aa.mainType} />
            <div className="card flex min-w-[9rem] flex-col items-center justify-center p-5 text-center">
              <span className="font-mono text-5xl font-extrabold text-white">{result.cmp.similarity}%</span>
              <span className="mt-1 text-xs uppercase tracking-widest text-mute">proximidade dos eixos</span>
            </div>
            <Person label="Pessoa B" badge={result.bb.badge} type={result.bb.mainType} />
          </section>

          <p className="card p-5 text-ink">{result.cmp.relation}</p>

          <section aria-labelledby="eixos-cmp">
            <h2 id="eixos-cmp" className="mb-1 text-2xl font-bold text-white">
              Eixo a eixo
            </h2>
            <p className="mb-4 text-sm text-mute">
              Barra colorida = Pessoa A · traço branco logo abaixo = Pessoa B.
            </p>
            <AxisBars
              scores={result.aa.scores}
              secondary={result.bb.scores}
              highlight={[`T${result.aa.mainType}`, `T${result.bb.mainType}`]}
            />
            <div className="card mt-4 p-5">
              <h3 className="font-semibold text-white">Maiores diferenças</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-ink">
                {[...result.cmp.axisDiff]
                  .sort((x, y) => y.diff - x.diff)
                  .slice(0, 3)
                  .map((d) => (
                    <li key={d.axis} className="flex justify-between gap-4">
                      <span>
                        {AXIS_BY_ID[d.axis].short} {d.axis.startsWith('T') ? `· ${AXIS_BY_ID[d.axis].label}` : ''}
                      </span>
                      <span className="font-mono tabular-nums text-mute">
                        {d.a}% × {d.b}% (Δ {d.diff})
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            <Block title="Sinergia afetiva" color="text-emocional" items={result.cmp.synergy} />
            <Block title="Pontos de atrito no trabalho" color="text-instintivo" items={result.cmp.friction} />
          </section>

          <p className="text-xs text-mute">
            A análise combina o conteúdo de cada tipo, centros e instintos. É um ponto de partida para conversa, não um veredito
            sobre a relação.
          </p>
        </>
      )}
    </div>
  );
}

function Person({ label, badge, type }: { label: string; badge: string; type: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 }) {
  return (
    <div className="card p-5">
      <p className="eyebrow">{label}</p>
      <p className="mt-2 font-mono text-4xl font-extrabold text-white">{badge}</p>
      <p className="mt-1 text-sm text-mute">
        Tipo {type} · {TYPE_NAMES[type]}
      </p>
    </div>
  );
}

function Block({ title, color, items }: { title: string; color: string; items: string[] }) {
  return (
    <article className="card p-5">
      <h2 className={`font-semibold ${color}`}>{title}</h2>
      <ul className="mt-3 space-y-3 text-sm leading-relaxed text-ink">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </article>
  );
}
