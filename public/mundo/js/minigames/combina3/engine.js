import { rng } from '../common.js';
export const SIZE = 8;
const PTS = 30;
export class Board {
constructor(level, seed = 1) {
this.lv = level; this.r = rng(seed); this.nid = 1;
this.kinds = level.colors; this.mask = level.mask; // mask[r][c] = true se a casa existe
this.grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
this.ice = level.ice.map((row) => row.slice());
this.moves = level.moves; this.score = 0;
this.collected = {}; this.combo = 0;
this.fillInitial();
}
ok(r, c) { return r >= 0 && c >= 0 && r < SIZE && c < SIZE && this.mask[r][c]; }
piece(k, sp = null) { return { id: this.nid++, k, sp }; }
rk() { return Math.floor(this.r() * this.kinds); }
fillInitial() {
for (let tries = 0; tries < 50; tries++) {
for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
if (!this.ok(r, c)) { this.grid[r][c] = null; continue; }
let k; do { k = this.rk(); } while (this.makesRun(r, c, k));
this.grid[r][c] = this.piece(k);
}
if (this.findMove()) return;
}
}
makesRun(r, c, k) {
const K = (rr, cc) => (this.ok(rr, cc) && this.grid[rr][cc] ? this.grid[rr][cc].k : -9);
return (K(r, c - 1) === k && K(r, c - 2) === k) || (K(r - 1, c) === k && K(r - 2, c) === k);
}
iceLeft() { let n = 0; for (const row of this.ice) for (const v of row) n += v; return n; }
goalProgress() {
const g = this.lv.goal;
if (g.type === 'score') return [{ label: 'pontos', have: this.score, need: g.score }];
if (g.type === 'collect') return Object.entries(g.items).map(([k, need]) => ({ k: +k, have: Math.min(need, this.collected[k] || 0), need }));
return [{ label: 'gelo', have: this.lv.iceTotal - this.iceLeft(), need: this.lv.iceTotal }];
}
goalDone() { return this.goalProgress().every((p) => p.have >= p.need); }
starsNow() {
const f = this.moves / this.lv.moves;
return f >= 0.25 ? 3 : f >= 0.1 ? 2 : 1;
}
runs() {
const out = [];
const K = (r, c) => { const p = this.ok(r, c) && this.grid[r][c]; return p && p.sp !== 'rainbow' ? p.k : -1; };
for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE;) {
const k = K(r, c); let e = c + 1; while (e < SIZE && k >= 0 && K(r, e) === k) e++;
if (k >= 0 && e - c >= 3) out.push({ dir: 'h', k, cells: Array.from({ length: e - c }, (_, i) => [r, c + i]) });
c = e;
}
for (let c = 0; c < SIZE; c++) for (let r = 0; r < SIZE;) {
const k = K(r, c); let e = r + 1; while (e < SIZE && k >= 0 && K(e, c) === k) e++;
if (k >= 0 && e - r >= 3) out.push({ dir: 'v', k, cells: Array.from({ length: e - r }, (_, i) => [r + i, c]) });
r = e;
}
return out;
}
groups() {
const runs = this.runs(), gs = [];
for (const run of runs) {
const keys = new Set(run.cells.map(([r, c]) => r * SIZE + c));
const hits = gs.filter((g) => g.k === run.k && [...keys].some((x) => g.keys.has(x)));
const g = { k: run.k, keys, runs: [run] };
for (const h of hits) { h.keys.forEach((x) => g.keys.add(x)); g.runs.push(...h.runs); gs.splice(gs.indexOf(h), 1); }
gs.push(g);
}
return gs;
}
swapCells(a, b) { const t = this.grid[a[0]][a[1]]; this.grid[a[0]][a[1]] = this.grid[b[0]][b[1]]; this.grid[b[0]][b[1]] = t; }
adjacent(a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1; }
swapValue(a, b) {
if (!this.ok(...a) || !this.ok(...b) || !this.adjacent(a, b)) return 0;
const pa = this.grid[a[0]][a[1]], pb = this.grid[b[0]][b[1]];
if (!pa || !pb) return 0;
if (pa.sp === 'rainbow' || pb.sp === 'rainbow') return 20;
if (pa.sp && pb.sp) return 15;
this.swapCells(a, b);
let v = 0;
const goal = this.lv.goal, want = goal.type === 'collect' ? goal.items : null;
for (const g of this.groups()) {
v += g.keys.size; if (g.keys.size >= 4) v += 4;
if (want && want[g.k] && (this.collected[g.k] || 0) < want[g.k]) v += g.keys.size * 2;
for (const x of g.keys) { const r = (x / SIZE) | 0, c = x % SIZE; if (this.grid[r][c].sp) v += 6; if (this.ice[r][c]) v += 6; }
}
this.swapCells(a, b);
return v;
}
allMoves() {
const out = [];
for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
const v = this.swapValue([r, c], [r + dr, c + dc]); if (v) out.push({ a: [r, c], b: [r + dr, c + dc], v });
}
return out;
}
findMove() { const m = this.allMoves(); if (!m.length) return null; m.sort((x, y) => y.v - x.v); return m[0]; }
trySwap(a, b) {
const ev = [];
if (!this.moves || !this.adjacent(a, b) || !this.ok(...a) || !this.ok(...b)) return null;
const pa = this.grid[a[0]][a[1]], pb = this.grid[b[0]][b[1]];
if (!pa || !pb) return null;
this.swapCells(a, b);
const special = pa.sp === 'rainbow' || pb.sp === 'rainbow' || (pa.sp && pb.sp);
if (!special && !this.groups().length) { this.swapCells(a, b); return [{ t: 'swap', a, b, ok: false }]; }
ev.push({ t: 'swap', a, b, ok: true });
this.moves--; this.combo = 0;
if (special) this.comboSwap(pa, pb, a, b, ev);
this.cascade(ev, [a, b]);
return ev;
}
comboSwap(pa, pb, a, b, ev) {
const clear = new Set([a[0] * SIZE + a[1], b[0] * SIZE + b[1]]);
const lines = [];
const addRow = (r) => { for (let c = 0; c < SIZE; c++) if (this.ok(r, c)) clear.add(r * SIZE + c); lines.push({ type: 'h', r, c: b[1] }); };
const addCol = (c) => { for (let r = 0; r < SIZE; r++) if (this.ok(r, c)) clear.add(r * SIZE + c); lines.push({ type: 'v', r: b[0], c }); };
const area = (r0, c0, rad) => { for (let r = r0 - rad; r <= r0 + rad; r++) for (let c = c0 - rad; c <= c0 + rad; c++) if (this.ok(r, c)) clear.add(r * SIZE + c); lines.push({ type: 'bomb', r: r0, c: c0, rad }); };
const rb = pa.sp === 'rainbow' ? pa : pb.sp === 'rainbow' ? pb : null;
const other = rb === pa ? pb : pa;
const pre = [];
if (rb && other.sp === 'rainbow') { for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (this.ok(r, c)) clear.add(r * SIZE + c); lines.push({ type: 'rainbow', r: b[0], c: b[1], all: true }); }
else if (rb) {
lines.push({ type: 'rainbow', r: b[0], c: b[1], k: other.k });
for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
const p = this.grid[r][c];
if (p && p.k === other.k && p.sp !== 'rainbow') {
if (other.sp && !p.sp) { p.sp = other.sp === 'bomb' ? 'bomb' : (this.r() < 0.5 ? 'h' : 'v'); pre.push({ id: p.id, sp: p.sp }); }
clear.add(r * SIZE + c);
}
}
} else {
const s = [pa.sp, pb.sp];
const striped = s.filter((x) => x === 'h' || x === 'v').length, bombs = s.filter((x) => x === 'bomb').length;
pa.sp = pb.sp = null; // ja foram usadas aqui
if (striped === 2) { addRow(b[0]); addCol(b[1]); }
else if (bombs === 2) area(b[0], b[1], 2);
else for (let d = -1; d <= 1; d++) { if (b[0] + d >= 0 && b[0] + d < SIZE) addRow(b[0] + d); if (b[1] + d >= 0 && b[1] + d < SIZE) addCol(b[1] + d); }
}
if (rb) rb.sp = null, rb.k = -1;
this.clearStep(clear, lines, [], ev, pre);
this.fall(ev);
}
cascade(ev, swapCells) {
let first = true;
for (let guard = 0; guard < 60; guard++) {
const gs = this.groups();
if (!gs.length) break;
const clear = new Set(), created = [];
for (const g of gs) {
g.keys.forEach((x) => clear.add(x));
const straight = Math.max(...g.runs.map((r) => r.cells.length));
const both = g.runs.some((r) => r.dir === 'h') && g.runs.some((r) => r.dir === 'v');
let sp = null;
if (straight >= 5) sp = 'rainbow'; else if (both) sp = 'bomb'; else if (straight === 4) sp = g.runs[0].dir === 'h' ? 'v' : 'h';
if (!sp) continue;
let at = null;
if (first) for (const s of swapCells) if (g.keys.has(s[0] * SIZE + s[1])) at = s;
if (!at || this.grid[at[0]][at[1]].sp) {
const cells = [...g.keys].map((x) => [(x / SIZE) | 0, x % SIZE]).filter(([r, c]) => !this.grid[r][c].sp);
at = cells[Math.floor(cells.length / 2)] || null;
}
if (!at) continue;
created.push({ r: at[0], c: at[1], k: sp === 'rainbow' ? -1 : g.k, sp, gk: g.k });
}
this.clearStep(clear, [], created, ev);
this.fall(ev);
this.combo++; first = false;
}
if (!this.goalDone() && this.moves > 0 && !this.findMove()) this.shuffle(ev);
}
clearStep(clear, lines, created, ev, pre = []) {
const keep = new Set(created.map((x) => x.r * SIZE + x.c));
const queue = [...clear], done = new Set();
while (queue.length) {
const x = queue.shift(); if (done.has(x)) continue; done.add(x); clear.add(x);
const r = (x / SIZE) | 0, c = x % SIZE, p = this.grid[r][c];
if (!p || !p.sp || keep.has(x)) continue;
const add = (rr, cc) => { if (this.ok(rr, cc)) queue.push(rr * SIZE + cc); };
if (p.sp === 'h') { for (let cc = 0; cc < SIZE; cc++) add(r, cc); lines.push({ type: 'h', r, c }); }
else if (p.sp === 'v') { for (let rr = 0; rr < SIZE; rr++) add(rr, c); lines.push({ type: 'v', r, c }); }
else if (p.sp === 'bomb') { for (let rr = r - 1; rr <= r + 1; rr++) for (let cc = c - 1; cc <= c + 1; cc++) add(rr, cc); lines.push({ type: 'bomb', r, c, rad: 1 }); }
else if (p.sp === 'rainbow') {
const cnt = {}; for (const row of this.grid) for (const q of row) if (q && q.k >= 0) cnt[q.k] = (cnt[q.k] || 0) + 1;
const k = +Object.keys(cnt).sort((u, v) => cnt[v] - cnt[u])[0];
for (let rr = 0; rr < SIZE; rr++) for (let cc = 0; cc < SIZE; cc++) { const q = this.grid[rr][cc]; if (q && q.k === k) add(rr, cc); }
lines.push({ type: 'rainbow', r, c, k });
}
}
const cells = [], ice = [], mult = 1 + this.combo * 0.5;
let gained = 0;
for (const x of clear) {
const r = (x / SIZE) | 0, c = x % SIZE, p = this.grid[r][c];
if (this.ice[r][c] > 0) { this.ice[r][c]--; ice.push({ r, c, left: this.ice[r][c] }); }
if (!p) continue;
if (keep.has(x)) continue;
cells.push({ r, c, id: p.id, k: p.k, sp: p.sp });
if (p.k >= 0) this.collected[p.k] = (this.collected[p.k] || 0) + 1;
gained += PTS * (p.sp ? 2 : 1);
this.grid[r][c] = null;
}
const made = [];
for (const cr of created) {
const p = this.grid[cr.r][cr.c];
if (p) { cells.push({ r: cr.r, c: cr.c, id: p.id, k: p.k, sp: p.sp, merged: true }); if (p.k >= 0) this.collected[p.k] = (this.collected[p.k] || 0) + 1; }
const np = this.piece(cr.k, cr.sp); this.grid[cr.r][cr.c] = np; made.push({ id: np.id, r: cr.r, c: cr.c, k: np.k, sp: np.sp });
gained += cr.sp === 'rainbow' ? 200 : 100;
}
gained = Math.round(gained * mult); this.score += gained;
ev.push({ t: 'clear', cells, lines, made, ice, pre, gained, combo: this.combo });
}
fall(ev) {
const moves = [], spawns = [];
for (let c = 0; c < SIZE; c++) {
const slots = []; for (let r = 0; r < SIZE; r++) if (this.ok(r, c)) slots.push(r);
const pcs = slots.map((r) => this.grid[r][c]).filter(Boolean);
const from = slots.filter((r) => this.grid[r][c]);
const missing = slots.length - pcs.length;
slots.forEach((r) => { this.grid[r][c] = null; });
for (let i = 0; i < pcs.length; i++) {
const r = slots[missing + i]; this.grid[r][c] = pcs[i];
if (r !== from[i]) moves.push({ id: pcs[i].id, r, c, fromR: from[i] });
}
for (let i = 0; i < missing; i++) {
const r = slots[i], p = this.piece(this.rk()); this.grid[r][c] = p;
spawns.push({ id: p.id, k: p.k, sp: null, r, c, fromR: i - missing - 0.5 });
}
}
if (moves.length || spawns.length) ev.push({ t: 'fall', moves, spawns });
}
shuffle(ev) {
const cells = []; for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if (this.grid[r][c] && !this.grid[r][c].sp) cells.push([r, c]);
for (let tries = 0; tries < 80; tries++) {
const pcs = cells.map(([r, c]) => this.grid[r][c]);
for (let i = pcs.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [pcs[i], pcs[j]] = [pcs[j], pcs[i]]; }
cells.forEach(([r, c], i) => { this.grid[r][c] = pcs[i]; });
if (!this.groups().length && this.findMove()) break;
if (tries === 79) for (const [r, c] of cells) { let k; do { k = this.rk(); } while (this.makesRun(r, c, k)); this.grid[r][c].k = k; }
}
const pieces = []; for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) { const p = this.grid[r][c]; if (p) pieces.push({ id: p.id, r, c, k: p.k }); }
ev.push({ t: 'shuffle', pieces });
}
}
