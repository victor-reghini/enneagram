import { AXIS_BY_ID, GROUPS, TYPE_NAMES } from '../data/axes';
import type { Analysis } from '../types/enneagram';

export type CardFormat = 'story' | 'feed';

const SIZE: Record<CardFormat, { w: number; h: number }> = {
  story: { w: 1080, h: 1920 }, // 9:16
  feed: { w: 1080, h: 1080 }, // 1:1
};

const FONT = `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
const MONO = `ui-monospace, "JetBrains Mono", Menlo, monospace`;
const C = { bg: '#0f172a', card: '#1e293b', track: '#334155', ink: '#e2e8f0', mute: '#94a3b8' };

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function text(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  opts: { size: number; color?: string; weight?: number; align?: CanvasTextAlign; mono?: boolean },
) {
  ctx.font = `${opts.weight ?? 400} ${opts.size}px ${opts.mono ? MONO : FONT}`;
  ctx.fillStyle = opts.color ?? C.ink;
  ctx.textAlign = opts.align ?? 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

interface BarsLayout {
  x: number;
  y: number;
  width: number;
  labelW: number;
  rowH: number;
  barH: number;
  labelSize: number;
  groupLabelSize: number;
  full: boolean;
}

/** Desenha um grupo (título + 3 barras). Retorna a altura ocupada. */
function drawGroup(ctx: CanvasRenderingContext2D, a: Analysis, gi: number, L: BarsLayout): number {
  const group = GROUPS[gi];
  text(ctx, group.label.toUpperCase(), L.x, L.y + L.groupLabelSize, {
    size: L.groupLabelSize,
    color: group.color,
    weight: 700,
  });
  let y = L.y + L.groupLabelSize + 22;
  for (const axisId of group.axes) {
    const meta = AXIS_BY_ID[axisId];
    const score = a.scores[axisId];
    const label = L.full ? (axisId.startsWith('T') ? `${meta.short} · ${meta.label}` : `${meta.short} · ${meta.label.split(' /')[0]}`) : meta.short;
    text(ctx, label, L.x, y + L.barH - 4, { size: L.labelSize, color: C.ink });

    const trackX = L.x + L.labelW;
    const trackW = L.width - L.labelW - 96;
    ctx.fillStyle = C.track;
    roundRect(ctx, trackX, y, trackW, L.barH, L.barH / 2);
    ctx.fill();
    if (score > 0) {
      ctx.fillStyle = meta.color;
      roundRect(ctx, trackX, y, Math.max(L.barH, (trackW * score) / 100), L.barH, L.barH / 2);
      ctx.fill();
    }
    text(ctx, `${score}%`, L.x + L.width, y + L.barH - 4, {
      size: L.labelSize,
      color: C.ink,
      align: 'right',
      mono: true,
      weight: 600,
    });
    y += L.rowH;
  }
  return y - L.y;
}

export function renderCard(a: Analysis, format: CardFormat, canvas = document.createElement('canvas')): HTMLCanvasElement {
  const { w, h } = SIZE[format];
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponível neste navegador.');

  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, w, h);

  // faixa de cor do topo (os 4 grupos)
  const stripe = w / GROUPS.length;
  GROUPS.forEach((g, i) => {
    ctx.fillStyle = g.color;
    ctx.fillRect(i * stripe, 0, stripe, 12);
  });

  const pad = 72;
  const name = TYPE_NAMES[a.mainType];
  const tri = a.triType.join('');

  if (format === 'story') {
    text(ctx, 'ENNEAGRAM AXES · 12 EIXOS', w / 2, 130, { size: 30, color: C.mute, weight: 700, align: 'center' });
    // badge central
    ctx.fillStyle = C.card;
    roundRect(ctx, pad, 190, w - pad * 2, 360, 36);
    ctx.fill();
    text(ctx, a.badge, w / 2, 372, { size: 150, weight: 800, align: 'center', mono: true });
    text(ctx, `Tipo ${a.mainType} · ${name}`, w / 2, 450, { size: 46, align: 'center', weight: 600 });
    text(ctx, `Tri-tipo ${tri}  ·  Instinto cego: ${a.blindInstinct}`, w / 2, 510, {
      size: 32,
      color: C.mute,
      align: 'center',
    });

    let y = 620;
    for (let i = 0; i < GROUPS.length; i++) {
      const used = drawGroup(ctx, a, i, {
        x: pad,
        y,
        width: w - pad * 2,
        labelW: 360,
        rowH: 62,
        barH: 28,
        labelSize: 29,
        groupLabelSize: 26,
        full: true,
      });
      y += used + 34;
    }
    text(ctx, 'Descubra os seus 12 eixos', w / 2, h - 70, { size: 32, color: C.mute, align: 'center' });
  } else {
    text(ctx, 'ENNEAGRAM AXES · 12 EIXOS', pad, 100, { size: 26, color: C.mute, weight: 700 });
    text(ctx, a.badge, pad, 235, { size: 120, weight: 800, mono: true });
    text(ctx, `Tipo ${a.mainType} · ${name}`, pad, 300, { size: 40, weight: 600 });
    text(ctx, `Tri-tipo ${tri}  ·  Instinto cego: ${a.blindInstinct}`, pad, 350, { size: 28, color: C.mute });

    const colW = (w - pad * 2 - 56) / 2;
    const rowsTop = 410;
    const cellH = 300;
    for (let i = 0; i < GROUPS.length; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      drawGroup(ctx, a, i, {
        x: pad + col * (colW + 56),
        y: rowsTop + row * cellH,
        width: colW,
        labelW: 120,
        rowH: 58,
        barH: 26,
        labelSize: 26,
        groupLabelSize: 22,
        full: false,
      });
    }
    text(ctx, 'Descubra os seus 12 eixos', w / 2, h - 44, { size: 28, color: C.mute, align: 'center' });
  }
  return canvas;
}

export const canvasToBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Falha ao gerar PNG.'))), 'image/png'),
  );

export async function downloadCard(a: Analysis, format: CardFormat): Promise<void> {
  const blob = await canvasToBlob(renderCard(a, format));
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `enneaaxes-${a.badge.replace(/[^A-Za-z0-9]+/g, '-')}-${format}.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
