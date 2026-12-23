// Everything the shop "knows": catalogue, prices, order stages, money and WhatsApp wording.
// The Cloudflare Worker and the browser preview both run this same file.

export const DEFAULT_CONFIG = {
  shop: { name: 'ARTIQUE BY RE', whatsapp: '', phone: '', email: '', address: '', hours: '', instagram: '', upi: '', advancePct: 50, gstPct: 0 },
  // Prices are starting examples in whole rupees. Change them in Studio > Prices and shop.
  sofaFabrics: [
    { id: 'linen', name: 'Linen weave', pct: 0 }, { id: 'velvet', name: 'Velvet', pct: 8 },
    { id: 'boucle', name: 'Bouclé', pct: 14 }, { id: 'leather', name: 'Leather', pct: 45 }],
  colors: [
    { id: 'chalk', name: 'Chalk', hex: '#f4efe8' }, { id: 'oat', name: 'Oat', hex: '#d9c4a5' }, { id: 'rosewood', name: 'Rosewood', hex: '#c98a83' },
    { id: 'oxblood', name: 'Oxblood', hex: '#7d2036' }, { id: 'saffron', name: 'Saffron', hex: '#d9963b' }, { id: 'tan', name: 'Tan', hex: '#a9683c' },
    { id: 'moss', name: 'Moss', hex: '#6f7a4c' }, { id: 'peacock', name: 'Peacock', hex: '#1f5f6b' }, { id: 'indigo', name: 'Indigo', hex: '#2f3f6e' },
    { id: 'charcoal', name: 'Charcoal', hex: '#4c4849' }],
  finishes: [
    { id: 'teak', name: 'Teak', pct: 0 }, { id: 'walnut', name: 'Walnut', pct: 12 },
    { id: 'white', name: 'White marble', pct: 20 }, { id: 'green', name: 'Green marble', pct: 35 }],
  thickness: [{ id: '6', name: '6 inch', pct: 0 }, { id: '8', name: '8 inch', pct: 18 }, { id: '10', name: '10 inch', pct: 36 }],
  products: [
    { id: 'lodge', cat: 'sofa', name: 'Haveli', line: 'Straight arms, piped seats, tapered walnut legs', sizes: [
      { id: '2', name: '2 seater', dim: '170 × 95 cm', price: 42000 }, { id: '3', name: '3 seater', dim: '225 × 95 cm', price: 58000 }, { id: 'l', name: 'L shape', dim: '260 × 170 cm', price: 82000 }] },
    { id: 'channel', cat: 'sofa', name: 'Mehrab', line: 'A curved sofa with a hand-channelled back', sizes: [
      { id: '2', name: '2 seater', dim: '175 × 90 cm', price: 64000 }, { id: '3', name: '3 seater', dim: '235 × 90 cm', price: 86000 }] },
    { id: 'cloud', cat: 'sofa', name: 'Badal', line: 'Low and deep, with overfilled cushions', sizes: [
      { id: '2', name: '2 seater', dim: '195 × 108 cm', price: 72000 }, { id: '3', name: '3 seater', dim: '260 × 108 cm', price: 98000 }] },
    { id: 'dining', cat: 'table', name: 'Stambh dining', line: 'Oval top on two fluted columns', sizes: [
      { id: '4', name: '4 seater', dim: '124 × 104 cm', price: 38000 }, { id: '6', name: '6 seater', dim: '184 × 104 cm', price: 52000 }, { id: '8', name: '8 seater', dim: '240 × 104 cm', price: 68000 }] },
    { id: 'coffee', cat: 'table', name: 'Jodi coffee pair', line: 'Two round tables that nest together', sizes: [
      { id: 'pair', name: 'Pair', dim: '100 cm and 62 cm round', price: 28000 }] },
    { id: 'ortho', cat: 'mattress', name: 'Ortho', line: 'Firm support foam for a flat, steady back', layers: ['Quilted cover', 'Soft comfort foam', 'Medium support foam', 'High density base'], sizes: [] },
    { id: 'pocket', cat: 'mattress', name: 'Pocket spring', line: 'Springs wrapped one by one, so you feel less movement', layers: ['Quilted cover', 'Comfort foam', 'Pocketed springs', 'Firm base'], sizes: [] },
    { id: 'latex', cat: 'mattress', name: 'Latex and coir', line: 'Springy latex over a breathable coir base', layers: ['Quilted cover', 'Soft latex', 'Latex core', 'Coir base'], sizes: [] }],
};
{
  const base = { ortho: 9000, pocket: 13000, latex: 17000 };
  for (const p of DEFAULT_CONFIG.products) if (base[p.id]) p.sizes = [
    ['single', 'Single', '72 × 36 inch', 1], ['double', 'Double', '72 × 48 inch', 1.32], ['queen', 'Queen', '78 × 60 inch', 1.75], ['king', 'King', '78 × 72 inch', 2.1],
  ].map(([id, name, dim, k]) => ({ id, name, dim, price: Math.round(base[p.id] * k / 100) * 100 }));
}
export const CATS = { sofa: 'Sofas', table: 'Tables', mattress: 'Mattresses' };

