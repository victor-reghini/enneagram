import type { LikertValue } from '../types/enneagram';

const OPTIONS: { value: LikertValue; label: string; size: string; tone: string }[] = [
  { value: -2, label: 'Discordo totalmente', size: 'h-14 w-14', tone: 'border-instintivo text-instintivo' },
  { value: -1, label: 'Discordo', size: 'h-11 w-11', tone: 'border-instintivo/70 text-instintivo/80' },
  { value: 0, label: 'Neutro', size: 'h-9 w-9', tone: 'border-mute text-mute' },
  { value: 1, label: 'Concordo', size: 'h-11 w-11', tone: 'border-emocional/70 text-emocional/80' },
  { value: 2, label: 'Concordo totalmente', size: 'h-14 w-14', tone: 'border-emocional text-emocional' },
];

const FILL: Record<LikertValue, string> = {
  [-2]: 'bg-instintivo text-bg',
  [-1]: 'bg-instintivo/80 text-bg',
  0: 'bg-mute text-bg',
  1: 'bg-emocional/80 text-bg',
  2: 'bg-emocional text-bg',
};

interface Props {
  value: LikertValue | undefined;
  onChange: (v: LikertValue) => void;
}

export function LikertScale({ value, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="Quanto você concorda com a afirmação?">
      <div className="flex items-center justify-between gap-1 sm:gap-3">
        {OPTIONS.map((o, i) => {
          const selected = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${o.label} (tecla ${i + 1})`}
              onClick={() => onChange(o.value)}
              className={`flex shrink-0 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition active:scale-95 ${o.size} ${
                selected ? FILL[o.value] + ' border-transparent' : o.tone + ' bg-transparent hover:bg-white/5'
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex justify-between text-xs font-medium text-mute">
        <span className="text-instintivo">Discordo totalmente</span>
        <span className="text-emocional">Concordo totalmente</span>
      </div>
    </div>
  );
}
