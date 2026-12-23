import { api, $, $$, esc, piece, DEMO, origin, go } from './api.js';
import { buildItem, inr, CATS, waLink, customerMessage, trackHash, DEFAULT_CONFIG } from './core.js';

$('#rooms').innerHTML = [
  ['sofa', 'Sofas', 'Three shapes, four fabrics, ten colours.', { cat: 'sofa', product: 'lodge', size: 'l', fabric: 'velvet', hex: '#7d2036' }],
  ['table', 'Tables', 'Teak, walnut or marble on fluted columns.', { cat: 'table', product: 'dining', size: '6', finish: 'green' }],
  ['mattress', 'Mattresses', 'Foam, pocket spring or latex, in your bed size.', { cat: 'mattress', product: 'pocket' }],
].map(([c, h, p, i]) => `<a href="#design" data-cat="${c}"><div><h2>${h}</h2><p>${p}</p></div>${piece(i)}</a>`).join('');

// ---------- inside a sofa ----------
const frames = [['stage-1', 'Timber frame', 'The frame is cut and joined to your exact width. Everything else rests on this.'], ['stage-2', 'Webbing', 'Bands are stretched across the seat and back. They give the sofa its spring.'],
  ['stage-3', 'Foam', 'Layers of foam are shaped to the seat, arms and back. You choose how it feels.'], ['', 'Your fabric', 'Cut, stitched, piped and pulled tight in the fabric and colour you chose.']];
$('#view').innerHTML = frames.map(([f, n]) => f ? `<img src="img/${f}.webp" alt="Sofa: ${n.toLowerCase()}" width="1275" height="731" loading="lazy">` : piece({ cat: 'sofa', product: 'lodge', size: '3', fabric: 'velvet', hex: '#e8b9ae' }, 'Finished sofa')).join('');
$('#steps').innerHTML = frames.map(([, n, t]) => `<li><button type="button"><b>${n}</b><span>${t}</span></button></li>`).join('');
const show = k => { [...$('#view').children].forEach((e, i) => e.classList.toggle('on', i === k)); $$('#steps button').forEach((b, i) => b.setAttribute('aria-pressed', i === k)); };
$$('#steps button').forEach((b, i) => b.onclick = () => show(i)); show(1);

