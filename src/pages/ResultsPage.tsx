import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AxisBars } from '../components/AxisBars';
import { AXIS_BY_ID, INSTINCT_META, MODALITIES, TYPE_NAMES } from '../data/axes';
import { INSTINCT_CONTENT, TYPE_CONTENT } from '../data/typeContent';
import { downloadCard, renderCard } from '../lib/canvasExporter';
import { isAdvancedReportUnlocked, isDemoMode } from '../lib/premium';
import { analyze, refinementQuestions, scoresFromVector } from '../lib/psychometrics';
import { QUALITY_FLAG, hasQualityFlag } from '../lib/quality';
import { compareUrl, copyText, resultUrl, whatsappHref, whatsappText } from '../lib/share';
import { getLatestResult, resolveResult } from '../lib/storage';
import { useSeo } from '../lib/useSeo';
import type { Analysis, StoredResult } from '../types/enneagram';

type State = { status: 'loading' } | { status: 'error'; reason: string } | { status: 'ok'; result: StoredResult };

export function ResultsPage() {
  const { id } = useParams();
  const { hash } = useLocation();
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    (async () => {
      const raw = hash.replace(/^#/, '');
      if (raw || id) {
        const result = await resolveResult({ hash: raw || undefined, id });
        if (cancelled) return;
        setState(
          result
            ? { status: 'ok', result }
            : { status: 'error', reason: 'Não foi possível abrir este resultado. O link pode estar incompleto, ter sido alterado ou ser de outro navegador.' },
        );
        return;
      }
      const latest = getLatestResult();
      if (cancelled) return;
      setState(latest ? { status: 'ok', result: latest } : { status: 'error', reason: 'Você ainda não fez o teste neste navegador.' });
    })();
    return () => {
      cancelled = true;
    };
  }, [hash, id]);

  if (state.status === 'loading') return <p className="text-mute">Carregando resultado…</p>;
  if (state.status === 'error') {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <h1 className="text-xl font-bold text-white">Resultado indisponível</h1>
        <p className="mt-3 text-mute">{state.reason}</p>
        <Link to="/quiz" className="btn-primary mt-6">
          Fazer o teste
        </Link>
      </div>
    );
  }
  return <ResultView result={state.result} remote={Boolean(id)} />;
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line/70 px-3 py-2">
      <div className="font-mono text-[10px] uppercase tracking-widest text-mute">{label}</div>
      <div className="mt-0.5 text-sm font-semibold text-white">{value}</div>
    </div>
  );
}

