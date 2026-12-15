import { makeLevel, clone, move, removeKind, settle, won, hasMove, solve, itemsLeft, starsFor } from './levels.js';
import { itemSprite } from './art.js';
import { helperBar } from '../helpers.js';
import { store } from '../../store.js';
import { msfx, fitCanvas, ease, clamp, speed, roundRect, shuffle, rng, isDark, confetti, drawConfetti } from '../common.js';
const COMBO_WINDOW = 8; // segundos entre combinacoes para manter o multiplicador
const fmt = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export function start(ui, n) {
const lv = makeLevel(n);
const st = clone(lv.st);
const cv = document.createElement('canvas'); cv.className = 'mg-canvas'; cv.setAttribute('aria-label', 'Armário com prateleiras');
ui.stage.appendChild(cv);
let L = null;
const S = st.shelves.length;
const fit = fitCanvas(cv, (f) => {
const pad = 10, gap = 8;
const size = (c) => { const rows = Math.ceil(S / c); return Math.max(16, Math.min((f.w - pad * 2 - gap * (c - 1) - 16) / (c * 3), (f.h - pad * 2 - 16 - (rows - 1) * gap) / (rows * 1.42), 92)); };
const cols = size(2) > size(3) * 1.15 ? 2 : 3, rows = Math.ceil(S / cols), slot = size(cols);
const sw = slot * 3, sh = slot * 1.42, W = sw * cols + gap * (cols - 1) + 16, H = rows * sh + (rows - 1) * gap + 16;
const ox = (f.w - W) / 2 + 8, oy = (f.h - H) / 2 + 8;
const pos = [];
for (let i = 0; i < S; i++) {
const r = (i / cols) | 0, inRow = Math.min(cols, S - r * cols), c = i % cols;
pos.push({ x: ox + (sw + gap) * (c + (cols - inRow) / 2), y: oy + r * (sh + gap) });
}
L = { slot, sw, sh, pos, box: { x: ox - 8, y: oy - 8, w: W, h: H } };
});
let hudT = 0, left = lv.time, frozen = 0, done = false, busy = false, combo = 0, bestCombo = 0, lastMatch = -99, clock = 0, score = 0, matches = 0;
let view = null, sel = null, drag = null, hintMv = null, hintT = 0, banner = null, conf = null;
const fly = [], pops = [], reveal = new Map(), unlockFx = new Map(), parts = [], shake = new Map();
const slotXY = (i, a) => { const p = L.pos[i]; return { x: p.x + L.slot * (a + 0.5), y: p.y + L.sh - L.slot * 0.62 }; };
ui.side.innerHTML = `<div class="pr-hud"><span class="pr-lv">Lv.${n}</span><span class="pr-time"><i>⏱</i><b>0:00</b></span>
<span class="pr-stars"><i>★</i><i>★</i><i>★</i></span></div><div class="pr-sub"><span class="pr-left"></span><span class="pr-combo"></span></div>`;
const hud = { time: ui.side.querySelector('.pr-time'), tb: ui.side.querySelector('.pr-time b'), stars: [...ui.side.querySelectorAll('.pr-stars i')], left: ui.side.querySelector('.pr-left'), combo: ui.side.querySelector('.pr-combo') };
function paintHud() {
hud.tb.textContent = fmt(left); hud.time.classList.toggle('cold', frozen > 0); hud.time.classList.toggle('low', left < 15 && !frozen);
const s = starsFor(left, lv.time); hud.stars.forEach((e, k) => e.classList.toggle('on', k < s));
hud.left.textContent = `${itemsLeft(st)} itens`;
hud.combo.textContent = combo >= 2 && clock - lastMatch < COMBO_WINDOW ? `Combinação x${combo}` : '';
}
ui.hint(n === 1 ? 'Arraste um item (ou toque nele e depois numa prateleira). Junte 3 iguais na mesma prateleira!' : lv.st.shelves.some((s) => s.lock) ? 'Prateleiras com corrente abrem depois de algumas combinações.' : 'Itens escuros estão atrás: aparecem quando a frente esvazia.');
const helpers = helperBar(ui, 'prateleiras', [
{ id: 'martelo', icon: '🔨', label: 'Martelo', uses: 1, cost: 40, run: hammer },
{ id: 'varinha', icon: '🪄', label: 'Dica', uses: 2, cost: 20, run: wand },
{ id: 'relogio', icon: '❄️', label: 'Congelar', uses: 1, cost: 30, run: () => { if (done) return false; frozen = 10; msfx.ice(); banner = { txt: 'Tempo congelado!', life: 1.3 }; return true; } },
{ id: 'embaralhar', icon: '🔀', label: 'Embaralhar', uses: 1, cost: 30, run: shuffleFront },
]);
function hammer() {
if (done || busy) return false;
const cnt = {};
st.shelves.forEach((s) => s.f.forEach((k) => { if (k >= 0) cnt[k] = (cnt[k] || 0) + (s.lock ? 0.5 : 1); }));
const k = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
if (Number.isNaN(k)) return false;
const ev = removeKind(st, k);
for (const [i, a, d] of ev.removed) if (d < 0) { const p = slotXY(i, a); pops.push({ k, x: p.x, y: p.y, t: 0 }); burst(p.x, p.y, 10); }
msfx.blast(); afterEvents(ev, true); return true;
}
function wand() {
if (done) return false;
const sol = solve(st, { tries: 6, seed: (clock * 1000) | 0 });
let m = sol && sol[0];
if (!m) for (let i = 0; i < S && !m; i++) for (let a = 0; a < 3 && !m; a++) for (let j = 0; j < S && !m; j++) if (st.shelves[i].f[a] >= 0 && !st.shelves[i].lock && i !== j && !st.shelves[j].lock && st.shelves[j].f.includes(-1)) m = [i, a, j];
if (!m) return false;
hintMv = m; hintT = 4; msfx.special(); return true;
}
function shuffleFront() {
if (done || busy) return false;
const r = rng((clock * 997) | 0), slots = [], items = [];
st.shelves.forEach((s, i) => { if (!s.lock) s.f.forEach((k, a) => { slots.push([i, a]); if (k >= 0) items.push(k); }); });
while (items.length < slots.length) items.push(-1);
shuffle(items, r);
slots.forEach(([i, a], x) => { st.shelves[i].f[a] = items[x]; });
const ev = { matches: [], reveals: [], unlocks: [] }; settle(st, ev);
msfx.shuffle(); banner = { txt: 'Embaralhou!', life: 1 };
afterEvents(ev); return true;
}
function doMove(i, a, j, want = -1) {
if (done || busy) return;
const before = clone(st);
const ev = move(st, i, a, j, want);
sel = null; hintMv = null;
if (!ev) { msfx.no(); shake.set(j, 1); return; }
const p0 = drag && drag.moved ? { x: drag.x, y: drag.y } : slotXY(i, a), p1 = slotXY(ev.to[0], ev.to[1]);
before.shelves[i].f[a] = -1;
view = before; busy = true; msfx.tap();
fly.push({ k: ev.k, x0: p0.x, y0: p0.y, x1: p1.x, y1: p1.y, t: 0, done: () => {
view.shelves[ev.to[0]].f[ev.to[1]] = ev.k;
if (ev.matches.length) {
setTimeout(() => {
for (const m of ev.matches) for (let s2 = 0; s2 < 3; s2++) { const p = slotXY(m.shelf, s2); pops.push({ k: m.k, x: p.x, y: p.y, t: 0 }); burst(p.x, p.y, 7); }
afterEvents(ev);
}, 90 / speed());
} else afterEvents(ev);
} });
}
function afterEvents(ev, isHammer) {
view = null; busy = false;
const nm = ev.matches.length + (isHammer ? 1 : 0);
if (nm) {
combo = clock - lastMatch < COMBO_WINDOW ? combo + nm : nm; lastMatch = clock; bestCombo = Math.max(bestCombo, combo);
matches += nm; score += 100 * combo * nm; msfx.pop(combo);
if (combo >= 2) banner = { txt: `Combinação x${combo}`, life: 1.1 };
}
for (const i of ev.reveals) reveal.set(i, 1);
for (const i of ev.unlocks) { unlockFx.set(i, 1); msfx.special(); }
paintHud();
if (won(st)) return finish(true);
if (!hasMove(st)) {
const can = ['martelo', 'embaralhar'].some((h) => helpers.uses(h) > 0) || store.totals().coins >= 30;
if (can) ui.hint('Sem espaço! Use o martelo 🔨 ou embaralhar 🔀.'); else finish(false, 'Ficou sem espaço nas prateleiras!');
}
}
function finish(win, msg) {
if (done) return; done = true; helpers.lock(true);
if (win) {
conf = confetti(110, fit.w, fit.h); banner = { txt: 'Prateleiras arrumadas!', life: 2 };
const stars = starsFor(left, lv.time);
setTimeout(() => alive && ui.win({ stars, detail: `Sobrou ${fmt(left)} · ${matches} combinações · melhor sequência x${bestCombo}` }), 1100 / speed());
} else setTimeout(() => alive && ui.lose(msg || 'O tempo acabou! Tente de novo.'), 500 / speed());
}
function burst(x, y, nn) { const cols = ['#ffd23f', '#ff7eb6', '#fff', '#7c5cff']; for (let q = 0; q < nn; q++) { const a = Math.random() * 7, v = 60 + Math.random() * 140; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 1, c: cols[q % 4] }); } }
const at = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
function shelfAt(x, y) { for (let i = 0; i < S; i++) { const p = L.pos[i]; if (x >= p.x - 4 && x <= p.x + L.sw + 4 && y >= p.y - 4 && y <= p.y + L.sh + 4) return i; } return -1; }
const slotAt = (i, x) => clamp(Math.floor((x - L.pos[i].x) / L.slot), 0, 2);
cv.addEventListener('pointerdown', (e) => {
e.preventDefault(); if (done || busy) return;
const { x, y } = at(e), i = shelfAt(x, y); if (i < 0) { sel = null; return; }
const s = st.shelves[i], a = slotAt(i, x);
if (sel && (sel.i !== i) && (s.f[a] < 0 || s.f.includes(-1))) { doMove(sel.i, sel.a, i, s.f[a] < 0 ? a : -1); return; }
if (s.lock) { msfx.no(); shake.set(i, 1); return; }
if (s.f[a] >= 0) { drag = { i, a, x, y, sx: x, sy: y, moved: false, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch {} }
else sel = null;
});
cv.addEventListener('pointermove', (e) => {
if (!drag || e.pointerId !== drag.id) return;
const { x, y } = at(e); drag.x = x; drag.y = y;
if (!drag.moved && Math.hypot(x - drag.sx, y - drag.sy) > 8) { drag.moved = true; sel = null; msfx.lift(); }
});
const up = (e) => {
if (!drag || e.pointerId !== drag.id) return;
const d = drag;
if (d.moved) { const j = shelfAt(d.x, d.y); if (j >= 0 && j !== d.i) doMove(d.i, d.a, j, st.shelves[j].f[slotAt(j, d.x)] < 0 ? slotAt(j, d.x) : -1); else msfx.drop(); }
else if (sel && sel.i === d.i && sel.a === d.a) sel = null;
else { sel = { i: d.i, a: d.a }; msfx.lift(); }
drag = null;
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { drag = null; });
let alive = true, raf = 0, last = performance.now(), hidden = false;
const vis = () => { hidden = document.hidden; }; document.addEventListener('visibilitychange', vis);
function frame(now) {
if (!alive) return;
const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
if (!done && !hidden && L) {
clock += dt;
if (frozen > 0) frozen = Math.max(0, frozen - dt); else { left -= dt; if (left <= 0) { left = 0; finish(false); } }
hudT += dt; if (hudT > 0.2) { hudT = 0; paintHud(); }
}
if (hintT > 0) { hintT -= dt; if (hintT <= 0) hintMv = null; }
const g = fit.g; g.setTransform(fit.d, 0, 0, fit.d, 0, 0); g.clearRect(0, 0, fit.w, fit.h);
if (!L) { raf = requestAnimationFrame(frame); return; }
const { slot, sw, sh, pos, box } = L, dark = isDark(), V = view || st;
const wood = g.createLinearGradient(0, box.y, 0, box.y + box.h);
wood.addColorStop(0, dark ? '#6b3c1f' : '#c98447'); wood.addColorStop(1, dark ? '#4a2812' : '#9b5a2a');
g.fillStyle = wood; roundRect(g, box.x, box.y, box.w, box.h, 16); g.fill();
g.strokeStyle = frozen > 0 ? '#9fe3ff' : (dark ? '#2e170a' : '#6e3a17'); g.lineWidth = frozen > 0 ? 5 : 3; g.stroke();
for (let i = 0; i < S; i++) {
const p = pos[i], s = V.shelves[i];
const sx = shake.has(i) ? Math.sin(shake.get(i) * 40) * 5 * shake.get(i) : 0;
if (shake.has(i)) { const v = shake.get(i) - dt * 3; if (v <= 0) shake.delete(i); else shake.set(i, v); }
g.save(); g.translate(sx, 0);
const back = g.createLinearGradient(0, p.y, 0, p.y + sh);
back.addColorStop(0, dark ? '#2d170b' : '#7a4320'); back.addColorStop(1, dark ? '#40220f' : '#9a5a2c');
g.fillStyle = back; roundRect(g, p.x, p.y, sw, sh, 10); g.fill();
g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; for (let q = 1; q < 6; q++) { g.beginPath(); g.moveTo(p.x + (sw * q) / 6, p.y + 4); g.lineTo(p.x + (sw * q) / 6, p.y + sh - 8); g.stroke(); }
if (hintMv && hintMv[2] === i) { g.strokeStyle = `rgba(255,230,90,${0.6 + Math.sin(t * 8) * 0.4})`; g.lineWidth = 4; roundRect(g, p.x + 2, p.y + 2, sw - 4, sh - 4, 10); g.stroke(); }
const bk = s.L[0];
if (bk) bk.forEach((k, a) => { if (k < 0) return; const q = slotXY(i, a), sz = slot * 0.84; g.drawImage(itemSprite(k, Math.round(sz * fit.d), true), q.x - sz / 2, q.y - sz / 2 - slot * 0.16, sz, sz); });
const rv = reveal.get(i) || 0;
s.f.forEach((k, a) => {
if (k < 0) return;
if (drag && drag.moved && drag.i === i && drag.a === a) return;
const q = slotXY(i, a); let sz = slot * 0.98, lift = 0;
if (sel && sel.i === i && sel.a === a) { lift = slot * 0.14; sz *= 1.06 + Math.sin(t * 9) * 0.03; }
if (hintMv && hintMv[0] === i && hintMv[1] === a) lift = Math.abs(Math.sin(t * 7)) * slot * 0.12;
g.drawImage(itemSprite(k, Math.round(sz * fit.d)), q.x - sz / 2, q.y - sz / 2 - lift, sz, sz);
if (rv > 0) { g.globalAlpha = rv; g.drawImage(itemSprite(k, Math.round(sz * fit.d), true), q.x - sz / 2, q.y - sz / 2, sz, sz); g.globalAlpha = 1; }
});
if (rv > 0) { const v = rv - dt * 2.5 * speed(); if (v <= 0) reveal.delete(i); else reveal.set(i, v); }
g.fillStyle = dark ? '#8a5530' : '#e0a468'; roundRect(g, p.x - 3, p.y + sh - slot * 0.16, sw + 6, slot * 0.16, 4); g.fill();
g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(p.x, p.y + sh - slot * 0.16, sw, 2);
const uf = unlockFx.get(i) || 0;
if (s.lock || uf > 0) {
g.globalAlpha = s.lock ? 1 : uf;
g.fillStyle = 'rgba(30,20,40,.35)'; roundRect(g, p.x, p.y, sw, sh, 10); g.fill();
g.strokeStyle = '#c7ccd6'; g.lineWidth = Math.max(3, slot * 0.07);
for (const dir of [1, -1]) for (let q = 0; q <= 8; q++) { const x = p.x + (sw * q) / 8, y = dir > 0 ? p.y + (sh * q) / 8 : p.y + sh - (sh * q) / 8; g.beginPath(); g.ellipse(x, y, slot * 0.1, slot * 0.06, dir * 0.6, 0, 7); g.stroke(); }
const cx = p.x + sw / 2, cy = p.y + sh / 2 + (s.lock ? 0 : (1 - uf) * 30);
g.fillStyle = '#ffb933'; roundRect(g, cx - slot * 0.32, cy - slot * 0.12, slot * 0.64, slot * 0.5, 8); g.fill();
g.strokeStyle = '#ffb933'; g.lineWidth = slot * 0.08; g.beginPath(); g.arc(cx, cy - slot * 0.12, slot * 0.2, Math.PI, 0); g.stroke();
g.fillStyle = '#5a3200'; g.font = `800 ${Math.round(slot * 0.34)}px 'Baloo 2', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
g.fillText(s.lock ? String(s.lock) : '✓', cx, cy + slot * 0.13);
g.globalAlpha = 1;
if (!s.lock) { const v = uf - dt * 1.5; if (v <= 0) unlockFx.delete(i); else unlockFx.set(i, v); }
}
g.restore();
}
for (let q = fly.length - 1; q >= 0; q--) {
const f = fly[q]; f.t += (dt * speed()) / 0.16; const k = ease.out(clamp(f.t, 0, 1));
const x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * slot * 0.4, sz = slot;
g.drawImage(itemSprite(f.k, Math.round(sz * fit.d)), x - sz / 2, y - sz / 2, sz, sz);
if (f.t >= 1) { fly.splice(q, 1); f.done(); }
}
if (drag && drag.moved) { const k = st.shelves[drag.i].f[drag.a]; if (k >= 0) { const sz = slot * 1.15; g.drawImage(itemSprite(k, Math.round(sz * fit.d)), drag.x - sz / 2, drag.y - sz / 2, sz, sz); } }
for (let q = pops.length - 1; q >= 0; q--) {
const p = pops[q]; p.t += (dt * speed()) / 0.38; if (p.t >= 1) { pops.splice(q, 1); continue; }
const sz = slot * (1 + ease.out(p.t) * 0.5); g.globalAlpha = 1 - p.t;
g.drawImage(itemSprite(p.k, Math.round(slot * fit.d)), p.x - sz / 2, p.y - sz / 2 - p.t * slot * 0.5, sz, sz); g.globalAlpha = 1;
}
for (let q = parts.length - 1; q >= 0; q--) {
const p = parts[q]; p.life -= dt * 1.6; if (p.life <= 0) { parts.splice(q, 1); continue; }
p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt;
g.globalAlpha = p.life; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 3.5, 0, 7); g.fill();
}
g.globalAlpha = 1;
if (banner) {
banner.life -= dt * 0.9;
if (banner.life <= 0) banner = null;
else {
const k = ease.back(clamp((1 - banner.life) * 4, 0, 1)); g.save(); g.globalAlpha = Math.min(1, banner.life * 2);
g.translate(fit.w / 2, box.y + box.h * 0.5); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle';
g.font = `800 ${Math.round(Math.min(fit.w * 0.09, 46))}px 'Baloo 2', sans-serif`; g.lineWidth = 8; g.strokeStyle = '#7a3a10';
g.strokeText(banner.txt, 0, 0); g.fillStyle = '#ffe14d'; g.fillText(banner.txt, 0, 0); g.restore();
}
}
if (conf) drawConfetti(g, conf, dt, fit.h);
raf = requestAnimationFrame(frame);
}
paintHud();
raf = requestAnimationFrame(frame);
return {
destroy() { alive = false; cancelAnimationFrame(raf); fit.stop(); document.removeEventListener('visibilitychange', vis); },
test: {
get state() { return { busy: busy || fly.length > 0, done, left, won: won(st), items: itemsLeft(st), matches, score }; },
nextMove() { const s2 = solve(st, { tries: 12, seed: 7 }); return s2 && s2[0]; },
center(i, a) { const r = cv.getBoundingClientRect(), p = slotXY(i, a); return { x: r.left + p.x, y: r.top + p.y }; },
},
};
}
