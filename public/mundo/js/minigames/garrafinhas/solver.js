import { CAP, canPour, pour, runLen, tubeDone, solved } from './rules.js';
const keyOf = (T) => T.map((t) => t.join(',')).sort().join('|');
export function h0(T) {
let s = 0; const cols = new Set();
for (const t of T) for (let i = 0; i < t.length; i++) { cols.add(t[i]); if (i === 0 || t[i] !== t[i - 1]) s++; }
return s - cols.size;
}
export function moves(T) {
const out = []; let emptySeen = false;
for (let b = 0; b < T.length; b++) {
const B = T[b];
if (!B.length) { if (emptySeen) continue; emptySeen = true; }
for (let a = 0; a < T.length; a++) {
if (!canPour(T, a, b)) continue;
const A = T[a];
if (tubeDone(A)) continue;
if (!B.length && runLen(A) === A.length) continue; // tubo de uma cor so para tubo vazio: inutil
out.push([a, b]);
}
}
return out;
}
class Heap {
constructor() { this.a = []; }
lt(x, y) { return x.f < y.f || (x.f === y.f && x.g > y.g); }
push(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i) { const p = (i - 1) >> 1; if (!this.lt(a[i], a[p])) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
pop() {
const a = this.a, r = a[0], l = a.pop();
if (a.length) { a[0] = l; let i = 0; for (;;) { const L = 2 * i + 1, R = L + 1; let m = i; if (L < a.length && this.lt(a[L], a[m])) m = L; if (R < a.length && this.lt(a[R], a[m])) m = R; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } }
return r;
}
get size() { return this.a.length; }
}
export function astar(start, { limit = 400000, w = 1 } = {}) {
const t0 = start.map((t) => t.slice());
const open = new Heap(), seen = new Map();
open.push({ t: t0, g: 0, f: h0(t0), path: null }); seen.set(keyOf(t0), 0);
let n = 0;
while (open.size) {
if (n++ > limit) return { sol: null, nodes: n };
const cur = open.pop();
if (solved(cur.t)) { const out = []; for (let p = cur.path; p; p = p.prev) out.unshift([p.a, p.b]); return { sol: out, optimal: w === 1, nodes: n }; }
if (seen.get(keyOf(cur.t)) < cur.g) continue;
for (const [a, b] of moves(cur.t)) {
const nt = cur.t.map((x) => x.slice()); pour(nt, a, b);
const k = keyOf(nt), g = cur.g + 1;
if (seen.has(k) && seen.get(k) <= g) continue;
seen.set(k, g);
open.push({ t: nt, g, f: g + w * h0(nt), path: { a, b, prev: cur.path } });
}
}
return { sol: null, dead: true, nodes: n };
}
export function solve(start, { limit = 60000 } = {}) {
if (solved(start)) return [];
for (const w of [1, 2, 4]) { const r = astar(start, { limit, w }); if (r.sol) return r.sol; if (r.dead) return null; }
return null;
}
