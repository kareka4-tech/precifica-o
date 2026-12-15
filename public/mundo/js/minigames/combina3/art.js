import { roundRect, shade } from '../common.js';
export const KCOL = ['#ff4f6d', '#ff9a2e', '#ffd23f', '#58c75a', '#3fa7ff', '#a764ff'];
const cache = new Map();
function face(g, s, dy = 0, col = '#3b2440') {
g.fillStyle = col;
for (const x of [-0.12, 0.12]) { g.beginPath(); g.ellipse(x * s, (0.02 + dy) * s, 0.045 * s, 0.06 * s, 0, 0, 7); g.fill(); }
g.fillStyle = '#fff';
for (const x of [-0.105, 0.135]) { g.beginPath(); g.arc(x * s, (0.0 + dy) * s, 0.018 * s, 0, 7); g.fill(); }
g.strokeStyle = col; g.lineWidth = 0.025 * s; g.lineCap = 'round';
g.beginPath(); g.arc(0, (0.09 + dy) * s, 0.06 * s, 0.2, Math.PI - 0.2); g.stroke();
g.fillStyle = 'rgba(255,120,150,.45)';
for (const x of [-0.22, 0.22]) { g.beginPath(); g.ellipse(x * s, (0.1 + dy) * s, 0.05 * s, 0.03 * s, 0, 0, 7); g.fill(); }
}
function gloss(g, s, x = -0.14, y = -0.2) {
g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x * s, y * s, 0.1 * s, 0.06 * s, -0.6, 0, 7); g.fill();
}
function body(g, s, k) {
const c = KCOL[k];
const grd = g.createRadialGradient(-0.12 * s, -0.16 * s, 0.05 * s, 0, 0, 0.5 * s);
grd.addColorStop(0, shade(c, 0.35)); grd.addColorStop(0.6, c); grd.addColorStop(1, shade(c, -0.25));
g.fillStyle = grd; g.strokeStyle = shade(c, -0.4); g.lineWidth = 0.035 * s;
g.beginPath();
if (k === 0) { // moranguinho
g.moveTo(0, 0.42 * s); g.bezierCurveTo(-0.5 * s, 0.1 * s, -0.42 * s, -0.36 * s, 0, -0.28 * s); g.bezierCurveTo(0.42 * s, -0.36 * s, 0.5 * s, 0.1 * s, 0, 0.42 * s);
} else if (k === 1) { g.arc(0, 0.02 * s, 0.38 * s, 0, 7); } // laranjinha
else if (k === 2) { // estrelinha
for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = (i % 2 ? 0.2 : 0.44) * s; g.lineTo(Math.cos(a) * r, Math.sin(a) * r + 0.03 * s); }
g.closePath(); g.lineJoin = 'round';
} else if (k === 3) { // folhinha
g.moveTo(0, -0.42 * s); g.bezierCurveTo(0.42 * s, -0.2 * s, 0.38 * s, 0.3 * s, 0, 0.42 * s); g.bezierCurveTo(-0.38 * s, 0.3 * s, -0.42 * s, -0.2 * s, 0, -0.42 * s);
} else if (k === 4) { // gotinha
g.moveTo(0, -0.44 * s); g.bezierCurveTo(0.12 * s, -0.25 * s, 0.38 * s, 0, 0.36 * s, 0.14 * s); g.arc(0, 0.12 * s, 0.36 * s, 0, Math.PI); g.bezierCurveTo(-0.38 * s, 0, -0.12 * s, -0.25 * s, 0, -0.44 * s);
} else { // uvinha (cacho)
for (const [x, y] of [[-0.17, -0.14], [0.17, -0.14], [0, -0.2], [-0.24, 0.1], [0.24, 0.1], [0, 0.06], [-0.1, 0.3], [0.1, 0.3]]) { g.moveTo(x * s + 0.16 * s, y * s); g.arc(x * s, y * s, 0.16 * s, 0, 7); }
}
g.fill(); g.stroke();
if (k === 0) {
g.fillStyle = '#ffe9a8'; for (const [x, y] of [[-0.15, 0], [0.15, 0], [0, 0.22], [-0.08, -0.12], [0.1, -0.13], [-0.2, 0.16], [0.2, 0.16]]) { g.beginPath(); g.ellipse(x * s, y * s, 0.022 * s, 0.032 * s, 0, 0, 7); g.fill(); }
g.fillStyle = '#3fae4a'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = Math.PI + (i * Math.PI) / 4; g.lineTo(Math.cos(a) * 0.2 * s, -0.3 * s + Math.sin(a) * 0.1 * s); g.lineTo(Math.cos(a + 0.4) * 0.05 * s, -0.3 * s); } g.fill();
} else if (k === 1) {
g.strokeStyle = 'rgba(255,240,200,.6)'; g.lineWidth = 0.02 * s;
for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; g.beginPath(); g.moveTo(0, 0.02 * s); g.lineTo(Math.cos(a) * 0.3 * s, 0.02 * s + Math.sin(a) * 0.3 * s); g.stroke(); }
g.fillStyle = '#3fae4a'; g.beginPath(); g.ellipse(0.12 * s, -0.38 * s, 0.13 * s, 0.06 * s, -0.5, 0, 7); g.fill();
} else if (k === 3) {
g.strokeStyle = 'rgba(230,255,200,.7)'; g.lineWidth = 0.025 * s; g.beginPath(); g.moveTo(0, -0.36 * s); g.lineTo(0, 0.36 * s); g.stroke();
} else if (k === 5) {
g.fillStyle = '#6b4a2b'; g.fillRect(-0.025 * s, -0.46 * s, 0.05 * s, 0.14 * s);
g.fillStyle = '#3fae4a'; g.beginPath(); g.ellipse(0.1 * s, -0.4 * s, 0.11 * s, 0.05 * s, -0.4, 0, 7); g.fill();
}
gloss(g, s);
face(g, s, k === 2 ? 0.04 : k === 4 ? 0.1 : k === 5 ? 0.05 : 0);
}
function stripes(g, s, dir) {
g.save(); g.beginPath(); g.arc(0, 0.02 * s, 0.4 * s, 0, 7); g.clip();
g.fillStyle = 'rgba(255,255,255,.75)';
for (let i = -3; i <= 3; i++) {
if (dir === 'h') g.fillRect(-0.5 * s, i * 0.13 * s - 0.03 * s, s, 0.055 * s); else g.fillRect(i * 0.13 * s - 0.03 * s, -0.5 * s, 0.055 * s, s);
}
g.restore();
}
function rainbow(g, s) {
let grd;
if (g.createConicGradient) { grd = g.createConicGradient(0, 0, 0); ['#ff4f6d', '#ff9a2e', '#ffd23f', '#58c75a', '#3fa7ff', '#a764ff', '#ff4f6d'].forEach((c, i) => grd.addColorStop(i / 6, c)); }
else { grd = g.createRadialGradient(0, 0, 0, 0, 0, 0.4 * s); grd.addColorStop(0, '#fff'); grd.addColorStop(1, '#a764ff'); }
g.fillStyle = grd; g.beginPath(); g.arc(0, 0, 0.4 * s, 0, 7); g.fill();
g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(0, 0, 0.26 * s, 0, 7); g.fill();
g.strokeStyle = '#fff'; g.lineWidth = 0.035 * s; g.beginPath(); g.arc(0, 0, 0.4 * s, 0, 7); g.stroke();
const sp = ['#fff', '#ff4f6d', '#3fa7ff', '#ffd23f'];
for (let i = 0; i < 12; i++) { const a = i * 2.4, r = (0.08 + (i % 4) * 0.07) * s; g.fillStyle = sp[i % 4]; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a); g.fillRect(-0.035 * s, -0.012 * s, 0.07 * s, 0.024 * s); g.restore(); }
gloss(g, s, -0.12, -0.18);
}
export function sprite(k, sp, px) {
const key = k + '|' + sp + '|' + px;
let c = cache.get(key); if (c) return c;
c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
g.translate(px / 2, px / 2); const s = px * 0.92;
if (sp === 'bomb') { // embrulho dourado
g.fillStyle = '#ffe08a'; g.strokeStyle = '#d99a1e'; g.lineWidth = 0.04 * s; roundRect(g, -0.45 * s, -0.45 * s, 0.9 * s, 0.9 * s, 0.2 * s); g.fill(); g.stroke();
g.fillStyle = 'rgba(255,255,255,.6)'; for (const [x, y] of [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]]) { g.beginPath(); g.arc(x * s, y * s, 0.05 * s, 0, 7); g.fill(); }
g.scale(0.82, 0.82);
}
if (sp === 'rainbow') rainbow(g, s); else body(g, s, k);
if (sp === 'h' || sp === 'v') stripes(g, s, sp);
cache.set(key, c);
return c;
}
export function drawIce(g, x, y, s, layers, t) {
g.save();
g.fillStyle = layers > 1 ? 'rgba(170,220,255,.78)' : 'rgba(190,232,255,.55)';
g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = Math.max(1.5, s * 0.04);
roundRect(g, x + s * 0.04, y + s * 0.04, s * 0.92, s * 0.92, s * 0.16); g.fill(); g.stroke();
g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(1, s * 0.025);
g.beginPath(); g.moveTo(x + s * 0.18, y + s * 0.3); g.lineTo(x + s * 0.35, y + s * 0.18); g.moveTo(x + s * 0.7, y + s * 0.78); g.lineTo(x + s * 0.84, y + s * 0.62);
if (layers > 1) { g.moveTo(x + s * 0.2, y + s * 0.75); g.lineTo(x + s * 0.4, y + s * 0.6); g.lineTo(x + s * 0.55, y + s * 0.7); }
g.stroke();
g.restore();
}
