// Preview data: the same order engine, saved in this browser only.
import { handle, DEFAULT_CONFIG, buildItem, today, Err } from './core.js';
const KEY = 'artique-demo-1'; let mem;
const load = () => { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY)); } catch {} return mem ||= seed(); };
const fresh = () => { try { const s = localStorage.getItem(KEY); if (s) mem = JSON.parse(s); } catch {} return load(); };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch {} };
export const reset = () => { mem = seed(); save(); };
function seed() {
  const c = structuredClone(DEFAULT_CONFIG); Object.assign(c.shop, { whatsapp: '915550100200', phone: '+91 55501 00200', upi: 'sample@upi' });
  const D = 864e5, now = Date.now(), flow = ['enquiry', 'quoted', 'confirmed', 'make1', 'make2', 'make3', 'quality', 'dispatch', 'delivered'];
  const S = (n, name, city, stage, age, items, pays, due, x = {}) => {
    const at = flow.indexOf(stage), created = now - age * D, o = { code: 'AR-' + n, key: 'sample' + n + 'abcd', created, updated: now, stage, customer: { name, phone: '9155501' + String(n).padStart(5, '0'), city, address: '' }, items: items.map(i => buildItem(c, i)), discount: 0, deliveryCharge: 0, gstPct: 0, advancePct: 50, wantBy: '', deliveryDate: due == null ? '' : today(new Date(now + due * D)), message: '', notes: '', payments: [], events: flow.slice(0, at + 1).map((s, i) => ({ ts: created + (at ? i / at : 0) * age * D * .9, stage: s, note: '' })), source: 'website', ...x };
    const tot = o.items.reduce((a, i) => a + i.unit * i.qty, 0); o.payments = pays.map(([f, m, d], i) => ({ id: 'p' + n + i, amount: Math.round(tot * f), method: m, date: today(new Date(now - d * D)) })); return o;
  };
  const sofa = (product, size, fabric, color, qty = 1) => ({ product, size, fabric, color, qty }), T = (product, size, finish, qty = 1) => ({ product, size, finish, qty }), M = (product, size, thickness, qty = 1) => ({ product, size, thickness, qty });
  const orders = [
    S(1009, 'Kavya Nair', 'Pune', 'enquiry', 0.1, [sofa('channel', '3', 'velvet', 'peacock')], [], null, { message: 'We are on the 4th floor. Can the back be a little lower?' }),
    S(1008, 'Imran Shaikh', 'Mumbai', 'quoted', 2, [T('dining', '6', 'green')], [], 34, { accepted: now - D }),
    S(1007, 'Devika Rao', 'Bengaluru', 'quoted', 4, [M('latex', 'king', '8'), M('ortho', 'single', '6', 2)], [], 20),
    S(1006, 'Arjun Mehta', 'Mumbai', 'make2', 12, [sofa('lodge', '3', 'linen', 'saffron')], [[.5, 'UPI', 10]], 9),
    S(1005, 'Sana Qureshi', 'Thane', 'make3', 18, [sofa('cloud', '3', 'boucle', 'chalk'), T('coffee', 'pair', 'walnut')], [[.5, 'Bank transfer', 17]], 5),
    S(1004, 'Rohit Kulkarni', 'Nashik', 'make1', 7, [T('dining', '8', 'teak')], [[.5, 'UPI', 6]], 21),
    S(1003, 'Meher Irani', 'Mumbai', 'quality', 24, [sofa('lodge', 'l', 'leather', 'tan')], [[.5, 'Card', 23], [.25, 'UPI', 6]], 2),
    S(1002, 'Neha Bansal', 'Pune', 'dispatch', 20, [M('pocket', 'queen', '10')], [[.5, 'UPI', 19], [.5, 'UPI', 1]], 0),
    S(1001, 'Joseph Dsouza', 'Panaji', 'delivered', 40, [sofa('channel', '2', 'velvet', 'oxblood')], [[.5, 'Cash', 38], [.5, 'UPI', 5]], -4)];
  return { config: c, orders, n: 1009 };
}
const store = {
  getConfig: async () => load().config, putConfig: async c => { mem.config = c; }, nextNumber: async () => ++load().n, list: async () => [...load().orders].sort((a, b) => b.created - a.created),
  get: async c => load().orders.find(o => o.code === c) || null, insert: async o => { mem.orders.push(o); },
  update: async (c, fn) => { const i = load().orders.findIndex(o => o.code === c); if (i < 0) throw new Err(404, 'Order not found'); const o = structuredClone(mem.orders[i]); fn(o); o.updated = Date.now(); mem.orders[i] = o; return o; },
  remove: async c => { mem.orders = mem.orders.filter(o => o.code !== c); }, hit: async () => true,
};
export async function call(method, path, body) { if (path === 'login' || path === 'logout') return { ok: true }; fresh(); const r = await handle({ method, path, body: body ? structuredClone(body) : {}, admin: true, store }); save(); return structuredClone(r); }
