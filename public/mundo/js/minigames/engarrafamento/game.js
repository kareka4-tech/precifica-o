import { makeLevel, clone, cells, occ, path, exit, boardOne, won, lost, pickCar, freeSlot, COLORS, MAX_DOCK } from './levels.js';
import { helperBar } from '../helpers.js';
import { store } from '../../store.js';
import { msfx, fitCanvas, ease, clamp, speed, roundRect, shade, rng, shuffle, isDark, confetti, drawConfetti } from '../common.js';
const SLOT_COST = 50;
const DV = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
export function start(ui, n) {
const lv = makeLevel(n);
const st = clone(lv.st);
const cv = document.createElement('canvas'); cv.className = 'mg-canvas'; cv.setAttribute('aria-label', 'Estacionamento da rodoviária');
ui.stage.appendChild(cv);
let L = null;
const fit = fitCanvas(cv, (f) => {
const W = st.W, H = st.H;
const cs = Math.max(14, Math.min((f.w - 24) / (W + 1), (f.h - 16) / (H + 1 + 4.1), 64));
const bw = Math.min((f.w - 16) / MAX_DOCK, cs * 1.35), bh = cs * 2.3, qh = cs * 0.95;
const totalH = qh + bh + cs * 0.55 + (H + 1) * cs, top = Math.max(6, (f.h - totalH) / 2);
const lotW = (W + 1) * cs;
L = { cs, bw, bh, qh, q: { y: top }, dock: { x: (f.w - bw * MAX_DOCK) / 2, y: top + qh + cs * 0.25 }, lot: { x: (f.w - lotW) / 2 + cs / 2, y: top + qh + bh + cs * 0.8 } };
});
let exited = 0, helpUsed = 0;
let done = false, heli = false, hudT = 0, boardT = 0, banner = null, conf = null, warned = false;
const moving = [], bumps = new Map(), flyers = [], leaving = [], pops = new Map();
const carXY = (v) => ({ x: L.lot.x + v.x * L.cs, y: L.lot.y + v.y * L.cs, w: (v.h ? v.len : 1) * L.cs, h: (v.h ? 1 : v.len) * L.cs });
const bayXY = (i) => ({ x: L.dock.x + i * L.bw, y: L.dock.y, w: L.bw, h: L.bh });
const busy = () => moving.length > 0 || flyers.length > 0;
ui.side.innerHTML = `<div class="pr-hud"><span class="pr-lv">Nível ${n}</span><span class="en-left">👥 <b>0</b> <small>passageiros</small></span></div>`;
const leftEl = ui.side.querySelector('.en-left b');
const paintHud = () => { leftEl.textContent = st.queue.length - st.qi; };
ui.hint(n === 1 ? 'Toque num veículo: ele anda na direção da seta. Com o caminho livre, vai para a rodoviária buscar os passageiros da mesma cor.' : 'Pense na ordem: solte primeiro os veículos das cores que estão na frente da fila.');
const use = (ok) => { if (ok !== false) helpUsed++; return ok; };
const helpers = helperBar(ui, 'engarrafamento', [
{ id: 'cores', icon: '🎨', label: 'Misturar cores', uses: 0, cost: 40, run: () => use(shuffleColors()) },
{ id: 'heli', icon: '🚁', label: 'Helicóptero', uses: 1, cost: 40, run: () => use((() => { if (done || freeSlot(st) < 0) return false; heli = true; banner = { txt: 'Toque num veículo', life: 1.6 }; msfx.special(); return true; })()) },
{ id: 'fila', icon: '🧍', label: 'Organizar fila', uses: 0, cost: 40, run: () => use(sortQueue()) },
]);
function shuffleColors() {
if (done || busy()) return false;
const r = rng(st.tick * 31 + st.qi + 7);
for (const len of [2, 3, 4]) {
const vs = st.cars.filter((v) => v.len === len), cs2 = shuffle(vs.map((v) => v.color), r);
vs.forEach((v, i) => { v.color = cs2[i]; pops.set('c' + v.id, 1); });
}
msfx.shuffle(); return true;
}
function sortQueue() {
if (done) return false;
const room = {}; st.dock.forEach((d) => { if (d) room[d.color] = (room[d.color] || 0) + d.cap - d.filled; });
const rest = st.queue.slice(st.qi), first = [], later = [];
for (const c of rest) { if (room[c] > 0) { room[c]--; first.push(c); } else later.push(c); }
if (!first.length) return false;
st.queue = st.queue.slice(0, st.qi).concat(first, later);
msfx.special(); banner = { txt: 'Fila organizada!', life: 1 }; return true;
}
function tapCar(v) {
if (done) return;
const slot = freeSlot(st);
if (slot < 0) { msfx.no(); banner = { txt: 'Vagas cheias!', life: 1 }; return; }
const force = heli;
const p = path(st, v);
if (!p.clear && !force) {
bumps.set(v.id, { steps: p.steps + 0.25, dir: v.dir, t: 0 }); msfx.no(); return;
}
const from = carXY(v), res = exit(st, v.id, force);
if (!res || !res.ok) return;
exited++;
heli = false;
const [dx, dy] = DV[v.dir], dist = force ? 0 : p.steps + v.len + 1.5;
moving.push({ v: { ...v }, from, dx, dy, dist, slot: res.slot, t: 0, dur: force ? 0.55 : 0.12 + dist * 0.045, heli: force });
force ? msfx.blast() : msfx.swap();
paintHud();
}
function step(dt) {
if (done || moving.length) return;
boardT -= dt * speed();
if (boardT > 0) return;
const b = boardOne(st);
if (b) {
boardT = 0.14;
const bay = bayXY(b.slot);
flyers.push({ color: b.color, x0: L.dock.x + L.bw * 0.4, y0: L.q.y + L.qh * 0.55, x1: bay.x + bay.w / 2, y1: bay.y + bay.h * 0.5, t: 0 });
msfx.tap();
if (b.full) { leaving.push({ car: b.car, slot: b.slot, t: -0.25 }); setTimeout(() => msfx.full(), 200 / speed()); }
paintHud();
return;
}
if (flyers.length) return;
if (won(st)) return finish(true);
if (lost(st)) {
const can = ['cores', 'fila', 'heli'].some((h) => helpers.uses(h) > 0) || st.open < MAX_DOCK || store.totals().coins >= 30;
if (can && !warned) { warned = true; ui.hint('Vagas cheias e ninguém consegue embarcar! Use uma ajuda ou destrave uma vaga (🔒) com moedas.'); msfx.no(); }
else if (!can) finish(false);
} else warned = false;
}
function finish(win) {
if (done) return; done = true; helpers.lock(true);
if (win) {
conf = confetti(110, fit.w, fit.h); banner = { txt: 'Todo mundo embarcou!', life: 2 };
const extra = st.open - lv.open, used = helpUsed;
const stars = Math.max(1, 3 - (extra > 0 ? 1 : 0) - (used ? 1 : 0)); // menos ajudas: qualquer ajuda tira 1 estrela
setTimeout(() => alive && ui.win({ stars, detail: `${lv.passengers} passageiros embarcaram · ${used ? used + ' ajuda(s)' : 'sem ajudas'}${extra ? ' · ' + extra + ' vaga(s) extra' : ''}` }), 1100 / speed());
} else setTimeout(() => alive && ui.lose('As vagas encheram e ninguém conseguiu embarcar. Tente outra ordem!'), 500 / speed());
}
cv.addEventListener('pointerdown', (e) => {
e.preventDefault(); if (done || !L) return;
const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
for (let i = st.open; i < MAX_DOCK; i++) {
const b = bayXY(i);
if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
if (i !== st.open) { msfx.no(); return; }
if (!store.spendCoins('engarrafamento', SLOT_COST)) { msfx.no(); ui.hint(`Uma vaga extra custa ${SLOT_COST} 🪙. Passe de fase para ganhar moedas!`); return; }
st.open++; warned = false; msfx.special(); pops.set('bay' + i, 1); return;
}
}
const cx = Math.floor((x - L.lot.x) / L.cs), cy = Math.floor((y - L.lot.y) / L.cs);
const v = occ(st).get(cx + ',' + cy);
if (v) tapCar(v);
});
function person(g, x, y, s, col) {
g.fillStyle = shade(col, -0.2); roundRect(g, x - s * 0.28, y - s * 0.05, s * 0.56, s * 0.55, s * 0.22); g.fill();
g.fillStyle = '#ffd9b8'; g.beginPath(); g.arc(x, y - s * 0.22, s * 0.2, 0, 7); g.fill();
g.fillStyle = col; g.beginPath(); g.arc(x, y - s * 0.3, s * 0.2, Math.PI, 0); g.fill();
}
function vehicle(g, x, y, w, h, len, dir, col, alpha = 1) {
const horiz = dir === 'L' || dir === 'R', m = Math.min(w, h) * 0.09;
g.save(); g.globalAlpha = alpha;
g.fillStyle = 'rgba(0,0,0,.25)'; roundRect(g, x + m + 2, y + m + 3, w - 2 * m, h - 2 * m, Math.min(w, h) * 0.28); g.fill();
const grd = horiz ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0);
grd.addColorStop(0, shade(col, 0.25)); grd.addColorStop(0.5, col); grd.addColorStop(1, shade(col, -0.25));
g.fillStyle = grd; roundRect(g, x + m, y + m, w - 2 * m, h - 2 * m, Math.min(w, h) * 0.28); g.fill();
g.strokeStyle = shade(col, -0.45); g.lineWidth = 1.5; g.stroke();
const [dx, dy] = DV[dir], short = Math.min(w, h), long = Math.max(w, h);
g.fillStyle = 'rgba(200,235,255,.92)';
const fx = x + w / 2 + dx * (long / 2 - short * 0.42), fy = y + h / 2 + dy * (long / 2 - short * 0.42);
if (horiz) roundRect(g, fx - short * 0.12, fy - short * 0.3, short * 0.24, short * 0.6, 4); else roundRect(g, fx - short * 0.3, fy - short * 0.12, short * 0.6, short * 0.24, 4);
g.fill();
if (len >= 3) {
g.fillStyle = 'rgba(200,235,255,.55)';
for (let k = 1; k < len; k++) {
const t2 = k / len - 0.5, px = x + w / 2 - dx * long * t2 * 0.9 * (horiz ? 1 : 0), py = y + h / 2 - dy * long * t2 * 0.9 * (horiz ? 0 : 1);
if (horiz) roundRect(g, px - short * 0.1, y + m * 1.6, short * 0.2, h - m * 3.2, 3); else roundRect(g, x + m * 1.6, py - short * 0.1, w - m * 3.2, short * 0.2, 3);
g.fill();
}
}
g.save(); g.translate(x + w / 2 - dx * short * 0.15, y + h / 2 - dy * short * 0.15); g.rotate(Math.atan2(dy, dx));
g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.2; const a = short * 0.22;
g.beginPath(); g.moveTo(a, 0); g.lineTo(-a * 0.2, -a * 0.8); g.lineTo(-a * 0.2, -a * 0.32); g.lineTo(-a, -a * 0.32); g.lineTo(-a, a * 0.32); g.lineTo(-a * 0.2, a * 0.32); g.lineTo(-a * 0.2, a * 0.8); g.closePath(); g.fill(); g.stroke();
g.restore(); g.restore();
}
let alive = true, raf = 0, last = performance.now();
function frame(now) {
if (!alive) return;
const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
const g = fit.g; g.setTransform(fit.d, 0, 0, fit.d, 0, 0); g.clearRect(0, 0, fit.w, fit.h);
if (!L) { raf = requestAnimationFrame(frame); return; }
step(dt);
hudT += dt; if (hudT > 0.3) { hudT = 0; paintHud(); }
const { cs, bw, bh, qh } = L, dark = isDark();
g.fillStyle = dark ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.6)'; roundRect(g, L.dock.x, L.q.y, bw * MAX_DOCK, qh, qh * 0.4); g.fill();
const ps = qh * 0.85, maxShow = Math.floor((bw * MAX_DOCK - 10) / (ps * 0.62));
for (let k = Math.min(maxShow, st.queue.length - st.qi) - 1; k >= 0; k--) {
const c = st.queue[st.qi + k]; person(g, L.dock.x + qh * 0.45 + k * ps * 0.62, L.q.y + qh * 0.62 + Math.sin(t * 6 + k) * (k === 0 ? 1.5 : 0.6), ps, COLORS[c]);
}
const ry = L.dock.y - cs * 0.12;
for (let i = 0; i < MAX_DOCK; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff8a5c'; g.fillRect(L.dock.x + i * bw, ry, bw, cs * 0.14); }
for (let i = 0; i < MAX_DOCK; i++) {
const b = bayXY(i), lock = i >= st.open;
g.fillStyle = dark ? '#3a3350' : '#c9c3d6'; roundRect(g, b.x + 2, b.y + cs * 0.06, b.w - 4, b.h, 8); g.fill();
g.strokeStyle = dark ? '#6c6290' : '#fff'; g.setLineDash([5, 5]); g.lineWidth = 2; g.strokeRect(b.x + 6, b.y + cs * 0.2, b.w - 12, b.h - cs * 0.3); g.setLineDash([]);
if (lock) {
const pk = pops.get('bay' + i) || 0;
g.fillStyle = 'rgba(30,20,50,.55)'; roundRect(g, b.x + 2, b.y + cs * 0.06, b.w - 4, b.h, 8); g.fill();
g.font = `800 ${Math.round(Math.min(b.w * 0.34, 20))}px 'Baloo 2', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
g.fillText('🔒', b.x + b.w / 2, b.y + b.h * 0.4 - pk * 8); g.fillText(i === st.open ? SLOT_COST + '🪙' : '', b.x + b.w / 2, b.y + b.h * 0.68);
continue;
}
const d = st.dock[i]; if (!d) continue;
if (moving.some((m) => m.slot === i)) continue;
const vh = bh * (0.42 + d.len * 0.12), vw = Math.min(b.w * 0.74, cs * 0.92), vx = b.x + (b.w - vw) / 2, vy = b.y + bh - vh + cs * 0.02;
vehicle(g, vx, vy, vw, vh, d.len, 'U', COLORS[d.color]);
for (let s2 = 0; s2 < d.cap; s2++) { // assentos
const sx = vx + vw / 2, sy = vy + vh * (0.38 + (s2 / d.cap) * 0.55);
g.fillStyle = s2 < d.filled ? '#ffd9b8' : 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(sx, sy, Math.min(vw * 0.16, 7), 0, 7); g.fill();
}
}
const lx = L.lot.x, ly = L.lot.y, W = st.W * cs, H = st.H * cs;
g.fillStyle = dark ? '#4a4560' : '#b9b3c6'; roundRect(g, lx - cs * 0.5, ly - cs * 0.5, W + cs, H + cs, cs * 0.4); g.fill();
g.fillStyle = dark ? '#2a2638' : '#5d5970'; roundRect(g, lx - 3, ly - 3, W + 6, H + 6, cs * 0.18); g.fill();
g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.5;
for (let x = 1; x < st.W; x++) { g.beginPath(); g.moveTo(lx + x * cs, ly + 4); g.lineTo(lx + x * cs, ly + H - 4); g.stroke(); }
for (const v of st.cars) {
const p = carXY(v); let ox = 0, oy = 0;
const bm = bumps.get(v.id);
if (bm) { bm.t += dt * speed() * 3.2; const k = bm.t < 0.5 ? ease.out(bm.t * 2) : 1 - ease.inOut((bm.t - 0.5) * 2); const [dx, dy] = DV[bm.dir]; ox = dx * bm.steps * cs * k; oy = dy * bm.steps * cs * k; if (bm.t >= 1) bumps.delete(v.id); }
const pc = pops.get('c' + v.id) || 0;
vehicle(g, p.x + ox, p.y + oy - pc * 6, p.w, p.h, v.len, v.dir, COLORS[v.color]);
if (pc) { const nv = pc - dt * 3; if (nv <= 0) pops.delete('c' + v.id); else pops.set('c' + v.id, nv); }
if (heli) { g.strokeStyle = `rgba(255,230,90,${0.5 + Math.sin(t * 8) * 0.4})`; g.lineWidth = 3; roundRect(g, p.x + 3, p.y + 3, p.w - 6, p.h - 6, 8); g.stroke(); }
}
for (let k = moving.length - 1; k >= 0; k--) {
const m = moving[k]; m.t += (dt * speed()) / m.dur; const b = bayXY(m.slot);
if (m.heli) {
const e = ease.inOut(clamp(m.t, 0, 1)), x = m.from.x + (b.x - m.from.x) * e, y = m.from.y + (b.y - m.from.y) * e - Math.sin(e * Math.PI) * cs * 2;
vehicle(g, x, y, m.from.w, m.from.h, m.v.len, m.v.dir, COLORS[m.v.color]);
g.font = `${Math.round(cs * 0.9)}px sans-serif`; g.textAlign = 'center'; g.fillText('🚁', x + m.from.w / 2, y - cs * 0.3);
} else {
const e = ease.inOut(clamp(m.t, 0, 1)) * m.dist;
vehicle(g, m.from.x + m.dx * e * cs, m.from.y + m.dy * e * cs, m.from.w, m.from.h, m.v.len, m.v.dir, COLORS[m.v.color], clamp((1 - m.t) * 3, 0, 1));
}
if (m.t >= 1) { moving.splice(k, 1); pops.set('in' + m.slot, 1); msfx.drop(); }
}
for (let k = flyers.length - 1; k >= 0; k--) {
const f = flyers[k]; f.t += (dt * speed()) / 0.22; const e = ease.out(clamp(f.t, 0, 1));
person(g, f.x0 + (f.x1 - f.x0) * e, f.y0 + (f.y1 - f.y0) * e - Math.sin(e * Math.PI) * cs * 0.6, qh * 0.8, COLORS[f.color]);
if (f.t >= 1) flyers.splice(k, 1);
}
for (let k = leaving.length - 1; k >= 0; k--) {
const o = leaving[k]; o.t += dt * speed() * 1.6; const b = bayXY(o.slot), e = clamp(o.t, 0, 1);
const vh = bh * (0.42 + o.car.len * 0.12), vw = Math.min(b.w * 0.74, cs * 0.92);
vehicle(g, b.x + (b.w - vw) / 2, b.y + bh - vh - ease.inOut(e) * bh * 1.2, vw, vh, o.car.len, 'U', COLORS[o.car.color], 1 - e);
if (o.t >= 1) leaving.splice(k, 1);
}
if (banner) {
banner.life -= dt * 0.9;
if (banner.life <= 0) banner = null;
else {
const k = ease.back(clamp((1 - banner.life) * 4, 0, 1)); g.save(); g.globalAlpha = Math.min(1, banner.life * 2);
g.translate(fit.w / 2, ly + H / 2); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle';
g.font = `800 ${Math.round(Math.min(fit.w * 0.085, 44))}px 'Baloo 2', sans-serif`; g.lineWidth = 8; g.strokeStyle = '#3a2a7a';
g.strokeText(banner.txt, 0, 0); g.fillStyle = '#ffe14d'; g.fillText(banner.txt, 0, 0); g.restore();
}
}
if (conf) drawConfetti(g, conf, dt, fit.h);
raf = requestAnimationFrame(frame);
}
paintHud();
raf = requestAnimationFrame(frame);
return {
destroy() { alive = false; cancelAnimationFrame(raf); fit.stop(); },
test: {
get state() { return { busy: busy() || (!done && boardOneReady()), done, won: won(st), left: st.queue.length - st.qi, cars: st.cars.length }; },
nextCar() { const id = lv.sol[exited]; return st.cars.some((c) => c.id === id) ? id : (pickCar(st) || {}).id; }, // segue a solucao do solver de busca
carCenter(id) { const v = st.cars.find((c) => c.id === id); if (!v) return null; const r = cv.getBoundingClientRect(), p = carXY(v); return { x: r.left + p.x + p.w / 2, y: r.top + p.y + p.h / 2 }; },
},
};
function boardOneReady() { const c = st.queue[st.qi]; return c !== undefined && st.dock.some((d) => d && d.color === c); }
}
