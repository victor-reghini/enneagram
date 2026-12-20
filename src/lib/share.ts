import { INSTINCT_META, TYPE_NAMES } from '../data/axes';
import type { Analysis, StoredResult } from '../types/enneagram';
import { encodeResult } from './validation';

export const resultUrl = (r: StoredResult) => `${location.origin}/results#data=${encodeResult(r)}`;

/** Link que convida a outra pessoa a comparar os eixos dela com os meus. */
export const compareUrl = (a: StoredResult, b?: StoredResult) =>
  `${location.origin}/compare?a=${encodeResult(a)}${b ? `&b=${encodeResult(b)}` : ''}`;

export function whatsappText(a: Analysis, link: string): string {
  const wing = a.wing ? `asa ${a.wing}` : 'sem asa definida';
  const subtype = `${a.instinctStack[0]}/${a.instinctStack[1]}`;
  return `Meu resultado no Enneagram Axes: Tipo ${a.mainType} com ${wing} | Subtipo ${subtype}. Compare seus eixos com os meus: ${link}`;
}

export const whatsappHref = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;

export function describeResult(a: Analysis): string {
  const stack = a.instinctStack.map((i) => INSTINCT_META[i].short).join('/');
  return `Tipo ${a.mainType} (${TYPE_NAMES[a.mainType]}) · ${a.badge} · instintos ${stack}`;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // fallback para http (IP da rede local) onde a Clipboard API não existe
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}
