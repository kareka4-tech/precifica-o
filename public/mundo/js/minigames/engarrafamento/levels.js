import { rng, hash, shuffle } from '../common.js';
export const TOTAL = 160;
export const MAX_DOCK = 7;
export const COLORS = ['#ff4d6d', '#3a8bff', '#ffc531', '#2fb67c', '#a764ff', '#ff8a2a', '#2ec4c6', '#ff70c8'];
export const COLOR_NAMES = ['vermelho', 'azul', 'amarelo', 'verde', 'roxo', 'laranja', 'turquesa', 'rosa'];
const D = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
export const cells = (v) => Array.from({ length: v.len }, (_, k) => (v.h ? [v.x + k, v.y] : [v.x, v.y + k]));
export function occ(st) { const m = new Map(); for (const v of st.cars) for (const [x, y] of cells(v)) m.set(x + ',' + y, v); return m; }
export function path(st, v, m = occ(st)) {
const [dx, dy] = D[v.dir], c = cells(v);
let [fx, fy] = dx > 0 || dy > 0 ? c[c.length - 1] : c[0];
let steps = 0;
for (;;) {
fx += dx; fy += dy;
if (fx < 0 || fy < 0 || fx >= st.W || fy >= st.H) return { clear: true, steps };
const o = m.get(fx + ',' + fy); if (o && o !== v) return { clear: false, steps, hit: o };
steps++;
}
}
export const freeSlot = (st) => { for (let i = 0; i < st.open; i++) if (!st.dock[i]) return i; return -1; };
export function exit(st, id, force = false) {
const v = st.cars.find((c) => c.id === id); if (!v) return null;
const slot = freeSlot(st); if (slot < 0) return { ok: false, reason: 'cheio', v };
const p = path(st, v);
if (!p.clear && !force) return { ok: false, reason: 'bateu', v, p };
st.cars = st.cars.filter((c) => c !== v);
st.dock[slot] = { id: v.id, color: v.color, cap: v.cap, len: v.len, filled: 0, t: st.tick++ };
return { ok: true, v, slot, p };
}
export function boardOne(st) {
if (st.qi >= st.queue.length) return null;
const c = st.queue[st.qi];
let best = -1;
st.dock.forEach((d, i) => { if (d && d.color === c && d.filled < d.cap && (best < 0 || d.t < st.dock[best].t)) best = i; });
if (best < 0) return null;
const d = st.dock[best]; d.filled++; st.qi++;
const full = d.filled >= d.cap;
if (full) st.dock[best] = null;
return { slot: best, color: c, full, car: d };
}
export const won = (st) => st.qi >= st.queue.length && !st.cars.length;
export function lost(st) {
if (won(st)) return false;
const c = st.queue[st.qi];
const canBoard = st.dock.some((d) => d && d.color === c);
return !canBoard && freeSlot(st) < 0;
}
export const clone = (st) => ({ ...st, cars: st.cars.map((c) => ({ ...c })), dock: st.dock.map((d) => (d ? { ...d } : null)), queue: st.queue.slice() });
export function pickCar(st) {
const m = occ(st);
const ex = st.cars.filter((v) => path(st, v, m).clear);
if (!ex.length || freeSlot(st) < 0) return null;
const up = st.queue.slice(st.qi, st.qi + 14);
const cover = {}; st.dock.forEach((d) => { if (d) cover[d.color] = (cover[d.color] || 0) + d.cap - d.filled; });
const firstNeed = {}; const cov = { ...cover };
up.forEach((c, i) => { if (cov[c] > 0) cov[c]--; else if (firstNeed[c] === undefined) firstNeed[c] = i; });
const blocks = (v) => st.cars.filter((o) => o !== v && path(st, o, m).hit === v).length;
let best = null, bs = -1e9;
for (const v of ex) {
const f = firstNeed[v.color];
let sc = f === undefined ? -60 : 100 - f * 6;
sc += blocks(v) * 4 - v.id * 0.001;
if (sc > bs) { bs = sc; best = v; }
}
if (freeSlot(st) >= 0 && st.dock.filter(Boolean).length === st.open - 1 && firstNeed[best.color] === undefined) return null;
return best;
}
export function solve(start) {
const st = clone(start), moves = [];
for (let guard = 0; guard < 400; guard++) {
while (boardOne(st));
if (won(st)) return moves;
if (lost(st)) return null;
const v = pickCar(st); if (!v) return null;
exit(st, v.id); moves.push(v.id);
}
return null;
}
const keyOf = (st) => st.cars.map((c) => c.id).join('.') + '|' + st.dock.map((d) => (d ? d.id + ':' + d.filled : '-')).join(',') + '|' + st.qi;
export function search(start, limit = 25000) {
const seen = new Set(); let nodes = 0;
const go = (st, path0) => {
while (boardOne(st));
if (won(st)) return path0;
if (lost(st) || ++nodes > limit) return null;
const k = keyOf(st); if (seen.has(k)) return null; seen.add(k);
const m = occ(st), ex = st.cars.filter((v) => path(st, v, m).clear);
if (freeSlot(st) < 0) return null;
const up = st.queue.slice(st.qi, st.qi + 12);
const sc = (v) => { const i = up.indexOf(v.color); return i < 0 ? 99 : i; };
ex.sort((a, b) => sc(a) - sc(b) || a.id - b.id);
for (const v of ex) {
const s2 = clone(st); exit(s2, v.id);
const r = go(s2, path0.concat(v.id)); if (r) return r;
if (nodes > limit) return null;
}
return null;
};
const sol = go(clone(start), []);
return { sol, nodes };
}
export function chainDepth(st0) {
const st = clone(st0); let depth = 0;
while (st.cars.length) {
const m = occ(st), ex = st.cars.filter((v) => path(st, v, m).clear);
if (!ex.length) return -1;
st.cars = st.cars.filter((c) => !ex.includes(c)); depth++;
}
return depth;
}
export function params(n) {
const t = (n - 1) / (TOTAL - 1);
return {
W: Math.min(9, 6 + Math.floor(n / 30)), H: Math.min(12, 7 + Math.floor(n / 22)),
colors: Math.min(COLORS.length, 5 + Math.floor(n / 40)), density: 0.66 + t * 0.22,
K: 3, open: 3, chain: Math.min(7, 4 + Math.floor(n / 50)), minCars: Math.min(26, 11 + Math.floor(n / 9)),
};
}
const cache = new Map();
export function makeLevel(n) {
if (cache.has(n)) return cache.get(n);
const P = params(n);
let fallback = null;
for (let attempt = 0; attempt < 400; attempt++) {
const r = rng(hash(n, attempt, 4049));
const st = { W: P.W, H: P.H, cars: [], dock: Array(MAX_DOCK).fill(null), open: P.open, queue: [], qi: 0, tick: 0 };
const grid = new Set(); let id = 1;
const target = Math.round(P.W * P.H * P.density);
let used = 0;
for (let tries = 0; tries < 900 && used < target; tries++) {
const roll = r(), len = roll < 0.16 ? 4 : roll < 0.45 ? 3 : 2;
const h = r() < 0.5, x = Math.floor(r() * (P.W - (h ? len - 1 : 0))), y = Math.floor(r() * (P.H - (h ? 0 : len - 1)));
const inward = r() < 0.5;
const dir = h ? ((x + len / 2 < P.W / 2) === inward ? 'R' : 'L') : ((y + len / 2 < P.H / 2) === inward ? 'D' : 'U');
const v = { id, x, y, len, h, dir, cap: len, color: 0 };
if (cells(v).some(([a, b]) => grid.has(a + ',' + b))) continue;
cells(v).forEach(([a, b]) => grid.add(a + ',' + b)); st.cars.push(v); id++; used += len;
}
const tmp = clone(st); let moved = true;
while (moved) { moved = false; const m = occ(tmp); for (const v of tmp.cars) if (path(tmp, v, m).clear) { tmp.cars = tmp.cars.filter((c) => c !== v); moved = true; break; } }
const stuck = new Set(tmp.cars.map((c) => c.id));
st.cars = st.cars.filter((c) => !stuck.has(c.id));
if (st.cars.length < P.minCars) continue;
if (chainDepth(st) < P.chain) continue;
const cols = shuffle([...Array(COLORS.length).keys()], rng(hash(n, 11))).slice(0, P.colors);
shuffle(st.cars, r).forEach((v, i) => { v.color = cols[i % cols.length]; });
st.cars.sort((a, b) => a.id - b.id);
const sim = clone(st), docked = [], queue = [];
for (let guard = 0; guard < 3000 && (sim.cars.length || docked.length); guard++) {
if (docked.length < P.K && sim.cars.length) {
const m = occ(sim), ex = sim.cars.filter((v) => path(sim, v, m).clear);
const v = ex[Math.floor(r() * ex.length)];
sim.cars = sim.cars.filter((c) => c !== v); docked.push({ color: v.color, need: v.cap });
if (docked.length < P.K && sim.cars.length) continue;
}
const lastC = queue[queue.length - 1], alt = docked.filter((d) => d.color !== lastC);
const pool = alt.length ? alt : docked, d = pool[Math.floor(r() * pool.length)];
queue.push(d.color); d.need--;
if (!d.need) docked.splice(docked.indexOf(d), 1);
}
st.queue = queue;
const need = {}; st.cars.forEach((v) => { need[v.color] = (need[v.color] || 0) + v.cap; });
queue.forEach((c) => { need[c]--; });
if (Object.values(need).some((x) => x !== 0)) continue;
const res = search(st);
if (!res.sol) continue;
const lv = { n, st, sol: res.sol, cars: st.cars.length, passengers: queue.length, open: P.open, nodes: res.nodes };
if (attempt < 60 && solve(st)) { fallback = fallback || lv; continue; }
cache.set(n, lv);
return lv;
}
if (fallback) { cache.set(n, fallback); return fallback; }
throw new Error('fase sem solucao ' + n);
}
