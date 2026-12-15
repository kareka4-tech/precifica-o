import { rng, hash, shuffle } from '../common.js';
import { KINDS, SIM } from './art.js';
export const TOTAL = 200;
export { KINDS };
export const clone = (st) => ({ shelves: st.shelves.map((s) => ({ f: s.f.slice(), L: s.L.map((l) => l.slice()), lock: s.lock })), matches: st.matches || 0 });
export const open = (s) => !s.lock;
export const freeSlot = (s, want = -1) => { if (s.lock) return -1; if (want >= 0 && s.f[want] < 0) return want; return s.f.indexOf(-1); };
export function canMove(st, i, a, j) {
const A = st.shelves[i], B = st.shelves[j];
return i !== j && A && B && !A.lock && !B.lock && A.f[a] >= 0 && B.f.includes(-1);
}
export function move(st, i, a, j, want = -1) {
if (!canMove(st, i, a, j)) return null;
const B = st.shelves[j], b = freeSlot(B, want);
B.f[b] = st.shelves[i].f[a]; st.shelves[i].f[a] = -1;
const ev = { from: [i, a], to: [j, b], k: B.f[b], matches: [], reveals: [], unlocks: [] };
settle(st, ev);
return ev;
}
export function settle(st, ev) {
for (let guard = 0; guard < 50; guard++) {
let changed = false;
st.shelves.forEach((s, i) => {
if (!s.lock && s.f[0] >= 0 && s.f[0] === s.f[1] && s.f[1] === s.f[2]) {
ev.matches.push({ shelf: i, k: s.f[0] }); s.f = [-1, -1, -1]; st.matches++; changed = true;
st.shelves.forEach((o, oi) => { if (o.lock > 0) { o.lock--; if (!o.lock) ev.unlocks.push(oi); } });
}
});
st.shelves.forEach((s, i) => {
if (s.f.every((x) => x < 0) && s.L.length) { s.f = s.L.shift(); ev.reveals.push(i); changed = true; }
});
if (!changed) break;
}
}
export function removeKind(st, k, n = 3) { // martelo
const ev = { matches: [], reveals: [], unlocks: [], removed: [] };
const order = [...st.shelves.keys()].sort((x, y) => (st.shelves[x].lock ? 1 : 0) - (st.shelves[y].lock ? 1 : 0));
for (const i of order) { const s = st.shelves[i]; for (let a = 0; a < 3 && n; a++) if (s.f[a] === k) { s.f[a] = -1; n--; ev.removed.push([i, a, -1]); } }
for (const i of order) { const s = st.shelves[i]; for (let d = 0; d < s.L.length && n; d++) for (let a = 0; a < 3 && n; a++) if (s.L[d][a] === k) { s.L[d][a] = -1; n--; ev.removed.push([i, a, d]); } }
st.shelves.forEach((s) => { s.L = s.L.filter((l) => l.some((x) => x >= 0)); });
st.matches++;
st.shelves.forEach((o, oi) => { if (o.lock > 0) { o.lock--; if (!o.lock) ev.unlocks.push(oi); } });
settle(st, ev);
return ev;
}
export const won = (st) => st.shelves.every((s) => s.f.every((x) => x < 0) && !s.L.length);
export const itemsLeft = (st) => st.shelves.reduce((a, s) => a + s.f.filter((x) => x >= 0).length + s.L.reduce((b, l) => b + l.filter((x) => x >= 0).length, 0), 0);
export function hasMove(st) {
const S = st.shelves, free = S.some((s) => !s.lock && s.f.includes(-1));
return free && S.some((s) => !s.lock && s.f.some((x) => x >= 0) && (s.f.includes(-1) ? S.some((o) => o !== s && !o.lock && o.f.includes(-1)) : true));
}
function pickMove(st, r) {
const S = st.shelves, U = S.map((s, i) => i).filter((i) => !S[i].lock);
const nfree = (i) => S[i].f.filter((x) => x < 0).length, cnt = (i) => 3 - nfree(i);
const totalFree = U.reduce((a, i) => a + nfree(i), 0);
if (!totalFree) return null;
const dest = (x, j, avoid) => {
let best = -1, bs = -1e9;
for (const t of U) {
if (t === j || !nfree(t)) continue;
const same = S[t].f.filter((y) => y === x).length;
const sc = same * 30 - (avoid && avoid.has(t) ? 20 : 0) + (cnt(t) === 0 ? -5 : 0) + r() * 3;
if (sc > bs) { bs = sc; best = t; }
}
return best;
};
for (const j of U) {
if (!nfree(j)) continue;
for (const k of new Set(S[j].f)) {
if (k < 0 || S[j].f.filter((x) => x === k).length !== 2) continue;
let src = null, sc = 1e9;
for (const i of U) if (i !== j) { const a = S[i].f.indexOf(k); if (a >= 0 && cnt(i) + r() < sc) { sc = cnt(i) + r(); src = [i, a, j]; } }
if (src) return src;
}
}
const vis = {};
for (const i of U) S[i].f.forEach((k, a) => { if (k >= 0) (vis[k] = vis[k] || []).push([i, a]); });
let plan = null, pc = 1e9;
for (const k in vis) {
if (vis[k].length < 3) continue;
for (const j of U) {
const have = S[j].f.filter((x) => x === +k).length, junk = cnt(j) - have;
if (totalFree - nfree(j) < junk) continue;
const c = junk * 1.2 + (3 - have) + r() * 0.8;
if (c < pc) { pc = c; plan = { k: +k, j, junk }; }
}
}
if (plan) {
const { k, j } = plan;
if (plan.junk) { const a = S[j].f.findIndex((x) => x >= 0 && x !== k); const t = dest(S[j].f[a], j); if (t >= 0) return [j, a, t]; }
else {
let src = null, sc = 1e9;
for (const [i, a] of vis[k]) if (i !== j) { const c = cnt(i) - (S[i].L.length ? 0.5 : 0) + r() * 0.5; if (c < sc) { sc = c; src = [i, a, j]; } }
if (src) return src;
}
}
let pick = null, ps = 1e9;
for (const i of U) {
if (!cnt(i)) continue;
const c = cnt(i) - (S[i].L.length ? 1.5 : 0) + r();
if (c < ps) { ps = c; pick = i; }
}
if (pick === null) return null;
const a = S[pick].f.findIndex((x) => x >= 0), t = dest(S[pick].f[a], pick);
return t >= 0 ? [pick, a, t] : null;
}
export function solve(start, { tries = 16, seed = 1, maxSteps = 500 } = {}) {
const r = rng(seed);
for (let t = 0; t < tries; t++) {
const st = clone(start), path = []; let last = null;
for (let step = 0; step < maxSteps && !won(st); step++) {
const m = pickMove(st, r); if (!m) break;
move(st, m[0], m[1], m[2]); path.push(m); last = m;
}
if (won(st)) return path;
}
return null;
}
const cache = new Map();
export function params(n) {
const tier = (n - 1) / (TOTAL - 1);
const S = Math.min(16, 7 + Math.floor((n - 1) / 18));
const D = Math.min(6, 2 + Math.floor((n - 1) / 40));
const free = Math.max(3, 5 - Math.floor(n / 60));
const unlocked = Math.min(KINDS, 10 + Math.floor((n - 1) / 4));
const kinds = Math.min(unlocked, 6 + Math.floor((n - 1) / 7));
const locks = n < 30 ? 1 : n < 80 ? 2 : n < 140 ? 3 : 4;
return { tier, S, D, free, kinds, unlocked, locks };
}
export function palette(n, kinds, unlocked) {
const r = rng(hash(n, 77));
const fresh = [...Array(Math.min(3, unlocked)).keys()].map((i) => unlocked - 1 - i);
const rest = shuffle([...Array(unlocked - fresh.length).keys()], r);
const out = [], used = new Set();
for (const k of [...fresh, ...rest]) { if (out.length >= kinds) break; if (used.has(SIM[k])) continue; out.push(k); used.add(SIM[k]); }
for (const k of rest) { if (out.length >= kinds) break; if (!out.includes(k)) out.push(k); }
return out;
}
export function makeLevel(n) {
if (cache.has(n)) return cache.get(n);
const P = params(n);
for (let attempt = 0; attempt < 120; attempt++) {
const r = rng(hash(n, attempt, 5153));
const front = P.S * 3 - P.free;
let back = Math.round(P.S * 3 * (P.D - 1) * (0.72 + r() * 0.16));
let total = front + back; total -= total % 3; back = total - front;
const N3 = total / 3, kinds = Math.min(P.kinds, N3);
const pal = palette(n, kinds, P.unlocked);
const items = []; for (let t = 0; t < N3; t++) items.push(pal[t % kinds], pal[t % kinds], pal[t % kinds]);
shuffle(items, r);
const shelves = Array.from({ length: P.S }, () => ({ f: [-1, -1, -1], L: [], lock: 0 }));
const fslots = shuffle([...Array(P.S * 3).keys()], r).slice(0, front);
fslots.forEach((x, i) => { shelves[(x / 3) | 0].f[x % 3] = items[i]; });
const bslots = shuffle([...Array(P.S * 3 * (P.D - 1)).keys()], r).slice(0, back);
const layers = shelves.map(() => Array.from({ length: P.D - 1 }, () => [-1, -1, -1]));
bslots.forEach((x, i) => { const sh = x % P.S, rest = (x / P.S) | 0; layers[sh][(rest / 3) | 0][rest % 3] = items[front + i]; });
shelves.forEach((s, i) => { s.L = layers[i].filter((l) => l.some((v) => v >= 0)); });
shelves.forEach((s) => { if (s.f.every((v) => v < 0) && s.L.length) s.f = s.L.shift(); });
const tri = (f) => f[0] >= 0 && f[0] === f[1] && f[1] === f[2];
if (shelves.some((s) => tri(s.f) || s.L.some(tri))) continue;
const lockIx = shuffle([...Array(P.S).keys()], r).slice(0, P.locks);
lockIx.forEach((i, k) => { shelves[i].lock = 2 + k + Math.floor(P.tier * 4); });
const st = { shelves, matches: 0 };
const sol = solve(st, { seed: hash(n, attempt) });
if (!sol) continue;
const time = Math.round((20 - 5 * P.tier + N3 * (7.8 - 3.6 * P.tier)) / 5) * 5;
const lv = { n, st, time, triples: N3, kinds, sol: sol.length };
cache.set(n, lv);
return lv;
}
throw new Error('fase sem solucao ' + n);
}
export const starsFor = (left, time) => (left >= time * 0.45 ? 3 : left >= time * 0.2 ? 2 : 1);