function ResultView({ result, remote }: { result: StoredResult; remote: boolean }) {
  const analysis = useMemo(() => analyze(scoresFromVector(result.s)), [result]);
  const mod = MODALITIES[result.m];
  const content = TYPE_CONTENT[analysis.mainType];
  const [copied, setCopied] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useSeo({
    title: `Tipo ${analysis.mainType} (${analysis.badge}) · Enneagram Axes`,
    description: `Resultado Enneagram Axes: Tipo ${analysis.mainType} ${TYPE_NAMES[analysis.mainType]}, ${analysis.badge}.`,
  });

  useEffect(() => {
    try {
      setPreview(renderCard(analysis, 'feed').toDataURL('image/png'));
    } catch {
      setPreview(null);
    }
  }, [analysis]);

  const refined = result.n > mod.questions;
  const isMine = getLatestResult()?.id === result.id;
  const extra = refinementQuestions(analysis).length;
  const link = resultUrl(result);
  const text = whatsappText(analysis, compareUrl(result));

  const copy = async (what: string, value: string) => {
    if (await copyText(value)) {
      setCopied(what);
      window.setTimeout(() => setCopied(null), 2000);
    }
  };

  return (
    <div className="space-y-10">
      {/* ---- Cabeçalho ---- */}
      <section className="card animate-rise p-6 sm:p-10">
        <p className="eyebrow">
          Seu resultado · {mod.label}{refined ? ' + refinamento' : ''} · {result.n} afirmativas · {new Date(result.t).toLocaleDateString('pt-BR')}
        </p>
        <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-2">
          <h1 className="font-mono text-6xl font-extrabold tracking-tight text-white sm:text-8xl" aria-label={`Resultado ${analysis.badge}`}>
            {analysis.badge}
          </h1>
          <p className="pb-2 text-xl font-semibold text-ink sm:text-2xl">
            Tipo {analysis.mainType} · {TYPE_NAMES[analysis.mainType]}
          </p>
        </div>
        <p className="mt-3 max-w-2xl text-mute">{content.tagline}</p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Chip label="Asa" value={analysis.wing ? `${analysis.wing} · ${TYPE_NAMES[analysis.wing]}` : 'Não definida'} />
          <Chip label="Tri-tipo" value={analysis.triType.join(' · ')} />
          <Chip label="Subtipo" value={`${analysis.instinctStack[0]}/${analysis.instinctStack[1]}`} />
          <Chip label="Instinto cego" value={`${analysis.blindInstinct} · ${INSTINCT_META[analysis.blindInstinct].label}`} />
        </div>

        <QualityAlert result={result} isMine={isMine} />
        <Notes analysis={analysis} result={result} />
        {isMine && !refined && (
          <div className="no-print mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-racional/30 bg-racional/5 p-4">
            <p className="min-w-0 flex-1 text-sm text-ink">
              <strong className="text-white">Quer um resultado mais preciso?</strong> Responda +{extra} afirmativas (~2 min) só sobre os
              tipos que disputam o topo.
            </p>
            <Link to="/quiz?refine=1" className={analysis.ambiguous ? 'btn-primary' : 'btn-ghost'}>
              Refinar resultado
            </Link>
          </div>
        )}
      </section>

      {/* ---- 12 eixos ---- */}
      <section aria-labelledby="eixos">
        <h2 id="eixos" className="mb-4 text-2xl font-bold text-white">
          Seus 12 eixos
        </h2>
        <AxisBars scores={analysis.scores} highlight={[`T${analysis.mainType}`, analysis.instinctStack[0]]} />
      </section>

      {/* ---- Relatório avançado ---- */}
      {isAdvancedReportUnlocked(result.id) && <AdvancedReport analysis={analysis} demo={isDemoMode()} />}

      {/* ---- Compartilhar ---- */}
      <section className="no-print card p-6 sm:p-8" aria-labelledby="share">
        <h2 id="share" className="text-2xl font-bold text-white">
          Compartilhar e salvar
        </h2>
        <div className="mt-6 grid gap-8 md:grid-cols-[1fr_240px]">
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
              <a className="btn-primary" href={whatsappHref(text)} target="_blank" rel="noreferrer noopener">
                Enviar no WhatsApp
              </a>
              <button type="button" className="btn-ghost" onClick={() => copy('link', link)}>
                {copied === 'link' ? 'Link copiado ✓' : 'Copiar link do resultado'}
              </button>
              <button type="button" className="btn-ghost" onClick={() => window.print()}>
                Salvar PDF
              </button>
            </div>
            <div>
              <p className="eyebrow mb-3">Imagens para redes sociais</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="btn-ghost" onClick={() => downloadCard(analysis, 'story')}>
                  Stories 9:16 (PNG)
                </button>
                <button type="button" className="btn-ghost" onClick={() => downloadCard(analysis, 'feed')}>
                  Feed / WhatsApp 1:1 (PNG)
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 border-t border-line/60 pt-6">
              <Link className="btn-ghost" to={`/compare?a=${encodeURIComponent(link.split('#data=')[1] ?? '')}`}>
                Comparar com outra pessoa
              </Link>
              <Link className="btn-ghost" to="/quiz">
                Refazer o teste
              </Link>
            </div>
            <p className="text-xs text-mute">
              {remote
                ? 'Este resultado está salvo no banco: o link curto /r/… funciona em qualquer dispositivo.'
                : 'O resultado vai dentro do próprio link — não depende de servidor. Quem abrir o link vê o mesmo painel.'}
            </p>
          </div>
          {preview && (
            <img src={preview} alt={`Pré-visualização do cartão ${analysis.badge}`} className="w-full rounded-xl border border-line/60" />
          )}
        </div>
      </section>
    </div>
  );
}

/** Aviso quando as respostas parecem "no automático". Nunca bloqueia: o resultado continua visível. */
function QualityAlert({ result, isMine }: { result: StoredResult; isMine: boolean }) {
  const uniform = hasQualityFlag(result.q, QUALITY_FLAG.UNIFORM);
  const contradictory = hasQualityFlag(result.q, QUALITY_FLAG.CONTRADICTORY);
  if (!uniform && !contradictory) return null;
  return (
    <div role="alert" className="mt-6 rounded-xl border border-instintivo/50 bg-instintivo/10 p-4 text-sm text-ink">
      <p className="font-semibold text-white">Este resultado pode estar pouco confiável</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {uniform && <li>As respostas foram muito parecidas entre si: uma mesma opção apareceu em mais de 60% das afirmativas.</li>}
        {contradictory && (
          <li>Em vários eixos houve concordância (ou discordância) ao mesmo tempo com afirmativas opostas.</li>
        )}
      </ul>
      <p className="mt-2 text-mute">
        Isso costuma acontecer com pressa, cansaço ou o hábito de concordar com tudo. É só um aviso: o resultado abaixo continua disponível.
        {isMine ? ' Se quiser, refaça com calma.' : ''}
      </p>
      {isMine && (
        <Link to={`/quiz?m=${result.m}`} className="btn-ghost no-print mt-3">
          Refazer o teste
        </Link>
      )}
    </div>
  );
}

