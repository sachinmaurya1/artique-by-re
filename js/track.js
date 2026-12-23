import { api, $, esc, piece, DEMO } from './api.js';
import { STAGES, stageLabel, inr, niceDay, niceTime, waLink } from './core.js';
$('#t-demo').hidden = !DEMO; let o, shop = {};
async function look(body) {
  $('#t-err').hidden = true;
  try { [o, { shop }] = await Promise.all([api('POST', 'track', body), api('GET', 'config')]); $('#find').hidden = true; draw(); scrollTo(0, 0); }
  catch (e) { $('#find').hidden = false; $('#ord').innerHTML = ''; $('#t-err').textContent = e.message; $('#t-err').hidden = false; }
}
function draw() {
  const at = STAGES.indexOf(o.stage), t = o.totals, i = o.items[0], when = s => o.events.findLast(e => e.stage === s), firm = o.stage !== 'enquiry';
  const pic = i && o.cat === 'sofa' && o.stage === 'make1' ? '<img src="img/stage-1.webp" alt="A sofa frame being built" width="1275" height="731">' : i && o.cat === 'sofa' && o.stage === 'make2' ? '<img src="img/stage-3.webp" alt="A sofa with its foam fitted" width="1275" height="731">' : i ? piece(i, i.name) : '';
  $('#ord').innerHTML = `<div class="ord"><div><p style="color:var(--soft)">Order ${esc(o.code)} for ${esc(o.first)}</p><h1>${esc(o.stage === 'enquiry' ? 'We have your request' : stageLabel(o.stage, o.cat))}</h1>${pic ? `<div class="big">${pic}</div>` : '<br>'}
   <dl class="facts"><div><dt>${firm ? 'Total' : 'Estimate'}</dt><dd>${inr(t.total)}</dd></div><div><dt>Paid</dt><dd>${inr(t.paid)}</dd></div><div><dt>Balance</dt><dd>${inr(t.due)}</dd></div>${o.deliveryDate ? `<div><dt>${o.stage === 'delivered' ? 'Delivery date' : 'Expected delivery'}</dt><dd>${esc(niceDay(o.deliveryDate))}</dd></div>` : ''}</dl>
   ${t.paid ? `<div class="bar" role="img" aria-label="${Math.round(t.paid / t.total * 100)}% paid"><i style="width:${Math.min(100, t.paid / t.total * 100)}%"></i></div>` : ''}
   ${o.stage === 'quoted' ? (o.accepted ? `<p>You accepted this quote on ${esc(niceTime(o.accepted))}. Work begins when we receive the advance of <b>${inr(t.advance)}</b>.${shop.upi ? ` UPI: <b>${esc(shop.upi)}</b>` : ''}</p>` : `<p style="margin-bottom:14px">Happy with this quote? Accept it and pay the advance of <b>${inr(t.advance)}</b> to begin.</p><button class="btn" id="acc">Accept this quote</button> <p class="err" id="a-err" role="alert" hidden></p>`) : ''}
   </div><div><ol class="path">${o.stage === 'cancelled' ? '<li class="ok now">Cancelled</li>' : STAGES.map((s, k) => { const e = k <= at && when(s); return `<li class="${k <= at ? 'ok' : ''} ${k === at ? 'now' : ''}" ${k === at ? 'aria-current="step"' : ''}>${esc(s === 'enquiry' ? 'Request received' : stageLabel(s, o.cat))}${e ? `<small>${esc(niceTime(e.ts))}${e.note ? '. ' + esc(e.note) : ''}</small>` : ''}</li>`; }).join('')}</ol>
   <ul class="its">${o.items.map(i => `<li><span>${i.qty > 1 ? i.qty + ' × ' : ''}${esc(i.name)}<small>${esc(i.desc)}${i.note ? `<br>Note: ${esc(i.note)}` : ''}</small></span><span>${inr(i.unit * i.qty)}</span></li>`).join('')}${o.deliveryCharge ? `<li><span>Delivery</span><span>${inr(o.deliveryCharge)}</span></li>` : ''}${o.discount ? `<li><span>Discount</span><span>−${inr(o.discount)}</span></li>` : ''}${t.gst ? `<li><span>GST ${esc(o.gstPct)}%</span><span>${inr(t.gst)}</span></li>` : ''}${o.payments.map(p => `<li><span>Paid ${esc(niceDay(p.date))}<small>${esc(p.method)}</small></span><span>${inr(p.amount)}</span></li>`).join('')}</ul>
   ${shop.whatsapp ? `<a class="btn line" style="margin-top:18px;width:100%" target="_blank" rel="noopener" href="${esc(waLink(shop.whatsapp, `Hello ${shop.name}, I have a question about order ${o.code}.`))}">Ask about this order on WhatsApp</a>` : ''}</div></div>`;
  $('#acc')?.addEventListener('click', async e => { e.target.disabled = true; try { o = await api('POST', 'track/accept', { code: o.code, key: o.key }); draw(); } catch (x) { e.target.disabled = false; $('#a-err').textContent = x.message; $('#a-err').hidden = false; } });
}
$('#find').addEventListener('submit', e => { e.preventDefault(); look({ code: $('#t-code').value, last4: $('#t-last').value }); });
const fromHash = () => { const m = /^#(AR-\d+)-([a-z0-9]+)$/.exec(location.hash); if (m) look({ code: m[1], key: m[2] }); }; addEventListener('hashchange', fromHash); fromHash();
