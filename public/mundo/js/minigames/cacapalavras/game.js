import { makeLevel, starsFor } from './levels.js';
import { helperBar } from '../helpers.js';
import { msfx, fitCanvas, clamp, speed, roundRect, isDark, confetti, drawConfetti } from '../common.js';
const HUES = ['#ff8fa3', '#ffc46b', '#ffe066', '#9be38a', '#7ee0d6', '#8ec5ff', '#b9a4ff', '#ffa6dc', '#d8b48f'];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function start(ui, n) {
const lv = makeLevel(n), S = lv.size;
const cv = document.createElement('canvas'); cv.className = 'mg-canvas'; cv.setAttribute('aria-label', 'Quadro de letras');
ui.stage.appendChild(cv);
const found = new Map(); // indice da palavra -> cor
let sel = null, done = false, t0 = 0, elapsed = 0, hintsUsed = 0, hintCell = -1, hintT = 0, conf = null, flash = null, L = null;
const fit = fitCanvas(cv, (f) => {
const cs = Math.floor(Math.min((f.w - 12) / S, (f.h - 12) / S));
L = { cs, ox: Math.floor((f.w - cs * S) / 2), oy: Math.floor((f.h - cs * S) / 2) };
});
ui.side.innerHTML = `<div class="cp-side"><div class="pr-hud"><span class="pr-lv">Nível ${n}</span><span class="cp-theme">${esc(lv.theme)}</span><span class="cp-time">⏱ <b>0:00</b></span></div>
<ul class="cp-list">${lv.words.map((w, i) => `<li data-i="${i}">${esc(w.word)}</li>`).join('')}</ul></div>`;
const timeEl = ui.side.querySelector('.cp-time b');
const paintList = () => ui.side.querySelectorAll('.cp-list li').forEach((li) => { const c = found.get(+li.dataset.i); li.classList.toggle('ok', !!c); li.style.setProperty('--hl', c || 'transparent'); });
ui.hint(n === 1 ? 'Arraste o dedo da primeira até a última letra da palavra. Elas estão em linha ou em coluna.'
: lv.back ? 'Palavras em todas as direções, até de trás para frente!' : `${lv.words.length} palavras escondidas sobre ${lv.theme.toLowerCase()}`);
const helpers = helperBar(ui, 'cacapalavras', [
{ id: 'dica', icon: '💡', label: 'Dica', uses: lv.hints, cost: 20, run: () => {
if (done) return false;
const i = lv.words.findIndex((w, k) => !found.has(k)); if (i < 0) return false;
hintCell = lv.words[i].cells[0]; hintT = 4; hintsUsed++; msfx.special(); return true;
} },
]);
const cellAt = (px, py) => { const x = Math.floor((px - L.ox) / L.cs), y = Math.floor((py - L.oy) / L.cs); return x < 0 || y < 0 || x >= S || y >= S ? -1 : y * S + x; };
function line(a, b) {
const ax = a % S, ay = Math.floor(a / S), dx = b % S - ax, dy = Math.floor(b / S) - ay;
if (!dx && !dy) return [a];
const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
const sx = Math.round(Math.cos(ang)), sy = Math.round(Math.sin(ang));
const steps = sx && sy ? Math.round((Math.abs(dx) + Math.abs(dy)) / 2) : Math.abs(sx ? dx : dy);
const out = [];
for (let i = 0; i <= steps; i++) { const x = ax + sx * i, y = ay + sy * i; if (x < 0 || y < 0 || x >= S || y >= S) break; out.push(y * S + x); }
return out;
}
function release() {
if (!sel) return;
const cells = sel.cells; sel = null;
if (cells.length < 2) return;
const a = cells[0], b = cells[cells.length - 1];
const i = lv.words.findIndex((w, k) => !found.has(k) && w.cells.length === cells.length && ((w.cells[0] === a && w.cells[w.cells.length - 1] === b) || (w.cells[0] === b && w.cells[w.cells.length - 1] === a)));
if (i >= 0) {
found.set(i, HUES[found.size % HUES.length]); msfx.pop(found.size); paintList();
if (hintCell === lv.words[i].cells[0]) hintT = 0;
if (found.size === lv.words.length) win();
} else { flash = { cells, t: 0.5 }; msfx.no(); }
}
function win() {
done = true; helpers.lock(true); conf = confetti(110, fit.w, fit.h);
const sec = Math.round(elapsed), stars = starsFor(sec, hintsUsed, lv);
setTimeout(() => alive && ui.win({ stars, detail: `${lv.words.length} palavras em ${fmt(sec)} · meta ⭐⭐⭐ ${fmt(lv.par)} sem dica${hintsUsed ? ` · ${hintsUsed} dica(s)` : ''}` }), 900 / speed());
}
const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
cv.addEventListener('pointerdown', (e) => {
e.preventDefault(); if (done) return;
const r = cv.getBoundingClientRect(), c = cellAt(e.clientX - r.left, e.clientY - r.top); if (c < 0) return;
try { cv.setPointerCapture(e.pointerId); } catch {}
if (!t0) t0 = performance.now();
sel = { id: e.pointerId, a: c, cells: [c] }; msfx.tap();
});
cv.addEventListener('pointermove', (e) => {
if (!sel || e.pointerId !== sel.id) return;
const r = cv.getBoundingClientRect(), c = cellAt(clamp(e.clientX - r.left, L.ox, L.ox + L.cs * S - 1), clamp(e.clientY - r.top, L.oy, L.oy + L.cs * S - 1));
if (c >= 0) { const nc = line(sel.a, c); if (nc.length !== sel.cells.length) msfx.tap(); sel.cells = nc; }
});
for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, (e) => { if (sel && e.pointerId === sel.id) release(); });
function capsule(g, cells, col, w) {
const p = (i) => [L.ox + (i % S + 0.5) * L.cs, L.oy + (Math.floor(i / S) + 0.5) * L.cs];
const [x0, y0] = p(cells[0]), [x1, y1] = p(cells[cells.length - 1]);
g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = L.cs * w;
g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 + 0.01, y1); g.stroke();
}
let last = performance.now(), raf = 0, alive = true;
function frame(now) {
if (!alive) return;
const dt = Math.min(0.05, (now - last) / 1000); last = now;
const g = fit.g, dark = isDark();
if (t0 && !done) { elapsed = (now - t0) / 1000; timeEl.textContent = fmt(Math.floor(elapsed)); }
g.setTransform(fit.d, 0, 0, fit.d, 0, 0); g.clearRect(0, 0, fit.w, fit.h);
const { cs, ox, oy } = L;
g.fillStyle = dark ? '#2a2640' : '#fffdf6'; roundRect(g, ox - 6, oy - 6, cs * S + 12, cs * S + 12, 14); g.fill();
g.strokeStyle = dark ? 'rgba(255,255,255,.15)' : 'rgba(59,42,74,.18)'; g.lineWidth = 2; g.stroke();
g.globalAlpha = dark ? 0.55 : 0.75;
for (const [i, col] of found) capsule(g, lv.words[i].cells, col, 0.78);
g.globalAlpha = 1;
if (flash) { flash.t -= dt; g.globalAlpha = clamp(flash.t * 2, 0, 1) * 0.6; capsule(g, flash.cells, '#ff4d6d', 0.78); g.globalAlpha = 1; if (flash.t <= 0) flash = null; }
if (sel) { g.globalAlpha = 0.55; capsule(g, sel.cells, '#7c5cff', 0.82); g.globalAlpha = 1; }
if (hintT > 0 && hintCell >= 0) {
hintT -= dt; const x = ox + (hintCell % S + 0.5) * cs, y = oy + (Math.floor(hintCell / S) + 0.5) * cs;
g.strokeStyle = '#ff9a2e'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, cs * (0.42 + Math.sin(now / 150) * 0.06), 0, 7); g.stroke();
}
g.font = `800 ${Math.round(cs * 0.6)}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
for (let i = 0; i < S * S; i++) {
g.fillStyle = dark ? '#f1ecff' : '#3b2a4a';
g.fillText(lv.grid[i], ox + (i % S + 0.5) * cs, oy + (Math.floor(i / S) + 0.55) * cs);
}
if (conf) drawConfetti(g, conf, dt, fit.h);
raf = requestAnimationFrame(frame);
}
raf = requestAnimationFrame(frame);
return {
destroy() { alive = false; cancelAnimationFrame(raf); fit.stop(); },
test: {
get state() { return { done, found: found.size, total: lv.words.length }; },
words() { return lv.words.map((w) => ({ key: w.key, cells: w.cells })); },
center(i) { const r = cv.getBoundingClientRect(); return { x: r.left + L.ox + (i % S + 0.5) * L.cs, y: r.top + L.oy + (Math.floor(i / S) + 0.5) * L.cs }; },
},
};
}