function Notes({ analysis, result }: { analysis: Analysis; result: StoredResult }) {
  const notes: string[] = [];
  if (analysis.ambiguous) {
    const [p1, p2] = (Object.keys(analysis.scores) as (keyof typeof analysis.scores)[])
      .filter((k) => k.startsWith('T'))
      .sort((a, b) => analysis.scores[b] - analysis.scores[a]);
    notes.push(
      `Perfil pouco nítido: ${AXIS_BY_ID[p1].short} e ${AXIS_BY_ID[p2].short} estão separados por apenas ${analysis.typeGap} ponto(s). Leia as descrições dos dois tipos e use o refinamento abaixo (ou refaça numa modalidade maior).`,
    );
  }
  if (result.m !== 'completo') {
    notes.push('Tri-tipo e instinto cego ficam mais confiáveis na modalidade Completa (12 afirmativas por eixo).');
  }
  notes.push('Referência de acerto da sua modalidade (simulada): tipo exato ~' + MODALITIES[result.m].precision + '%, entre os 2 mais prováveis ~' + MODALITIES[result.m].precisionTop2 + '%.');
  if (notes.length === 0) return null;
  return (
    <ul className="mt-6 space-y-2 rounded-xl border border-sp/30 bg-sp/5 p-4 text-sm text-ink">
      {notes.map((n) => (
        <li key={n}>⚠ {n}</li>
      ))}
    </ul>
  );
}

function AdvancedReport({ analysis, demo }: { analysis: Analysis; demo: boolean }) {
  const n = analysis.mainType;
  const c = TYPE_CONTENT[n];
  const dom = INSTINCT_CONTENT[analysis.instinctStack[0]];
  const blind = INSTINCT_CONTENT[analysis.blindInstinct];
  return (
    <section aria-labelledby="avancado" className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="avancado" className="text-2xl font-bold text-white">
          Relatório avançado
        </h2>
        {demo && (
          <span className="no-print rounded-full border border-sp/50 bg-sp/10 px-3 py-1 font-mono text-xs text-sp">
            modo demonstração · liberado
          </span>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <article className="card p-5">
          <h3 className="font-semibold text-white">
            Tipo {n} · {TYPE_NAMES[n]}
          </h3>
          <dl className="mt-3 space-y-3 text-sm">
            <div>
              <dt className="text-mute">Deseja</dt>
              <dd className="text-ink">{c.desire}</dd>
            </div>
            <div>
              <dt className="text-mute">Teme</dt>
              <dd className="text-ink">{c.fear}</dd>
            </div>
          </dl>
        </article>

        <article className="card p-5">
          <h3 className="font-semibold text-white">Forças e desafios</h3>
          <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
            <ul className="space-y-1.5 text-ink">
              {c.strengths.map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="text-emocional">+</span>
                  {s}
                </li>
              ))}
            </ul>
            <ul className="space-y-1.5 text-ink">
              {c.challenges.map((s) => (
                <li key={s} className="flex gap-2">
                  <span className="text-instintivo">–</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </article>

        <article className="card p-5">
          <h3 className="font-semibold text-white">Crescimento e estresse</h3>
          <p className="mt-3 text-sm leading-relaxed text-ink">
            <span className="text-emocional">Em crescimento</span>, o Tipo {n} tende a acessar qualidades do Tipo {c.growth} (
            {TYPE_NAMES[c.growth]}). <span className="text-instintivo">Sob estresse</span>, pode assumir traços menos saudáveis do Tipo{' '}
            {c.stress} ({TYPE_NAMES[c.stress]}).
          </p>
        </article>

        <article className="card p-5">
          <h3 className="font-semibold text-white">Asa e tri-tipo</h3>
          <p className="mt-3 text-sm leading-relaxed text-ink">
            {analysis.wing
              ? `A asa ${analysis.wing} (${TYPE_NAMES[analysis.wing]}) é a vizinha mais forte e colore o seu ${n}: ${TYPE_CONTENT[analysis.wing].tagline.toLowerCase()}`
              : 'As duas asas vizinhas estão empatadas, então nenhuma se destaca — vale observar qual das duas aparece mais no seu dia a dia.'}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink">
            Tri-tipo <strong className="font-mono text-white">{analysis.triType.join('')}</strong>: o tipo mais forte de cada centro,
            do mais intenso ao menos intenso. {analysis.triType.map((t) => `${t} (${TYPE_NAMES[t]})`).join(', ')}.
          </p>
        </article>

        <article className="card p-5">
          <h3 className="font-semibold text-white">
            Instinto dominante · {INSTINCT_META[analysis.instinctStack[0]].label}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-ink">{dom.focus}</p>
          <p className="mt-2 text-sm leading-relaxed text-mute">{dom.looks}</p>
        </article>

        <article className="card p-5">
          <h3 className="font-semibold text-white">Instinto cego · {INSTINCT_META[analysis.blindInstinct].label}</h3>
          <p className="mt-3 text-sm leading-relaxed text-ink">{blind.blind}</p>
        </article>
      </div>
    </section>
  );
}