// ---------- configurator ----------
let cfg, lines = [], s = { cat: 'sofa', product: 'channel', size: '3', fabric: 'velvet', color: 'rosewood', finish: 'walnut', thickness: '8', qty: 1, note: '' };
try { const d = JSON.parse(sessionStorage.getItem('artique-quote')); if (d) { lines = d.lines || []; s = { ...s, ...d.s }; } } catch {}
const keep = () => { try { sessionStorage.setItem('artique-quote', JSON.stringify({ lines, s })); } catch {} };
const find = (l, id) => l.find(x => x.id === id), on = v => `aria-pressed="${!!v}"`;
function fix() {
  const ps = cfg.products.filter(p => p.cat === s.cat); if (!find(ps, s.product)) s.product = ps[0].id;
  const z = find(cfg.products, s.product).sizes; if (!find(z, s.size)) s.size = z[Math.min(1, z.length - 1)].id;
}
function draw(focus) {
  fix(); const p = find(cfg.products, s.product), it = buildItem(cfg, s), z = find(p.sizes, s.size), c = find(cfg.colors, s.color), f = find(cfg.sofaFabrics, s.fabric);
  $('#stage').innerHTML = `<div class="cap"><div><b>${esc(p.name)}</b><span>${esc(z.name)}, ${esc(z.dim)}</span></div><div class="p" aria-live="polite">${inr(it.unit * s.qty)}<small>${cfg.shop.gstPct ? 'before GST' : 'estimated price'}</small></div></div>${piece(it, `${p.name}, ${it.desc}`)}${p.layers ? `<ul class="layers">${p.layers.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}`;
  const pick = (k, list, sub) => `<div class="pick">${list.map(x => `<button type="button" id="o-${k}-${x.id}" data-k="${k}" data-v="${x.id}" ${on(s[k] === x.id)}>${esc(x.name)}${sub ? `<small>${esc(sub(x))}</small>` : ''}</button>`).join('')}</div>`;
  const plus = x => x.pct ? `${x.pct > 0 ? '+' : ''}${x.pct}%` : 'included';
  $('#opts').innerHTML = `<div class="tabs">${Object.entries(CATS).map(([k, n]) => `<button type="button" id="o-cat-${k}" data-k="cat" data-v="${k}" ${on(s.cat === k)}>${n}</button>`).join('')}</div>
   <fieldset><legend>Model</legend>${pick('product', cfg.products.filter(x => x.cat === s.cat))}<p class="fine" style="margin-top:9px">${esc(p.line)}.</p></fieldset>
   ${p.sizes.length > 1 ? `<fieldset><legend>Size</legend>${pick('size', p.sizes, x => x.dim)}</fieldset>` : ''}
   ${s.cat === 'sofa' ? `<fieldset><legend>Fabric</legend>${pick('fabric', cfg.sofaFabrics, plus)}</fieldset><fieldset><legend>Colour <em>${esc(c.name)}</em></legend><div class="sw">${cfg.colors.map(x => `<button type="button" id="o-color-${x.id}" data-k="color" data-v="${x.id}" ${on(s.color === x.id)} title="${esc(x.name)}" aria-label="${esc(x.name)}" style="background:${esc(x.hex)}"></button>`).join('')}</div></fieldset>`
     : s.cat === 'table' ? `<fieldset><legend>Finish</legend>${pick('finish', cfg.finishes, plus)}</fieldset>` : `<fieldset><legend>Thickness</legend>${pick('thickness', cfg.thickness, plus)}</fieldset>`}
   <label>Note for this piece <small>Optional: custom size, firmness, leg height</small><input id="o-note" maxlength="300" value="${esc(s.note)}"></label>
   <div class="qty"><div class="step"><button type="button" id="q-dn" aria-label="One less">−</button><output>${s.qty}</output><button type="button" id="q-up" aria-label="One more">+</button></div><button type="button" class="btn" id="addit">Add to quote</button></div>`;
  if (focus) document.getElementById(focus)?.focus({ preventScroll: true }); keep(); if (!lines.length) drawLines();
}
$('#opts').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.k) s[b.dataset.k] = b.dataset.v; else if (b.id === 'q-up') s.qty = Math.min(50, s.qty + 1); else if (b.id === 'q-dn') s.qty = Math.max(1, s.qty - 1);
  else if (b.id === 'addit') { lines.push({ ...s }); s.note = ''; s.qty = 1; drawLines(); toast('Added to your quote', '#quote', 'See quote'); }
  draw(b.id);
});
$('#opts').addEventListener('input', e => { if (e.target.id === 'o-note') { s.note = e.target.value; keep(); } });
$('#rooms').addEventListener('click', e => { const a = e.target.closest('a'); if (a && cfg) { s.cat = a.dataset.cat; draw(); } });
let tt; function toast(t, href, l) { $('#toast').innerHTML = esc(t) + (href ? `<a href="${href}">${l}</a>` : ''); $('#toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('#toast').hidden = true, 5000); }

function drawLines() {
  const its = lines.map(l => { try { return buildItem(cfg, l); } catch { return null; } }); lines = lines.filter((_, i) => its[i]); const ok = its.filter(Boolean), sum = ok.reduce((a, i) => a + i.unit * i.qty, 0);
  $('#lines').innerHTML = ok.length ? ok.map((i, k) => `<li>${piece(i)}<div><b>${esc(i.name)}</b><p>${i.qty > 1 ? i.qty + ' × ' : ''}${esc(i.desc)}${i.note ? `<br>Note: ${esc(i.note)}` : ''}</p><button type="button" data-rm="${k}">Remove</button></div><span class="amt">${inr(i.unit * i.qty)}</span></li>`).join('') + `<li class="sum" style="display:flex"><span>Estimate</span><b>${inr(sum)}</b></li>`
    : (i => `<li>${piece(i)}<div><b>${esc(i.name)}</b><p>${i.qty > 1 ? i.qty + ' × ' : ''}${esc(i.desc)}</p></div><span class="amt">${inr(i.unit * i.qty)}</span></li><li style="display:block"><p>This is the piece you are designing now. To quote several together, press <a href="#design">Add to quote</a> on each one.</p></li>`)(buildItem(cfg, s)); keep();
}
$('#lines').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { lines.splice(+b.dataset.rm, 1); drawLines(); } });
$('#qform').addEventListener('submit', async e => {
  e.preventDefault(); const f = new FormData(e.target), er = $('#q-err'), b = $('#q-send'); er.hidden = true;
  if (!cfg) return; b.disabled = true; b.textContent = 'Sending…';
  try {
    const o = await api('POST', 'orders', { items: lines.length ? lines : [s], customer: { name: f.get('name'), phone: f.get('phone'), city: f.get('city') }, wantBy: f.get('wantBy'), message: f.get('message'), website: f.get('website') });
    if (!o.items) return; lines = []; keep();
    const msg = `Hello ${cfg.shop.name}, I have asked for quote ${o.code}:\n${o.items.map(i => `• ${i.qty} × ${i.name}: ${i.desc}`).join('\n')}\nEstimate: ${inr(o.totals.total)}`;
    $('#quotebox').innerHTML = `<div class="done" tabindex="-1"><h2>We have your request</h2><p>Your order number is</p><p class="code">${esc(o.code)}</p><p>Keep this number. With the last 4 digits of your phone you can see your quote and progress at any time.</p></div>
      <div style="align-self:center;display:grid;gap:14px;justify-items:start"><div class="row">${cfg.shop.whatsapp ? `<a class="btn" target="_blank" rel="noopener" href="${esc(waLink(cfg.shop.whatsapp, msg))}">Send it on WhatsApp too</a>` : ''}<a class="btn line" data-page="track" href="track#${esc(trackHash(o))}">See my order</a></div><p class="fine">${cfg.shop.whatsapp ? 'Messaging us on WhatsApp helps us reply faster.' : 'We will contact you on the number you gave.'}</p></div>`;
    $('.done').focus({ preventScroll: true }); $('#quote').scrollIntoView();
  } catch (x) { er.textContent = x.message; er.hidden = false; } finally { b.disabled = false; b.textContent = 'Request this quote'; }
});

// ---------- WhatsApp example, from the real message wording ----------
{
  const o = { code: 'AR-1006', key: 'x', customer: { name: 'Priya' }, items: [{ cat: 'sofa', name: 'Haveli', desc: '3 seater, 225 × 95 cm, Velvet in Rosewood', qty: 1, unit: 62640 }], payments: [{ amount: 31320 }], events: [], advancePct: 50, deliveryDate: '', gstPct: 0 };
  const cut = (k, pay) => esc(customerMessage({ ...o, payments: pay ? o.payments : [] }, { name: 'ARTIQUE BY RE' }, origin(), k).split('\n\nSee your order')[0]);
  $('#chat').innerHTML = `<div>${cut('quoted')}</div><div class="me">Looks perfect. Sending the advance now.</div><div>${cut('confirmed', 1)}</div><div><img src="img/stage-1.webp" alt="" width="1275" height="731" loading="lazy">${cut('make1', 1)}</div><p class="fine">An example conversation.</p>`;
}
try {
  cfg = await api('GET', 'config'); const S = cfg.shop; draw(); drawLines(); $('#adv').textContent = `${S.advancePct}% of the total`;
  if (S.whatsapp) for (const a of $$('.wa')) { a.href = waLink(S.whatsapp, `Hello ${S.name}, I would like to ask about `); a.target = '_blank'; a.rel = 'noopener'; a.hidden = false; }
  $('#addr').innerHTML = [S.address && `<span>${esc(S.address)}</span>`, S.hours && `<span>${esc(S.hours)}</span>`, S.phone && `<a href="tel:${esc(S.phone.replace(/[^\d+]/g, ''))}">${esc(S.phone)}</a>`, S.email && `<a href="mailto:${esc(S.email)}">${esc(S.email)}</a>`, S.instagram && `<a href="https://instagram.com/${esc(S.instagram)}" target="_blank" rel="noopener">Instagram</a>`].filter(Boolean).join('');
} catch (e) { cfg ||= null; $('#stage').innerHTML = `<p class="err" style="padding:5%">${esc(e.message)}</p>`; }
