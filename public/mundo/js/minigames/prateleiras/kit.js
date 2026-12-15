export function sh(hex, k) {
const n = parseInt(hex.slice(1), 16);
const f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * (k / 100) : v * (1 + k / 100))));
return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1);
}
export function vol(g, base, cx, cy, r, line = true) {
const gr = g.createRadialGradient(cx - r * 0.38, cy - r * 0.42, r * 0.04, cx, cy, r * 1.25);
gr.addColorStop(0, sh(base, 55)); gr.addColorStop(0.42, base); gr.addColorStop(1, sh(base, -42));
g.fillStyle = gr; g.fill();
if (line) { g.save(); g.globalAlpha = 0.7; g.strokeStyle = sh(base, -62); g.lineWidth = 0.022; g.stroke(); g.restore(); }
}
export function lin(g, base, y0, y1, line = true) {
const gr = g.createLinearGradient(-0.3, y0, 0.3, y1);
gr.addColorStop(0, sh(base, 40)); gr.addColorStop(0.5, base); gr.addColorStop(1, sh(base, -35));
g.fillStyle = gr; g.fill();
if (line) { g.save(); g.globalAlpha = 0.7; g.strokeStyle = sh(base, -60); g.lineWidth = 0.022; g.stroke(); g.restore(); }
}
export function gloss(g, x, y, rx, ry, rot = -0.6, a = 0.6) {
g.save(); g.globalAlpha = a; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); g.fill(); g.restore();
}
export const C = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); };
export const E = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
export function R(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export function poly(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }
export function dots(g, col, pts, r) { g.fillStyle = col; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
export function stick(g, x, y, w, h) { R(g, x - w / 2, y, w, h, w / 2); lin(g, '#ecd2a0', y, y + h); }
export function face(g, x, y, s = 1, col = '#3b2440') {
g.fillStyle = col; for (const d of [-0.07, 0.07]) { g.beginPath(); g.arc(x + d * s, y, 0.026 * s, 0, 7); g.fill(); }
g.fillStyle = '#fff'; for (const d of [-0.07, 0.07]) { g.beginPath(); g.arc(x + d * s + 0.009 * s, y - 0.01 * s, 0.009 * s, 0, 7); g.fill(); }
g.strokeStyle = col; g.lineWidth = 0.016 * s; g.lineCap = 'round'; g.beginPath(); g.arc(x, y + 0.035 * s, 0.03 * s, 0.3, Math.PI - 0.3); g.stroke();
g.fillStyle = 'rgba(255,120,150,.45)'; for (const d of [-0.12, 0.12]) { g.beginPath(); g.ellipse(x + d * s, y + 0.035 * s, 0.03 * s, 0.018 * s, 0, 0, 7); g.fill(); }
}
