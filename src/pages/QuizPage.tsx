import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LikertScale } from '../components/LikertScale';
import { MODALITIES, MODALITY_ORDER } from '../data/axes';
import { analyze, buildResult, questionsFor, refinementQuestions, refineResult, scoresFromVector, seededShuffle } from '../lib/psychometrics';
import { clearProgress, getLatestResult, loadProgress, persistResult, saveProgress, type QuizProgress } from '../lib/storage';
import { useSeo } from '../lib/useSeo';
import { QuizSubmissionSchema } from '../lib/validation';
import type { LikertValue, Modality } from '../types/enneagram';

const isModality = (v: string | null): v is Modality => v === 'rapido' || v === 'medio' || v === 'completo';

export function QuizPage() {
  const [params] = useSearchParams();
  const m = params.get('m');
  useSeo({ title: 'Teste · Enneagram Axes' });
  if (params.get('refine')) return <Refine />;
  return isModality(m) ? <Quiz key={m} modality={m} /> : <ModalityPicker />;
}

function ModalityPicker() {
  return (
    <div className="mx-auto max-w-3xl animate-rise">
      <p className="eyebrow">Passo 1 de 2</p>
      <h1 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">Escolha a profundidade do teste</h1>
      <p className="mt-3 text-mute">Todas medem os mesmos 12 eixos; muda quantas afirmativas você responde por eixo.</p>
      <div className="mt-8 space-y-3">
        {MODALITY_ORDER.map((m) => {
          const info = MODALITIES[m];
          return (
            <Link
              key={m}
              to={`/quiz?m=${m}`}
              className="card flex items-center justify-between gap-4 p-5 transition hover:border-racional/60"
            >
              <span>
                <span className="block text-lg font-bold text-white">{info.label}</span>
                <span className="block text-sm text-mute">{info.blurb}</span>
              </span>
              <span className="shrink-0 text-right font-mono text-sm text-mute">
                {info.questions} itens
                <br />
                {info.time}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function initialProgress(modality: Modality): QuizProgress {
  const saved = loadProgress();
  if (saved && saved.modality === modality) return saved;
  return {
    modality,
    seed: (Math.random() * 2 ** 32) >>> 0,
    index: 0,
    answers: {},
    updatedAt: Date.now(),
  };
}

function Quiz({ modality }: { modality: Modality }) {
  const navigate = useNavigate();
  const [state, setState] = useState<QuizProgress>(() => initialProgress(modality));
  const [finishing, setFinishing] = useState(false);
  const lock = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  const questions = useMemo(() => seededShuffle(questionsFor(modality), state.seed), [modality, state.seed]);
  const total = questions.length;
  const index = Math.min(state.index, total - 1);
  const q = questions[index];
  const answered = Object.keys(state.answers).length;

  useEffect(() => {
    saveProgress({ ...state, updatedAt: Date.now() });
  }, [state]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const finish = useCallback(
    async (answers: Record<string, LikertValue>) => {
      setFinishing(true);
      const parsed = QuizSubmissionSchema.safeParse({ modality, answers });
      if (!parsed.success) {
        setFinishing(false);
        lock.current = false;
        return;
      }
      const result = buildResult(modality, parsed.data.answers as Record<string, LikertValue>);
      const { path } = await persistResult(result);
      clearProgress();
      navigate(path);
    },
    [modality, navigate],
  );

  const answer = useCallback(
    (value: LikertValue) => {
      if (lock.current || finishing) return;
      lock.current = true;
      const answers = { ...state.answers, [String(q.id)]: value };
      setState((s) => ({ ...s, answers }));
      timer.current = window.setTimeout(() => {
        if (index + 1 >= total) {
          void finish(answers);
          return; // mantém o lock até navegar
        }
        setState((s) => ({ ...s, index: index + 1 }));
        lock.current = false;
      }, 220);
    },
    [finish, finishing, index, q, state.answers, total],
  );

  const back = useCallback(() => {
    if (lock.current || index === 0) return;
    setState((s) => ({ ...s, index: index - 1 }));
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 5) answer((n - 3) as LikertValue);
      else if (e.key === 'ArrowLeft' || e.key === 'Backspace') back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer, back]);

  const restart = () => {
    if (!window.confirm('Recomeçar apaga as respostas deste teste. Continuar?')) return;
    window.clearTimeout(timer.current);
    lock.current = false;
    clearProgress();
    setState({ modality, seed: (Math.random() * 2 ** 32) >>> 0, index: 0, answers: {}, updatedAt: Date.now() });
  };

  const pct = Math.round((answered / total) * 100);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between text-sm">
        <span className="font-mono text-mute">
          {MODALITIES[modality].label} · {index + 1} / {total}
        </span>
        <button type="button" onClick={restart} className="text-mute underline-offset-4 hover:text-white hover:underline">
          Recomeçar
        </button>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line/70" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso do teste">
        <div className="h-full rounded-full bg-racional transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>

      <div key={q.id} className="card mt-8 animate-rise p-6 sm:p-10">
        <p className="eyebrow">Afirmação {index + 1}</p>
        <h1 className="mt-4 min-h-[6.5rem] text-xl font-semibold leading-snug text-white sm:text-2xl">{q.text}</h1>
        <div className="mt-8">
          <LikertScale value={state.answers[String(q.id)]} onChange={answer} />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button type="button" onClick={back} disabled={index === 0 || finishing} className="btn-ghost">
          ← Anterior
        </button>
        <span className="hidden text-xs text-mute sm:block">
          Atalhos: teclas <kbd className="font-mono">1</kbd>–<kbd className="font-mono">5</kbd> · <kbd className="font-mono">←</kbd> volta
        </span>
        {finishing && <span className="text-sm text-mute">Calculando seus eixos…</span>}
      </div>
    </div>
  );
}

/** Perguntas extras (itens "reserva") só sobre os tipos que disputam o topo. Gera um NOVO resultado. */
function Refine() {
  const navigate = useNavigate();
  const mine = useMemo(() => getLatestResult(), []);
  const questions = useMemo(() => {
    if (!mine) return [];
    return seededShuffle(refinementQuestions(analyze(scoresFromVector(mine.s))), mine.t);
  }, [mine]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, LikertValue>>({});
  const [finishing, setFinishing] = useState(false);
  const lock = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const total = questions.length;
  const q = questions[index];

  const answer = useCallback(
    (value: LikertValue) => {
      if (!mine || !q || lock.current) return;
      lock.current = true;
      const next = { ...answers, [String(q.id)]: value };
      setAnswers(next);
      timer.current = window.setTimeout(async () => {
        if (index + 1 >= total) {
          setFinishing(true);
          const { path } = await persistResult(refineResult(mine, questions, next));
          navigate(path);
          return;
        }
        setIndex(index + 1);
        lock.current = false;
      }, 220);
    },
    [answers, index, mine, navigate, q, questions, total],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 5) answer((n - 3) as LikertValue);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer]);

  if (!mine || !q) {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <p className="text-ink">Para refinar, faça primeiro um teste neste navegador.</p>
        <Link to="/quiz" className="btn-primary mt-5">
          Fazer o teste
        </Link>
      </div>
    );
  }

  const pct = Math.round((Object.keys(answers).length / total) * 100);
  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm text-mute">
        <span className="font-mono">
          Refinamento · {index + 1} / {total}
        </span>
        <span className="block">Perguntas extras só sobre os tipos que estão disputando o topo no seu resultado.</span>
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line/70" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso do refinamento">
        <div className="h-full rounded-full bg-emocional transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
      <div key={q.id} className="card mt-8 animate-rise p-6 sm:p-10">
        <p className="eyebrow">Afirmação extra {index + 1}</p>
        <h1 className="mt-4 min-h-[6.5rem] text-xl font-semibold leading-snug text-white sm:text-2xl">{q.text}</h1>
        <div className="mt-8">
          <LikertScale value={answers[String(q.id)]} onChange={answer} />
        </div>
      </div>
      {finishing && <p className="mt-4 text-sm text-mute">Recalculando seus eixos…</p>}
    </div>
  );
}