// ---------- stages ----------
export const STAGES = ['enquiry', 'quoted', 'confirmed', 'make1', 'make2', 'make3', 'quality', 'dispatch', 'delivered'];
const MAKE = {
  sofa: ['Building the frame', 'Webbing and foam', 'Upholstery'],
  table: ['Cutting the material', 'Joinery and assembly', 'Polishing'],
  mattress: ['Cutting the core', 'Layering', 'Quilting and stitching'],
  mixed: ['Cutting and frames', 'Assembly', 'Finishing'],
};
export function stageLabel(stage, cat = 'mixed') {
  const i = ['make1', 'make2', 'make3'].indexOf(stage);
  if (i >= 0) return (MAKE[cat] || MAKE.mixed)[i];
  return { enquiry: 'New enquiry', quoted: 'Quote sent', confirmed: 'Order confirmed', quality: 'Quality check', dispatch: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled' }[stage] || stage;
}
export function orderCat(o) { const s = new Set(o.items.map(i => i.cat)); return s.size === 1 && MAKE[[...s][0]] ? [...s][0] : 'mixed'; }

// ---------- money ----------
export const inr = n => '₹' + Math.round(n || 0).toLocaleString('en-IN');
const by = (list, id) => (list || []).find(x => x.id === id);
export function buildItem(cfg, raw) {
  const p = by(cfg.products, raw?.product); if (!p) throw new Err(400, 'Please choose a product');
  const size = by(p.sizes, raw.size); if (!size) throw new Err(400, 'Please choose a size');
  let pct = 0; const desc = [size.name, size.dim], it = { id: uid(), product: p.id, cat: p.cat, name: p.name, size: size.id };
  if (p.cat === 'sofa') {
    const f = by(cfg.sofaFabrics, raw.fabric), c = by(cfg.colors, raw.color); if (!f || !c) throw new Err(400, 'Please choose a fabric and colour');
    pct = f.pct; it.fabric = f.id; it.color = c.id; it.hex = c.hex; desc.push(`${f.name} in ${c.name}`);
  } else if (p.cat === 'table') {
    const f = by(cfg.finishes, raw.finish); if (!f) throw new Err(400, 'Please choose a finish'); pct = f.pct; it.finish = f.id; desc.push(f.name);
  } else {
    const t = by(cfg.thickness, raw.thickness); if (!t) throw new Err(400, 'Please choose a thickness'); pct = t.pct; it.thickness = t.id; desc.push(t.name + ' thick');
  }
  it.qty = int(raw.qty, 1, 50, 1); it.unit = Math.round(size.price * (1 + pct / 100) / 10) * 10; it.note = str(raw.note, 300); it.desc = desc.join(', ');
  return it;
}
export function totals(o) {
  const sub = o.items.reduce((a, i) => a + i.unit * i.qty, 0), net = Math.max(0, sub + (o.deliveryCharge || 0) - (o.discount || 0));
  const gst = Math.round(net * (o.gstPct || 0) / 100), total = net + gst, paid = o.payments.reduce((a, p) => a + p.amount, 0);
  return { sub, gst, total, paid, due: total - paid, advance: Math.round(total * (o.advancePct ?? 50) / 100) };
}

// ---------- small helpers ----------
export class Err extends Error { constructor(status, msg) { super(msg); this.status = status; } }
export const uid = (n = 8) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
const str = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, max);
function int(v, min, max, dflt) { if (v === undefined || v === null || v === '') { if (dflt !== undefined) return dflt; throw new Err(400, 'A number is missing'); }
  const n = Math.round(Number(v)); if (!Number.isFinite(n) || n < min || n > max) throw new Err(400, `Enter a number between ${min} and ${max.toLocaleString('en-IN')}`); return n; }
