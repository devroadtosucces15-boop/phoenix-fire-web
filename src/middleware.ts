// Runs on every page at build time: the emoji / ribbon-icon pass, the accessibility pass (one h1, heading order, focusable scroll boxes,
// right-sized crests) and the club theme (base palette and name remapped to the active theme).
import { defineMiddleware } from 'astro:middleware';
import { dress } from './lib/site/dress';
import { finalize } from './lib/site/finalize';
import { applyTheme } from './lib/theme/applyTheme';
import { cfg } from './lib/data';

export const onRequest = defineMiddleware(async (_ctx, next) => {
  const res = await next();
  if (!(res.headers.get('content-type') || '').includes('text/html')) return res;
  const html = await res.text();
  const plain = res.headers.get('x-plain-page') === '1'; // stand-alone proposal pages never got the emoji pass
  res.headers.delete('x-plain-page');
  const out = applyTheme(finalize(plain ? html : dress(html)), String(cfg.theme ?? 'phoenix'), { html: true });
  return new Response(out, { status: res.status, statusText: res.statusText, headers: res.headers });
});
