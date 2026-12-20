import { AXIS_BY_ID, GROUPS } from '../data/axes';
import type { AxisId } from '../types/enneagram';

interface Props {
  scores: Record<AxisId, number>;
  /** Segundo perfil (comparação): desenhado como barra fina sobreposta. */
  secondary?: Record<AxisId, number>;
  /** Eixos destacados (ex.: tipo principal e instinto dominante). */
  highlight?: AxisId[];
}

export function AxisBars({ scores, secondary, highlight = [] }: Props) {
  let rowIndex = 0;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {GROUPS.map((group) => (
        <section key={group.id} className="card p-4 sm:p-5" aria-label={group.label}>
          <h3 className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: group.color }}>
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: group.color }} />
            {group.label}
          </h3>
          <ul className="space-y-3">
            {group.axes.map((id) => {
              const meta = AXIS_BY_ID[id];
              const value = scores[id];
              const other = secondary?.[id];
              const delay = `${rowIndex++ * 55}ms`;
              const isHi = highlight.includes(id);
              return (
                <li key={id} className="grid grid-cols-[6.25rem_1fr_2.75rem] items-center gap-3 sm:grid-cols-[10.5rem_1fr_3rem]">
                  <span className={`truncate text-sm ${isHi ? 'font-bold text-white' : 'text-ink'}`} title={meta.label}>
                    <span className="font-mono text-xs text-mute">{meta.short}</span>{' '}
                    <span className="hidden sm:inline">{id.startsWith('T') ? meta.label : ''}</span>
                  </span>
                  <div
                    className="bar-track relative h-3 rounded-full bg-line/70"
                    role="meter"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={value}
                    aria-label={`${meta.short} ${meta.label}`}
                  >
                    <div
                      className="bar-fill absolute inset-y-0 left-0 rounded-full"
                      style={{ width: `${value}%`, background: meta.color, animationDelay: delay, opacity: secondary ? 0.9 : 1 }}
                    />
                    {other !== undefined && (
                      <div
                        className="bar-fill absolute -bottom-1.5 left-0 h-1 rounded-full bg-white/80"
                        style={{ width: `${other}%`, animationDelay: delay }}
                        title={`Pessoa B: ${other}%`}
                      />
                    )}
                  </div>
                  <span className={`text-right font-mono text-sm tabular-nums ${isHi ? 'font-bold text-white' : 'text-ink'}`}>
                    {value}%
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
