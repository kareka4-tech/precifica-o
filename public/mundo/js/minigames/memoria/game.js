import { deal, starsFor } from './levels.js';
import { SHAPES, SHAPE_NAMES, PALETTE, natural, drawBack } from './art.js';
import { msfx, fitCanvas, ease, clamp, lerp, speed, roundRect, shade, isDark, confetti, drawConfetti } from '../common.js';
const FLIP = 0.28; // segundos para virar
export function start(ui, n) {
const lv = deal(n, SHAPE_NAMES, PALETTE);
const cv = document.createElement('canvas'); cv.className = 'mg-canvas'; cv.setAttribute('aria-label', 'Cartas da memória');
ui.stage.appendChild(cv);
const N = lv.cards.length;
const cards = lv.cards.map((c, i) => ({ ...c, pos: i, open: false, done: false, f: 0, pop: 0, shake: 0, from: null, mt: 1 }));
let open = [], turns = 0, combo = 0, maxCombo = 0, timeLeft = lv.time, lock = 0, done = false, started = false, conf = null, banner = null, swapsIn = lv.swapEvery;
let L = null;
const fit = fitCanvas(cv, (f) => layout(f));
function layout(f = fit) {
if (!f || !f.w) return;
let best = null;
for (const [c, r] of [[lv.cols, lv.rows], [lv.rows, lv.cols]]) {
const cw = Math.min((f.w - 16) / (c * 1.08), ((f.h - 16) / (r * 1.08)) / 1.18);
if (!best || cw > best.cw) best = { c, r, cw };
}
const { c, r, cw } = best, ch = cw * 1.18, gx = cw * 0.08;
const ox = (f.w - c * (cw + gx) + gx) / 2, oy = (f.h - r * (ch + gx) + gx) / 2;
L = { c, r, cw, ch, gx, ox, oy };
}
layout();
const cell = (pos) => ({ x: L.ox + (pos % L.c) * (L.cw + L.gx), y: L.oy + Math.floor(pos / L.c) * (L.ch + L.gx) });
const colorOf = (cd) => (cd.color >= 0 ? PALETTE[cd.color] : natural(cd.shape));
ui.side.innerHTML = `<div class="mm-hud"><span class="pr-lv">Nível ${n}</span><span class="mm-t"></span><span class="mm-m"></span><span class="mm-c"></span></div>`;
const elT = ui.side.querySelector('.mm-t'), elM = ui.side.querySelector('.mm-m'), elC = ui.side.querySelector('.mm-c');
function paintHud() {
elT.innerHTML = lv.time ? `⏱ <b>${Math.max(0, Math.ceil(timeLeft))}s</b>` : '';
elT.classList.toggle('low', !!lv.time && timeLeft < 10);
elM.innerHTML = lv.moves ? `🃏 <b>${Math.max(0, lv.moves - turns)}</b> <small>jogadas</small>` : `🃏 <b>${turns}</b> <small>jogadas</small>`;
elC.innerHTML = combo > 1 ? `🔥 combo <b>x${combo}</b>` : `⭐ meta <b>${Math.ceil(lv.ideal * 1.15)}</b>`;
}
paintHud();
const extra = [lv.group === 3 ? 'Ache TRIOS: 3 cartas iguais!' : '', lv.similar ? 'Cuidado: tem figuras iguais com cores diferentes.' : '', lv.swapEvery ? `A cada ${lv.swapEvery} jogadas duas cartas trocam de lugar!` : ''].filter(Boolean).join(' ');
ui.hint(n === 1 ? 'Toque numa carta para virar e ache o par igual. Lembre onde cada figura está!' : extra || `${N} cartas · ${lv.mode === 'tempo' ? 'corra contra o tempo' : lv.mode === 'jogadas' ? 'jogadas contadas' : 'tempo e jogadas contados'}`);
function tap(i) {
if (done || lock > 0 || i < 0) return;
const cd = cards[i];
if (cd.open || cd.done || cd.mt < 1) return;
started = true; cd.open = true; open.push(cd); msfx.lift();
if (open.length < lv.group) {
if (open.length >= 2 && open.some((o) => o.kind !== cd.kind)) { finishTurn(false); }
return;
}
finishTurn(open.every((o) => o.kind === open[0].kind));
}
function finishTurn(ok) {
turns++;
if (ok) {
combo++; maxCombo = Math.max(maxCombo, combo);
const grp = open; open = [];
lock = 0.25;
setTimeout(() => { grp.forEach((o) => { o.done = true; o.pop = 1; }); msfx.pop(combo); if (combo >= 3) { banner = { txt: `Combo x${combo}!`, life: 1 }; if (lv.time) timeLeft += combo; } check(); }, 240 / speed());
} else {
combo = 0; lock = 0.9;
const grp = open; open = [];
setTimeout(() => { grp.forEach((o) => { o.shake = 1; }); msfx.no(); }, 300 / speed());
setTimeout(() => { grp.forEach((o) => { o.open = false; }); msfx.drop(); afterMiss(); }, 900 / speed());
}
paintHud();
}
function afterMiss() {
if (lv.swapEvery) { swapsIn--; if (swapsIn <= 0) { swapsIn = lv.swapEvery; doSwap(); } }
check();
}
function doSwap() {
const idle = cards.filter((c) => !c.done && !c.open);
if (idle.length < 2) return;
let a = idle[Math.floor(Math.random() * idle.length)], b = null;
for (let k = 0; k < 20 && !b; k++) { const c = idle[Math.floor(Math.random() * idle.length)]; if (c !== a && c.kind !== a.kind) b = c; }
if (!b) return;
for (const c of [a, b]) c.from = cell(c.pos);
[a.pos, b.pos] = [b.pos, a.pos]; a.mt = b.mt = 0;
banner = { txt: 'Duas cartas trocaram de lugar!', life: 1.3 }; msfx.shuffle(); lock = Math.max(lock, 0.55);
}
function check() {
if (done) return;
if (cards.every((c) => c.done)) {
done = true; conf = confetti(110, fit.w, fit.h);
const stars = starsFor(turns, lv, maxCombo);
setTimeout(() => alive && ui.win({ stars, detail: `${turns} jogadas · maior combo x${maxCombo}${lv.time ? ` · sobraram ${Math.ceil(timeLeft)}s` : ''}` }), 1000 / speed());
return;
}
if (lv.moves && turns >= lv.moves) lose('Acabaram as jogadas! Tente lembrar melhor onde cada figura está.');
}
function lose(msg) { if (done) return; done = true; setTimeout(() => alive && ui.lose(msg), 500 / speed()); }
function drawCard(g, cd, x, y, t) {
const { cw, ch } = L, dark = isDark();
const sh = cd.shake ? Math.sin(cd.shake * 30) * cw * 0.05 * cd.shake : 0;
const k = Math.cos(cd.f * Math.PI); // 1 verso, -1 frente
const sx = Math.max(0.02, Math.abs(k)), front = k < 0;
const pop = cd.pop > 0 ? 1 + Math.sin(cd.pop * Math.PI) * 0.12 : 1;
g.save(); g.translate(x + cw / 2 + sh, y + ch / 2); g.scale(sx * pop, pop * (1 + (1 - sx) * 0.06));
g.fillStyle = dark ? 'rgba(0,0,0,.35)' : 'rgba(80,40,90,.18)'; roundRect(g, -cw / 2 + 2, -ch / 2 + 4, cw, ch, cw * 0.14); g.fill();
roundRect(g, -cw / 2, -ch / 2, cw, ch, cw * 0.14);
if (!front) { drawBack(g, cw, ch, dark); }
else {
g.fillStyle = cd.done ? (dark ? '#2c2a44' : '#f4fff6') : dark ? '#3a3657' : '#fffdf6'; g.fill();
g.save(); const s = Math.min(cw, ch) * 0.38; g.scale(s, s);
if (cd.done) g.globalAlpha = 0.55;
SHAPES[cd.shape](g, colorOf(cd)); g.restore();
}
roundRect(g, -cw / 2, -ch / 2, cw, ch, cw * 0.14);
g.lineWidth = Math.max(1.5, cw * 0.035); g.strokeStyle = cd.done ? '#2fb67c' : front ? shade(colorOf(cd), -0.2) : dark ? 'rgba(255,255,255,.35)' : 'rgba(59,42,74,.35)'; g.stroke();
g.restore();
}
let last = performance.now(), raf = 0, alive = true;
function frame(now) {
if (!alive) return;
const dt = Math.min(0.05, (now - last) / 1000) * speed(); last = now;
const t = now / 1000, g = fit.g;
if (lock > 0) lock -= dt;
if (lv.time && started && !done) { timeLeft -= dt / speed(); if (timeLeft <= 0) { timeLeft = 0; lose('O tempo acabou! Faça combos para ganhar segundos extras.'); } }
hudT -= dt; if (hudT <= 0) { hudT = 0.25; paintHud(); }
g.setTransform(fit.d, 0, 0, fit.d, 0, 0); g.clearRect(0, 0, fit.w, fit.h);
for (const cd of cards) {
const target = cd.open || cd.done ? 1 : 0;
cd.f += clamp(target - cd.f, -dt / FLIP, dt / FLIP);
if (cd.pop > 0) cd.pop = Math.max(0, cd.pop - dt * 2.5);
if (cd.shake > 0) cd.shake = Math.max(0, cd.shake - dt * 2.2);
let { x, y } = cell(cd.pos);
if (cd.mt < 1) {
cd.mt = Math.min(1, cd.mt + dt / 0.55); const e = ease.inOut(cd.mt);
x = lerp(cd.from.x, x, e); y = lerp(cd.from.y, y, e) - Math.sin(e * Math.PI) * L.ch * 0.35;
}
drawCard(g, cd, x, y, t);
}
if (banner) {
banner.life -= dt; const a = clamp(banner.life * 2, 0, 1);
g.globalAlpha = a; g.font = `800 ${Math.max(16, L.cw * 0.32)}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
const w = g.measureText(banner.txt).width + 36, h = Math.max(36, L.cw * 0.55);
g.fillStyle = 'rgba(30,16,60,.82)'; roundRect(g, fit.w / 2 - w / 2, fit.h / 2 - h / 2, w, h, h / 2); g.fill();
g.fillStyle = '#fff'; g.fillText(banner.txt, fit.w / 2, fit.h / 2 + 2); g.globalAlpha = 1;
if (banner.life <= 0) banner = null;
}
if (conf) drawConfetti(g, conf, dt, fit.h);
raf = requestAnimationFrame(frame);
}
let hudT = 0;
raf = requestAnimationFrame(frame);
function hit(px, py) {
for (let i = 0; i < cards.length; i++) { const { x, y } = cell(cards[i].pos); if (px >= x && px <= x + L.cw && py >= y && py <= y + L.ch) return i; }
return -1;
}
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(); tap(hit(e.clientX - r.left, e.clientY - r.top)); });
return {
destroy() { alive = false; cancelAnimationFrame(raf); fit.stop(); },
test: {
get state() { return { done, turns, busy: lock > 0 || cards.some((c) => c.mt < 1), left: cards.filter((c) => !c.done).length, group: lv.group }; },
groups() { const m = {}; cards.forEach((c, i) => { if (!c.done) (m[c.kind] = m[c.kind] || []).push(i); }); return Object.values(m); },
center(i) { const r = cv.getBoundingClientRect(), p = cell(cards[i].pos); return { x: r.left + p.x + L.cw / 2, y: r.top + p.y + L.ch / 2 }; },
},
};
}
