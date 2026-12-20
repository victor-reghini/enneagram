// Edge Function (Deno) — metatags dinâmicas para links curtos /r/{id}.
// Lê o resultado da própria API (/api/results), então não precisa de driver de banco no edge.
// Sem banco configurado (ou id inexistente) devolve o HTML intacto.
// Observação: o hash (#data=…) nunca chega ao servidor, então links sem banco usam as metatags padrão.

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export default async (request: Request, context: { next: () => Promise<Response> }) => {
  const response = await context.next();
  try {
    const url = new URL(request.url);
    const id = url.pathname.split('/')[2] ?? '';
    if (!/^[A-Za-z0-9_-]{6,24}$/.test(id)) return response;
    if (!(response.headers.get('content-type') ?? '').includes('text/html')) return response;

    const res = await fetch(`${url.origin}/api/results?id=${encodeURIComponent(id)}`);
    if (!res.ok) return response;
    const meta = ((await res.json()) as { meta?: { badge?: string; mainType?: number; typeName?: string } }).meta;
    if (!meta?.badge) return response;

    const title = esc(`Tipo ${meta.mainType} (${meta.badge}) · Enneagram Axes`);
    const desc = esc(`Resultado no Enneagram Axes: Tipo ${meta.mainType} ${meta.typeName ?? ''}, ${meta.badge}. Compare seus 12 eixos com os meus.`);
    const html = (await response.text())
      .replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
      .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${title}$2`)
      .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${desc}$2`)
      .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${title}$2`)
      .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${desc}$2`)
      .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${desc}$2`);

    const headers = new Headers(response.headers);
    headers.delete('content-length');
    return new Response(html, { status: response.status, headers });
  } catch {
    return response;
  }
};

export const config = { path: '/r/*' };