const day = v => { const s = str(v, 10); if (!s) return ''; if (!/^\d{4}-\d\d-\d\d$/.test(s) || isNaN(Date.parse(s))) throw new Err(400, 'That date is not valid'); return s; };
export const today = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d);
export const niceDay = s => s ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(s.slice(0, 10) + 'T00:00:00Z')) : '';
export const niceTime = ts => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(ts));
/** Digits with country code. A plain 10 digit number is taken as Indian. */
export function phone(v) {
  let d = str(v, 40).replace(/\D/g, ''); const plus = /^\s*\+/.test(String(v ?? ''));
  if (!plus) { d = d.replace(/^0+/, ''); if (d.length === 10) d = '91' + d; }
  if (d.length < 11 || d.length > 15) throw new Err(400, 'Enter a valid WhatsApp number, 10 digits or with country code'); return d;
}

// ---------- WhatsApp ----------
export const waLink = (num, text) => `https://wa.me/${String(num).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
export const trackHash = o => `${o.code}-${o.key}`;
export function customerMessage(o, shop, origin, kind = o.stage) {
  const t = totals(o), first = o.customer.name.split(' ')[0], cat = orderCat(o), link = `${origin}/track#${trackHash(o)}`;
  const items = o.items.map(i => `• ${i.qty > 1 ? i.qty + ' × ' : ''}${i.name}: ${i.desc}`).join('\n'), when = o.deliveryDate ? niceDay(o.deliveryDate) : '';
  const body = {
    enquiry: `Thank you for your enquiry ${o.code}. We are checking your choices and will send the final quote soon.\n\n${items}`,
    quoted: `Your quote ${o.code} is ready.\n\n${items}\n\nTotal: ${inr(t.total)}${o.gstPct ? ` (including ${o.gstPct}% GST)` : ''}\nAdvance to begin: ${inr(t.advance)}${shop.upi ? `\nUPI: ${shop.upi}` : ''}${when ? `\nExpected delivery: ${when}` : ''}`,
    confirmed: `Your order ${o.code} is confirmed. We have received ${inr(t.paid)}. Balance: ${inr(t.due)}.${when ? `\nExpected delivery: ${when}` : ''}`,
    quality: `Your order ${o.code} is made and in its final quality check.${t.due > 0 ? `\nBalance before delivery: ${inr(t.due)}${shop.upi ? `\nUPI: ${shop.upi}` : ''}` : ''}`,
    dispatch: `Your order ${o.code} is out for delivery${when ? ` (${when})` : ''}. Please keep the entrance and lift clear.${t.due > 0 ? `\nBalance due: ${inr(t.due)}` : ''}`,
    delivered: `Your order ${o.code} has been delivered. Thank you for choosing us. If anything needs attention, reply here.`,
    cancelled: `Your order ${o.code} has been cancelled. Reply here if you have a question.`,
    payment: `We have received your payment for ${o.code}. Paid so far: ${inr(t.paid)} of ${inr(t.total)}. Balance: ${inr(t.due)}.`,
    reminder: `A reminder for order ${o.code}: the balance is ${inr(t.due)}.${shop.upi ? `\nUPI: ${shop.upi}` : ''}`,
  }[kind] || `Update on your order ${o.code}: ${stageLabel(kind, cat)} has started.${when ? `\nExpected delivery: ${when}` : ''}`;
  return `Hello ${first},\n\n${body}\n\nSee your order: ${link}\n\n${shop.name}`;
}

