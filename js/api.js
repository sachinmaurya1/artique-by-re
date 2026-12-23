import { DEMO } from './mode.js';
export { DEMO };
let demo;
export async function api(method, path, body) {
  if (DEMO) { demo ||= await import('./demo.js'); return demo.call(method, path, body); }
  let r; try { r = await fetch('/api/' + path, { method, headers: method === 'GET' ? {} : { 'content-type': 'application/json' }, body: method === 'GET' ? undefined : JSON.stringify(body || {}) }); }
  catch { throw new Error('No connection. Please check your internet and try again.'); }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(d.error || 'Something went wrong. Please try again.'), { status: r.status });
  return d;
}
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/** Address of the site for links sent to customers. */
export const origin = () => DEMO ? 'https://your-domain.com' : location.origin;
export function go(page, hash = '') { if (DEMO && parent !== window) parent.postMessage({ artique: page, hash }, '*'); else location.href = (DEMO ? page + '.html' : '/' + (page === 'index' ? '' : page)) + (hash ? '#' + hash : ''); }
if (DEMO) document.addEventListener('click', e => { const a = e.target.closest('a[data-page]'); if (a) { e.preventDefault(); go(a.dataset.page, a.hash.slice(1)); } });
/** Picture of a piece: neutral render plus the fabric colour multiplied over the fabric only. */
export function piece(i, alt = '') {
  const cat = i.cat, P = 'img/'; let src;
  if (cat === 'sofa') src = `sofa-${i.product}-${i.size}-${i.fabric}`;
  else if (cat === 'table') src = i.product === 'dining' ? `table-dining-${i.size}-${i.finish}` : `table-coffee-${i.finish}`;
  else if (cat === 'mattress') src = `mattress-${i.product}`; else return '';
  const tint = cat === 'sofa' && /^#[0-9a-f]{6}$/i.test(i.hex || '') ? `<i style="background:${i.hex};-webkit-mask-image:url(${new URL(`${P}sofa-${esc(i.product)}-${esc(i.size)}-mask.webp`, document.baseURI)});mask-image:url(${new URL(`${P}sofa-${esc(i.product)}-${esc(i.size)}-mask.webp`, document.baseURI)})"></i>` : '';
  return `<span class="piece ${cat}"><img src="${P}${esc(src)}.webp" alt="${esc(alt)}" width="1275" height="${cat === 'mattress' ? 850 : 731}">${tint}</span>`;
}
