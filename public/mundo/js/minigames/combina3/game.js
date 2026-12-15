import { Board, SIZE } from './engine.js';
import { makeLevel, goalText, KIND_NAMES } from './levels.js';
import { sprite, drawIce, KCOL } from './art.js';
import { msfx, fitCanvas, ease, clamp, speed, roundRect, isDark, confetti, drawConfetti } from '../common.js';
const HINT_MS = 5000;
const WORDS = ['', '', 'Uau!', 'Delícia!', 'Incrível!', 'Espetacular!'];
export function start(ui, n) {
const lv = makeLevel(n);
const b = new Board(lv, lv.seed);
const cv = document.createElement('canvas'); cv.className = 'mg-canvas'; cv.setAttribute('aria-label', 'Tabuleiro de frutinhas');
ui.stage.appendChild(cv);
let L = { cs: 40, ox: 0, oy: 0 };
const fit = fitCanvas(cv, (st) => {
const cs = Math.floor(Math.min((st.w - 12) / SIZE, (st.h - 12) / SIZE));
L = { cs, ox: Math.floor((st.w - cs * SIZE) / 2), oy: Math.floor((st.h - cs * SIZE) / 2) };
});
const spr = new Map(); // id -> { k, sp, x, y, s, a }
for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) { const p = b.grid[r][c]; if (p) spr.set(p.id, { k: p.k, sp: p.sp, x: c, y: r, s: 1, a: 1 }); }
const iceView = b.ice.map((row) => row.slice());
const disp = { score: 0, collected: {}, ice: lv.iceTotal, moves: b.moves };
let busy = false, done = false, sel = null, hint = null, idleT = performance.now(), conf = null;
const parts = [], texts = [], beams = [], tweens = [];
let banner = null;
function tween(o, to, ms, fn = ease.out) {
return new Promise((res) => {
const from = {}; for (const k in to) from[k] = o[k];
tweens.push({ o, from, to, t0: performance.now(), ms: Math.max(1, ms / speed()), fn, res });
});
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms / speed()));
const px = (c) => L.ox + c * L.cs, py = (r) => L.oy + r * L.cs;
const side = ui.side;
side.innerHTML = `<div class="c3-goal"><small>Objetivo</small><b>${goalText(lv)}</b><div class="c3-items"></div></div>
<div class="c3-moves"><small>Jogadas</small><b>0</b></div><div class="c3-score"><small>Pontos</small><b>0</b></div>`;
const iconURL = (k) => sprite(k, null, 64).toDataURL();
function paintSide() {
side.querySelector('.c3-moves b').textContent = disp.moves;
side.querySelector('.c3-score b').textContent = disp.score.toLocaleString('pt-BR');
const box = side.querySelector('.c3-items');
const g = lv.goal;
let html = '';
if (g.type === 'collect') html = Object.entries(g.items).map(([k, need]) => { const have = Math.min(need, disp.collected[k] || 0); return `<span class="c3-it ${have >= need ? 'ok' : ''}"><img src="${iconURL(+k)}" alt="${KIND_NAMES[k]}" width="30" height="30"><b>${have >= need ? '✔' : need - have}</b></span>`; }).join('');
else if (g.type === 'ice') html = `<span class="c3-it ${disp.ice <= 0 ? 'ok' : ''}"><i class="c3-ice"></i><b>${disp.ice <= 0 ? '✔' : disp.ice}</b></span>`;
else { const f = clamp(disp.score / g.score, 0, 1); html = `<span class="c3-bar"><i style="width:${f * 100}%"></i></span>`; }
box.innerHTML = html;
}
paintSide();
ui.hint(n === 1 ? 'Arraste uma frutinha para o lado (ou toque em duas vizinhas) para formar 3 iguais. 4 em linha vira listrada, 5 vira arco-íris!' : 'Dica: fique uns segundos parado e uma jogada boa vai piscar.');
async function play(events) {
for (const ev of events) {
if (ev.t === 'swap') {
const A = findAt(ev.a), B = findAt(ev.b);
msfx.swap();
await Promise.all([tween(A, { x: ev.b[1], y: ev.b[0] }, 170), tween(B, { x: ev.a[1], y: ev.a[0] }, 170)]);
if (!ev.ok) { msfx.no(); await Promise.all([tween(A, { x: ev.a[1], y: ev.a[0] }, 170), tween(B, { x: ev.b[1], y: ev.b[0] }, 170)]); }
} else if (ev.t === 'clear') {
for (const p of ev.pre) { const s = spr.get(p.id); if (s) s.sp = p.sp; }
if (ev.pre.length) await sleep(250);
for (const l of ev.lines) beams.push({ ...l, life: 1 });
if (ev.lines.length) msfx.blast();
msfx.pop(ev.combo);
if (ev.made.length) msfx.special();
if (ev.ice.length) msfx.ice();
const fades = [];
let cx = 0, cy = 0;
for (const cell of ev.cells) {
const s = spr.get(cell.id); if (!s) continue;
cx += cell.c; cy += cell.r;
if (cell.k >= 0) disp.collected[cell.k] = (disp.collected[cell.k] || 0) + 1;
burst(cell.c + 0.5, cell.r + 0.5, cell.k >= 0 ? KCOL[cell.k] : '#fff', 6);
fades.push(tween(s, { s: 0.2, a: 0 }, 220, ease.inOut).then(() => spr.delete(cell.id)));
}
for (const ic of ev.ice) { iceView[ic.r][ic.c] = ic.left; disp.ice--; burst(ic.c + 0.5, ic.r + 0.5, '#dff4ff', 8); }
if (ev.cells.length) texts.push({ x: cx / ev.cells.length + 0.5, y: cy / ev.cells.length + 0.5, txt: '+' + ev.gained, life: 1 });
if (ev.combo >= 2) banner = { txt: WORDS[Math.min(ev.combo, WORDS.length - 1)], life: 1 };
disp.score += ev.gained;
await Promise.all(fades);
for (const m of ev.made) { const s = { k: m.k, sp: m.sp, x: m.c, y: m.r, s: 0.1, a: 1 }; spr.set(m.id, s); tween(s, { s: 1 }, 320, ease.back); }
paintSide();
} else if (ev.t === 'fall') {
const ps = [];
for (const m of ev.moves) { const s = spr.get(m.id); if (s) ps.push(tween(s, { y: m.r }, 110 + 70 * (m.r - s.y), ease.bounce)); }
for (const sp of ev.spawns) { const s = { k: sp.k, sp: null, x: sp.c, y: sp.fromR, s: 1, a: 1 }; spr.set(sp.id, s); ps.push(tween(s, { y: sp.r }, 110 + 70 * (sp.r - sp.fromR), ease.bounce)); }
await Promise.all(ps); msfx.drop();
} else if (ev.t === 'shuffle') {
banner = { txt: 'Embaralhando!', life: 1.4 }; msfx.shuffle();
await sleep(500);
await Promise.all(ev.pieces.map((p) => { const s = spr.get(p.id); if (!s) return null; s.k = p.k; return tween(s, { x: p.c, y: p.r }, 480, ease.inOut); }));
}
}
}
function findAt([r, c]) { for (const s of spr.values()) if (Math.round(s.x) === c && Math.round(s.y) === r && s.a > 0.5) return s; return { x: c, y: r }; }
function burst(x, y, col, nn) { for (let i = 0; i < nn; i++) { const a = Math.random() * 7, v = 1.5 + Math.random() * 3; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 1, col, s: 0.06 + Math.random() * 0.08 }); } }
async function doSwap(a, c2) {
if (busy || done) return;
const ev = b.trySwap(a, c2);
sel = null; hint = null;
if (!ev) { msfx.no(); return; }
busy = true;
if (ev[0].ok) { disp.moves = b.moves; paintSide(); }
await play(ev);
resync();
busy = false; idleT = performance.now();
paintSide();
if (b.goalDone()) return finish(true);
if (b.moves <= 0) return finish(false);
}
function resync() {
const seen = new Set();
for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
const p = b.grid[r][c]; if (!p) continue; seen.add(p.id);
const s = spr.get(p.id); if (s) { s.x = c; s.y = r; s.k = p.k; s.sp = p.sp; s.s = 1; s.a = 1; } else spr.set(p.id, { k: p.k, sp: p.sp, x: c, y: r, s: 1, a: 1 });
}
for (const id of [...spr.keys()]) if (!seen.has(id)) spr.delete(id);
disp.score = b.score; disp.moves = b.moves; disp.ice = b.iceLeft(); disp.collected = { ...b.collected };
for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) iceView[r][c] = b.ice[r][c];
}
function finish(won) {
done = true;
if (won) {
conf = confetti(110, fit.w, fit.h); banner = { txt: 'Conseguiu!', life: 2 };
const stars = b.starsNow();
setTimeout(() => alive && ui.win({ stars, detail: `${b.score.toLocaleString('pt-BR')} pontos · sobraram ${b.moves} de ${lv.moves} jogadas` }), 1100 / speed());
} else {
setTimeout(() => alive && ui.lose('Acabaram as jogadas! Falta pouquinho: tente de novo.'), 600 / speed());
}
}
let down = null;
const cellAt = (e) => { const r = cv.getBoundingClientRect(); const x = e.clientX - r.left - L.ox, y = e.clientY - r.top - L.oy; return [Math.floor(y / L.cs), Math.floor(x / L.cs), x, y]; };
cv.addEventListener('pointerdown', (e) => {
e.preventDefault(); idleT = performance.now(); hint = null;
if (busy || done) return;
const [r, c, x, y] = cellAt(e);
if (!b.ok(r, c)) { sel = null; return; }
down = { r, c, x, y, id: e.pointerId, moved: false };
try { cv.setPointerCapture(e.pointerId); } catch {}
});
cv.addEventListener('pointermove', (e) => {
if (!down || down.moved || e.pointerId !== down.id) return;
const [, , x, y] = cellAt(e); const dx = x - down.x, dy = y - down.y;
if (Math.hypot(dx, dy) < L.cs * 0.35) return;
down.moved = true;
const t = Math.abs(dx) > Math.abs(dy) ? [down.r, down.c + Math.sign(dx)] : [down.r + Math.sign(dy), down.c];
doSwap([down.r, down.c], t);
});
cv.addEventListener('pointerup', (e) => {
if (!down || e.pointerId !== down.id) return;
const d = down; down = null;
if (d.moved || busy || done) return;
if (sel && b.adjacent(sel, [d.r, d.c])) { doSwap(sel, [d.r, d.c]); return; }
if (sel && sel[0] === d.r && sel[1] === d.c) { sel = null; return; }
sel = [d.r, d.c]; msfx.tap();
});
cv.addEventListener('pointercancel', () => { down = null; });
let alive = true, raf = 0, last = performance.now();
function frame(now) {
if (!alive) return;
const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
for (let i = tweens.length - 1; i >= 0; i--) {
const w = tweens[i], k = clamp((now - w.t0) / w.ms, 0, 1), e = w.fn(k);
for (const p in w.to) w.o[p] = w.from[p] + (w.to[p] - w.from[p]) * e;
if (k >= 1) { tweens.splice(i, 1); w.res(); }
}
if (!busy && !done && !hint && now - idleT > HINT_MS) hint = b.findMove();
const g = fit.g, { cs, ox, oy } = L, dark = isDark();
g.setTransform(fit.d, 0, 0, fit.d, 0, 0); g.clearRect(0, 0, fit.w, fit.h);
g.fillStyle = dark ? 'rgba(20,12,40,.55)' : 'rgba(255,255,255,.55)';
roundRect(g, ox - 6, oy - 6, cs * SIZE + 12, cs * SIZE + 12, cs * 0.35); g.fill();
for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
if (!lv.mask[r][c]) continue;
g.fillStyle = (r + c) % 2 ? (dark ? 'rgba(124,92,255,.22)' : 'rgba(255,214,190,.75)') : (dark ? 'rgba(124,92,255,.12)' : 'rgba(255,238,224,.85)');
roundRect(g, px(c) + 1.5, py(r) + 1.5, cs - 3, cs - 3, cs * 0.18); g.fill();
if (iceView[r][c] > 0) drawIce(g, px(c), py(r), cs, iceView[r][c], t);
}
if (hint) {
const pulse = 0.5 + Math.sin(t * 6) * 0.5;
g.strokeStyle = `rgba(255,215,64,${0.5 + pulse * 0.5})`; g.lineWidth = 3 + pulse * 2;
for (const [r, c] of [hint.a, hint.b]) { roundRect(g, px(c) + 3, py(r) + 3, cs - 6, cs - 6, cs * 0.2); g.stroke(); }
}
if (sel) { g.strokeStyle = '#fff'; g.lineWidth = 3; roundRect(g, px(sel[1]) + 2, py(sel[0]) + 2, cs - 4, cs - 4, cs * 0.2); g.stroke(); }
const pxs = Math.max(16, Math.round(cs * fit.d));
g.save(); g.beginPath(); g.rect(ox - 6, oy - 2, cs * SIZE + 12, cs * SIZE + 8); g.clip();
for (const s of spr.values()) {
let sc = s.s;
const isSel = sel && Math.round(s.x) === sel[1] && Math.round(s.y) === sel[0] && !busy;
if (isSel) sc *= 1.08 + Math.sin(t * 8) * 0.04;
let wx = 0, wy = 0; // a dica balanca as duas pecas uma na direcao da outra
if (hint && !busy) for (const [hh, oo] of [[hint.a, hint.b], [hint.b, hint.a]]) if (Math.round(s.x) === hh[1] && Math.round(s.y) === hh[0]) { const k = Math.max(0, Math.sin(t * 6)) * cs * 0.08; wx = (oo[1] - hh[1]) * k; wy = (oo[0] - hh[0]) * k; }
const size = cs * 0.92 * sc, img = sprite(s.k, s.sp, pxs);
g.globalAlpha = s.a;
g.drawImage(img, ox + (s.x + 0.5) * cs - size / 2 + wx, oy + (s.y + 0.5) * cs - size / 2 + wy, size, size);
}
g.globalAlpha = 1; g.restore();
for (let i = beams.length - 1; i >= 0; i--) {
const bm = beams[i]; bm.life -= dt * 2.2 * speed(); if (bm.life <= 0) { beams.splice(i, 1); continue; }
g.globalAlpha = bm.life; g.fillStyle = '#fff'; g.shadowColor = '#fff6a0'; g.shadowBlur = 16;
if (bm.type === 'h') g.fillRect(ox, py(bm.r) + cs * (0.5 - 0.18 * bm.life), cs * SIZE, cs * 0.36 * bm.life);
else if (bm.type === 'v') g.fillRect(px(bm.c) + cs * (0.5 - 0.18 * bm.life), oy, cs * 0.36 * bm.life, cs * SIZE);
else if (bm.type === 'bomb') { g.strokeStyle = '#ffd23f'; g.lineWidth = cs * 0.2 * bm.life; g.beginPath(); g.arc(px(bm.c) + cs / 2, py(bm.r) + cs / 2, cs * (bm.rad + 0.5) * (1.3 - bm.life * 0.6), 0, 7); g.stroke(); }
else { g.strokeStyle = '#fff'; g.lineWidth = 2; for (let k = 0; k < 10; k++) { const a = k * 0.63 + t * 3; g.beginPath(); g.moveTo(px(bm.c) + cs / 2, py(bm.r) + cs / 2); g.lineTo(px(bm.c) + cs / 2 + Math.cos(a) * cs * 4 * (1.2 - bm.life), py(bm.r) + cs / 2 + Math.sin(a) * cs * 4 * (1.2 - bm.life)); g.stroke(); } }
g.shadowBlur = 0; g.globalAlpha = 1;
}
for (let i = parts.length - 1; i >= 0; i--) {
const p = parts[i]; p.life -= dt * 1.8; if (p.life <= 0) { parts.splice(i, 1); continue; }
p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 9 * dt;
g.globalAlpha = p.life; g.fillStyle = p.col; g.beginPath(); g.arc(ox + p.x * cs, oy + p.y * cs, p.s * cs, 0, 7); g.fill();
}
g.globalAlpha = 1;
g.textAlign = 'center'; g.textBaseline = 'middle';
for (let i = texts.length - 1; i >= 0; i--) {
const x = texts[i]; x.life -= dt * 1.1; if (x.life <= 0) { texts.splice(i, 1); continue; }
g.globalAlpha = Math.min(1, x.life * 2); g.font = `800 ${Math.round(cs * 0.45)}px 'Baloo 2', sans-serif`;
g.lineWidth = 4; g.strokeStyle = 'rgba(60,20,80,.7)'; const yy = oy + (x.y - (1 - x.life) * 0.8) * cs;
g.strokeText(x.txt, ox + x.x * cs, yy); g.fillStyle = '#fff'; g.fillText(x.txt, ox + x.x * cs, yy);
}
if (banner) {
banner.life -= dt * 0.9; if (banner.life <= 0) banner = null;
else {
const k = ease.back(clamp((1 - banner.life) * 4, 0, 1));
g.globalAlpha = Math.min(1, banner.life * 2); g.save(); g.translate(fit.w / 2, fit.h / 2); g.scale(k, k);
g.font = `800 ${Math.round(Math.min(fit.w, fit.h) * 0.11)}px 'Baloo 2', sans-serif`; g.lineWidth = 8; g.strokeStyle = '#7c3cff';
g.strokeText(banner.txt, 0, 0); g.fillStyle = '#ffe14d'; g.fillText(banner.txt, 0, 0); g.restore();
}
}
g.globalAlpha = 1;
if (conf) drawConfetti(g, conf, dt, fit.h);
raf = requestAnimationFrame(frame);
}
raf = requestAnimationFrame(frame);
return {
destroy() { alive = false; cancelAnimationFrame(raf); fit.stop(); },
test: {
get state() { return { moves: b.moves, score: b.score, busy, done, goal: b.goalProgress() }; },
bestMove() { const m = b.findMove(); return m && { a: m.a, b: m.b }; },
center(r, c) { const rc = cv.getBoundingClientRect(); return { x: rc.left + px(c) + L.cs / 2, y: rc.top + py(r) + L.cs / 2 }; },
},
};
}
