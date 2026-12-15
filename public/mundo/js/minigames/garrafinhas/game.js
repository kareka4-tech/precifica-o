import { CAP, COLORS, makeLevel, canPour, pour, pourAmount, top, tubeDone, solved, solve, starsFor } from './levels.js';
import { msfx, fitCanvas, ease, lerp, clamp, speed, roundRect, shade, isDark, confetti, drawConfetti } from '../common.js';
const POUR_MS = 720;
export function start(ui, n) {
const lv = makeLevel(n);
const cv = document.createElement('canvas'); cv.className = 'mg-canvas'; cv.setAttribute('aria-label', 'Tubos com líquidos coloridos');
ui.stage.appendChild(cv);
let tubes, history, undos, extra, moves, sel, anim, pending, lift, shake, corks, done, conf;
let L = null; // layout
let fit = null, bUndo = null, bExtra = null;
const reset = () => {
tubes = lv.tubes.map((t) => t.slice()); history = []; undos = 3; extra = false; moves = 0; sel = -1; anim = null; pending = null;
lift = tubes.map(() => 0); shake = tubes.map(() => 0); corks = tubes.map((t) => (tubeDone(t) ? 1 : 0)); done = false; conf = null;
layout(); paintTools();
};
function layout() {
if (!fit || !tubes) return;
const W = fit.w, H = fit.h, N = tubes.length;
let best = null;
for (let rows = 1; rows <= 3; rows++) {
const cols = Math.ceil(N / rows);
const tw = Math.max(10, Math.min((W - 24) / (cols * 1.55), (H - 30) / (rows * 4.55), 92));
if (!best || tw > best.tw) best = { rows, cols, tw };
}
const { rows, cols, tw } = best, th = tw * 3.5, gap = tw * 0.55, rowH = th + tw * 1.05;
const pos = [];
for (let r = 0; r < rows; r++) {
const cnt = Math.min(cols, N - r * cols), rw = cnt * tw + (cnt - 1) * gap;
for (let c = 0; c < cnt; c++) pos.push({ x: (W - rw) / 2 + c * (tw + gap), y: (H - rows * rowH) / 2 + r * rowH + tw * 0.75 });
}
L = { tw, th, pos, neck: tw * 0.42 };
}
reset();
fit = fitCanvas(cv, () => layout());
layout();
function tubePath(g, x, y, w, h) {
w = Math.max(2, w); const r = w / 2;
g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h - r); g.arc(x + r, y + h - r, r, Math.PI, 0, true); g.lineTo(x + w, y); g.closePath();
}
function drawTube(g, x, y, layers, i, t, rot = 0, pivot = null) {
const { tw, th, neck } = L;
g.save();
if (rot) { g.translate(pivot.x, pivot.y); g.rotate(rot); g.translate(-pivot.x, -pivot.y); }
const dark = isDark();
g.fillStyle = dark ? 'rgba(0,0,0,.35)' : 'rgba(80,40,90,.14)';
g.beginPath(); g.ellipse(x + tw / 2, y + th + tw * 0.12, tw * 0.62, tw * 0.13, 0, 0, 7); g.fill();
tubePath(g, x, y, tw, th);
g.fillStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.55)'; g.fill();
g.save(); tubePath(g, x + 3, y, tw - 6, th - 3); g.clip();
const lh = (th - neck) / CAP;
let yy = y + th - 3;
layers.forEach((L2, k) => {
if (L2.h <= 0.001) return;
const hgt = L2.h * lh, col = COLORS[L2.c];
const grd = g.createLinearGradient(x, 0, x + tw, 0);
grd.addColorStop(0, shade(col, -0.18)); grd.addColorStop(0.45, col); grd.addColorStop(1, shade(col, -0.28));
g.fillStyle = grd;
const isTop = k === layers.length - 1;
g.beginPath(); g.moveTo(x - 2, yy + 1);
g.lineTo(x - 2, yy - hgt);
if (isTop) for (let s = 0; s <= 8; s++) { const px = x - 2 + (s / 8) * (tw + 4); g.lineTo(px, yy - hgt + Math.sin(t * 3 + s * 0.9 + i) * tw * 0.025); }
else g.lineTo(x + tw + 2, yy - hgt);
g.lineTo(x + tw + 2, yy + 1); g.closePath(); g.fill();
g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x, yy - hgt, tw, Math.max(1.5, tw * 0.04));
if (isTop && hgt > lh * 0.6) {
g.fillStyle = 'rgba(255,255,255,.45)';
for (let b = 0; b < 3; b++) { const ph = (t * 0.35 + b * 0.37 + i * 0.13) % 1; g.beginPath(); g.arc(x + tw * (0.3 + 0.2 * b), yy - ph * hgt, tw * (0.035 + 0.01 * b), 0, 7); g.fill(); }
}
yy -= hgt;
});
g.restore();
g.fillStyle = 'rgba(255,255,255,.35)'; roundRect(g, x + tw * 0.16, y + tw * 0.25, tw * 0.13, th * 0.62, tw * 0.07); g.fill();
tubePath(g, x, y, tw, th);
g.lineWidth = Math.max(2, tw * 0.07); g.strokeStyle = dark ? 'rgba(220,210,255,.55)' : 'rgba(90,60,120,.45)'; g.stroke();
g.fillStyle = dark ? 'rgba(220,210,255,.6)' : 'rgba(90,60,120,.5)';
roundRect(g, x - tw * 0.1, y - tw * 0.09, tw * 1.2, tw * 0.18, tw * 0.09); g.fill();
g.restore();
}
function layersOf(arr) { const out = []; for (const c of arr) { const l = out[out.length - 1]; if (l && l.c === c) l.h++; else out.push({ c, h: 1 }); } return out; }
function drawCork(g, x, y, k, t) {
const { tw } = L; const s = ease.back(clamp(k, 0, 1));
g.save(); g.translate(x + tw / 2, y - tw * 0.05); g.scale(s, s);
g.fillStyle = '#c98b4f'; roundRect(g, -tw * 0.42, -tw * 0.42, tw * 0.84, tw * 0.46, tw * 0.12); g.fill();
g.fillStyle = '#e2a96b'; roundRect(g, -tw * 0.42, -tw * 0.42, tw * 0.84, tw * 0.14, tw * 0.07); g.fill();
g.restore();
if (k < 1.6) { // brilhos
g.fillStyle = `rgba(255,230,120,${clamp(1.6 - k, 0, 1)})`;
for (let s2 = 0; s2 < 6; s2++) { const a = s2 * 1.05 + t; const rr = tw * (0.6 + k * 0.6); g.beginPath(); g.arc(x + tw / 2 + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.6, tw * 0.06, 0, 7); g.fill(); }
}
}
let last = performance.now(), raf = 0, alive = true;
function frame(now) {
if (!alive) return;
const dt = Math.min(0.05, (now - last) / 1000); last = now;
const t = now / 1000, g = fit.g;
g.setTransform(fit.d, 0, 0, fit.d, 0, 0); g.clearRect(0, 0, fit.w, fit.h);
const { tw, th, pos } = L;
for (let i = 0; i < tubes.length; i++) {
const target = i === sel ? 1 : 0; lift[i] += (target - lift[i]) * Math.min(1, dt * 14);
if (shake[i] > 0) shake[i] = Math.max(0, shake[i] - dt * 2.5);
if (corks[i] > 0 && corks[i] < 2) corks[i] += dt * 1.8;
}
let pourInfo = null;
if (anim) {
anim.t += (dt * 1000 * speed()) / POUR_MS;
if (anim.t >= 1) { const a = anim; anim = null; afterPour(a); }
else pourInfo = anim;
}
for (let i = 0; i < tubes.length; i++) {
if (pourInfo && i === pourInfo.a) continue;
const p = pos[i]; if (!p) continue;
const sx = shake[i] ? Math.sin(shake[i] * 40) * tw * 0.12 * shake[i] : 0;
let arr = tubes[i], layers;
if (pourInfo && i === pourInfo.b) {
const pp = pourPhase(pourInfo.t);
layers = layersOf(arr.slice(0, arr.length - pourInfo.n)); const l = layers[layers.length - 1];
if (l && l.c === pourInfo.c) l.h += pourInfo.n * pp; else layers.push({ c: pourInfo.c, h: pourInfo.n * pp });
} else layers = layersOf(arr);
drawTube(g, p.x + sx, p.y - lift[i] * tw * 0.45, layers, i, t);
if (corks[i] > 0) drawCork(g, p.x, p.y, corks[i], t);
}
if (pourInfo) drawPouring(g, pourInfo, t);
if (conf) drawConfetti(g, conf, dt, fit.h);
raf = requestAnimationFrame(frame);
}
const pourPhase = (k) => clamp((k - 0.3) / 0.45, 0, 1);
function drawPouring(g, a, t) {
const { tw, th, pos } = L;
const from = pos[a.a], to = pos[a.b];
const side = to.x >= from.x ? -1 : 1; // inclina na direcao do alvo
const mv = ease.inOut(clamp(a.t / 0.3, 0, 1)), back = ease.inOut(clamp((a.t - 0.78) / 0.22, 0, 1));
const hx = to.x + side * tw * 0.95 - (side < 0 ? 0 : 0), hy = to.y - th * 0.62;
const x = lerp(lerp(from.x, hx, mv), from.x, back), y = lerp(lerp(from.y - tw * 0.45, hy, mv), from.y, back);
const ang = -side * (Math.PI * 0.42) * (mv - back) * (1 - back * 0);
const pp = pourPhase(a.t);
const layers = layersOf(tubes[a.a]); const l = layers[layers.length - 1];
const rem = a.n * (1 - pp);
if (l && l.c === a.c) l.h += rem; else if (rem > 0) layers.push({ c: a.c, h: rem });
const pivot = { x: x + tw / 2, y: y + tw * 0.2 };
drawTube(g, x, y, layers, a.a, t, ang, pivot);
if (pp > 0 && pp < 1) {
const mx = side < 0 ? x : x + tw; const my = y;
const c = Math.cos(ang), s = Math.sin(ang);
const ox = pivot.x + (mx - pivot.x) * c - (my - pivot.y) * s, oy = pivot.y + (mx - pivot.x) * s + (my - pivot.y) * c;
const tx = to.x + tw / 2, ty = to.y + th - 6 - ((tubes[a.b].length - a.n + a.n * pp) * (th - L.neck)) / CAP;
g.strokeStyle = COLORS[a.c]; g.lineCap = 'round'; g.lineWidth = tw * 0.16 * (1 - Math.abs(pp - 0.5) * 0.8);
g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(tx, oy, tx, Math.max(oy, ty)); g.stroke();
}
}
raf = requestAnimationFrame(frame);
function hit(px, py) {
const { tw, th, pos } = L;
for (let i = 0; i < pos.length; i++) { const p = pos[i]; if (px >= p.x - tw * 0.3 && px <= p.x + tw * 1.3 && py >= p.y - tw * 1.2 && py <= p.y + th + tw * 0.4) return i; }
return -1;
}
function tap(i) {
if (done) return;
if (anim) { pending = i; return; }
if (i < 0) { if (sel >= 0) { sel = -1; msfx.drop(); } return; }
if (sel < 0) {
if (!tubes[i].length || tubeDone(tubes[i])) { shake[i] = 1; msfx.no(); return; }
sel = i; msfx.lift(); return;
}
if (i === sel) { sel = -1; msfx.drop(); return; }
if (canPour(tubes, sel, i)) {
history.push({ tubes: tubes.map((t) => t.slice()), moves });
const a = sel, c = top(tubes[a]), nn = pourAmount(tubes, a, i);
pour(tubes, a, i); moves++; sel = -1;
anim = { a, b: i, c, n: nn, t: 0 }; msfx.pour(); paintTools();
return;
}
shake[i] = 1; msfx.no();
if (tubes[i].length && !tubeDone(tubes[i])) { sel = i; }
}
function afterPour(a) {
if (tubeDone(tubes[a.b])) { corks[a.b] = 0.01; msfx.full(); }
if (solved(tubes)) { win(); return; }
if (pending != null) { const p = pending; pending = null; tap(p); }
}
function win() {
done = true; sel = -1; conf = confetti(90, fit.w, fit.h);
const stars = Math.min(extra ? 2 : 3, starsFor(moves, lv.par)); // tubo extra: no maximo 2 estrelas
setTimeout(() => alive && ui.win({ stars, detail: `${moves} jogadas · meta para 3 estrelas: ${lv.par}` }), 900 / speed());
}
cv.addEventListener('pointerdown', (e) => {
e.preventDefault();
const r = cv.getBoundingClientRect();
tap(hit(e.clientX - r.left, e.clientY - r.top));
});
const btn = (id, label, fn) => { const b = document.createElement('button'); b.className = 'btn mg-tool'; b.dataset.id = id; b.innerHTML = label; b.addEventListener('click', fn); ui.tools.appendChild(b); return b; };
bUndo = btn('undo', '', () => {
if (anim || done || !undos || !history.length) { msfx.no(); return; }
const h = history.pop(); tubes = h.tubes; moves = h.moves; undos--; sel = -1; corks = tubes.map((t) => (tubeDone(t) ? 2 : 0)); msfx.undo(); paintTools();
});
btn('reset', '⟳ <span>Reiniciar</span>', () => { if (done) return; msfx.undo(); reset(); });
bExtra = btn('extra', '', () => {
if (anim || done || extra) { msfx.no(); return; }
extra = true; tubes.push([]); history.forEach((h) => h.tubes.push([])); lift.push(0); shake.push(0); corks.push(0);
layout(); msfx.special(); paintTools();
});
function paintTools() {
if (!bUndo) return;
bUndo.innerHTML = `↶ <span>Desfazer</span> <b>${undos}</b>`; bUndo.disabled = !undos || !history.length;
bExtra.innerHTML = `＋ <span>Tubo extra</span> <b>${extra ? 0 : 1}</b>`; bExtra.disabled = extra;
ui.info(`<span>Jogadas <b>${moves}</b></span><span>Meta ⭐⭐⭐ <b>${lv.par}</b></span>`);
}
paintTools();
ui.hint(lv.n === 15 ? 'Daqui em diante só 1 tubo vazio. Pense antes de despejar!' : lv.n === 1 ? 'Toque num tubo e depois em outro para despejar. Só pode cair em cima da mesma cor ou num tubo vazio.' : `${lv.colors} cores · ${lv.tubes.length} tubos`);
return {
destroy() { alive = false; cancelAnimationFrame(raf); fit.stop(); },
test: {
get state() { return { tubes: tubes.map((t) => t.slice()), moves, sel, busy: !!anim, done, par: lv.par }; },
solution() { return solve(tubes, { limit: 60000 }); },
center(i) { const r = cv.getBoundingClientRect(), p = L.pos[i]; return { x: r.left + p.x + L.tw / 2, y: r.top + p.y + L.th / 2 }; },
},
};
}