// ---------- API ----------
/** What a customer may see. Never includes phone, address or private notes. */
export function publicOrder(o) {
  return { code: o.code, key: o.key, first: o.customer.name.split(' ')[0], stage: o.stage, cat: orderCat(o), items: o.items.map(({ id, ...i }) => i), totals: totals(o), gstPct: o.gstPct, discount: o.discount, deliveryCharge: o.deliveryCharge,
    advancePct: o.advancePct, payments: o.payments.map(({ date, amount, method }) => ({ date, amount, method })), deliveryDate: o.deliveryDate, accepted: o.accepted || 0, events: o.events.map(({ ts, stage, note }) => ({ ts, stage, note })) };
}
function customer(b) {
  const name = str(b?.name, 80); if (name.length < 2) throw new Err(400, 'Please enter a name');
  return { name, phone: phone(b.phone), city: str(b.city, 60), address: str(b.address, 300) };
}
function freeItem(cfg, r) {
  if (r.custom || !r.product) { const name = str(r.name, 80); if (!name) throw new Err(400, 'Give the item a name'); return { id: str(r.id, 12) || uid(), cat: CATS[r.cat] ? r.cat : 'custom', custom: true, name, desc: str(r.desc, 300), note: str(r.note, 300), qty: int(r.qty, 1, 50, 1), unit: int(r.unit, 0, 1e7) }; }
  const it = buildItem(cfg, r); it.id = str(r.id, 12) || it.id; if (r.unit !== undefined && r.unit !== '') it.unit = int(r.unit, 0, 1e7); if (r.desc) it.desc = str(r.desc, 300); return it;
}
function newOrder(cfg, code, cust, items, x = {}) {
  const now = Date.now();
  return { code, key: uid(14), created: now, updated: now, stage: 'enquiry', customer: cust, items, discount: 0, deliveryCharge: 0, gstPct: cfg.shop.gstPct || 0, advancePct: cfg.shop.advancePct ?? 50,
    wantBy: day(x.wantBy), deliveryDate: '', message: str(x.message, 800), notes: '', payments: [], events: [{ ts: now, stage: 'enquiry', note: '' }], source: x.source || 'website' };
}
function cleanConfig(b) {
  const c = structuredClone(DEFAULT_CONFIG), s = b?.shop || {};
  for (const k of ['email', 'address', 'hours', 'instagram', 'upi']) c.shop[k] = str(s[k], 300);
  c.shop.instagram = c.shop.instagram.replace(/^.*instagram\.com\//i, '').replace(/[^\w.]/g, '');
  c.shop.name = str(s.name, 60) || c.shop.name; c.shop.phone = str(s.phone, 30); c.shop.whatsapp = str(s.whatsapp, 30) ? phone(s.whatsapp) : '';
  c.shop.advancePct = int(s.advancePct, 0, 100, 50); c.shop.gstPct = int(s.gstPct, 0, 40, 0);
  for (const k of ['sofaFabrics', 'finishes', 'thickness']) for (const f of c[k]) f.pct = int(by(b[k], f.id)?.pct, -90, 500, f.pct);
  for (const p of c.products) for (const z of p.sizes) z.price = int(by(by(b.products, p.id)?.sizes, z.id)?.price, 0, 1e7, z.price);
  return c;
}

/** store: getConfig, putConfig, nextNumber, list, get, insert, update(code, fn), remove, hit(key, max, seconds) */
export async function handle({ method, path, body, admin, store, ip = 'local' }) {
  const cfg = async () => (await store.getConfig()) || DEFAULT_CONFIG, r = `${method} ${path}`;
  if (r === 'GET config') return cfg();
  if (r === 'POST orders') {
    if (body?.website) return { code: 'AR-0000', key: '' }; // hidden field, only bots fill it
    if (!Array.isArray(body?.items) || !body.items.length || body.items.length > 20) throw new Err(400, 'Add at least one piece to your quote');
    const c = await cfg(), cust = customer(body.customer), items = body.items.map(i => buildItem(c, i)), o = newOrder(c, '', cust, items, { wantBy: body.wantBy, message: body.message });
    if (!await store.hit('order:' + ip, 8, 3600)) throw new Err(429, 'Too many requests from this connection. Please try again in an hour or message us.');
    o.code = 'AR-' + await store.nextNumber(); await store.insert(o); return publicOrder(o);
  }
  if (r === 'POST track' || r === 'POST track/accept') {
    const code = str(body?.code, 12).toUpperCase().replace(/\s/g, '').replace(/^(AR)?-?(?=\d)/, 'AR-'), no = new Err(404, 'We could not find an order with those details. Please check the code and number.');
    const key = str(body?.key, 20), last4 = str(body?.last4, 4);
    if (!key && !await store.hit(`track:${code}`, 10, 900)) throw new Err(429, 'Too many tries for this order. Please wait 15 minutes.');
    if (!await store.hit('trackip:' + ip, 120, 900)) throw new Err(429, 'Too many tries. Please wait 15 minutes.');
    const o = await store.get(code); if (!o || !(key ? key === o.key : last4.length === 4 && o.customer.phone.endsWith(last4))) throw no;
    if (path === 'track') return publicOrder(o);
    return publicOrder(await store.update(code, d => { if (d.stage !== 'quoted') throw new Err(409, 'This quote can no longer be accepted here. Please message us.'); if (!d.accepted) { d.accepted = Date.now(); d.events.push({ ts: Date.now(), stage: 'quoted', note: 'Quote accepted by customer' }); } }));
  }
  if (!path.startsWith('admin/')) throw new Err(404, 'Not found');
  if (!admin) throw new Err(401, 'Please sign in');
  if (r === 'GET admin/orders') return { orders: await store.list(), config: await cfg() };
  if (r === 'PUT admin/config') { const c = cleanConfig(body); await store.putConfig(c); return c; }
  if (r === 'POST admin/orders') {
    const c = await cfg(), o = newOrder(c, '', customer(body.customer), (body.items || []).map(i => freeItem(c, i)), { source: 'showroom', wantBy: body.wantBy, message: body.message });
    o.code = 'AR-' + await store.nextNumber(); await store.insert(o); return o;
  }
  const [, , code, act, id] = path.split('/'); if (!/^AR-\d+$/.test(code || '') || !path.startsWith('admin/orders/')) throw new Err(404, 'Not found');
  if (method === 'PATCH' && !act) {
    const c = await cfg(); return store.update(code, o => {
      if (body.customer) o.customer = customer(body.customer);
      if (body.items) { if (!Array.isArray(body.items) || body.items.length > 50) throw new Err(400, 'Check the items'); o.items = body.items.map(i => { const old = o.items.find(x => x.id === i.id); return old && i.product && old.product === i.product ? { ...old, desc: str(i.desc, 300) || old.desc, note: str(i.note, 300), qty: int(i.qty, 1, 50, 1), unit: int(i.unit, 0, 1e7) } : freeItem(c, i); }); }
      if ('discount' in body) o.discount = int(body.discount, 0, 1e7, 0); if ('deliveryCharge' in body) o.deliveryCharge = int(body.deliveryCharge, 0, 1e7, 0);
      if ('gstPct' in body) o.gstPct = int(body.gstPct, 0, 40, 0); if ('deliveryDate' in body) o.deliveryDate = day(body.deliveryDate); if ('notes' in body) o.notes = str(body.notes, 2000);
    });
  }
  if (method === 'DELETE' && !act) { await store.remove(code); return { ok: true }; }
  if (method === 'POST' && act === 'stage') {
    if (![...STAGES, 'cancelled'].includes(body?.stage)) throw new Err(400, 'Unknown stage');
    return store.update(code, o => { if (body.stage !== 'enquiry' && !o.items.length) throw new Err(400, 'Add an item before moving this order on'); if (o.stage === body.stage && !body.note) return; o.stage = body.stage; o.events.push({ ts: Date.now(), stage: body.stage, note: str(body.note, 300) }); });
  }
  if (method === 'POST' && act === 'payments') {
    const p = { id: uid(), amount: int(body?.amount, 1, 1e7), method: ['UPI', 'Cash', 'Bank transfer', 'Card', 'Cheque'].includes(body.method) ? body.method : 'Cash', date: day(body.date) || today() };
    return store.update(code, o => { if (p.amount > totals(o).due) throw new Err(400, `That is more than the balance of ${inr(totals(o).due)}`); o.payments.push(p);
      if (['enquiry', 'quoted'].includes(o.stage)) { o.stage = 'confirmed'; o.events.push({ ts: Date.now(), stage: 'confirmed', note: '' }); } });
  }
  if (method === 'DELETE' && act === 'payments') return store.update(code, o => { o.payments = o.payments.filter(p => p.id !== id); });
  throw new Err(404, 'Not found');
}
