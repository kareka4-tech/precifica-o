import { isMuted } from '../audio.js';
export { rng, hash, shuffle } from './rand.js';
let ctx = null, master = null;
function ac() {
if (isMuted()) return null;
if (!ctx) {
const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
ctx = new C(); master = ctx.createGain(); master.gain.value = 0.45; master.connect(ctx.destination);
}
if (ctx.state === 'suspended') ctx.resume();
return ctx;
}
function tone({ type = 'sine', f0 = 440, f1 = f0, dur = 0.12, vol = 0.2, delay = 0, attack = 0.005 }) {
const a = ac(); if (!a) return;
const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise({ dur = 0.15, vol = 0.15, delay = 0, freq = 1200, q = 1 }) {
const a = ac(); if (!a) return;
const t = a.currentTime + delay, buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
const s = a.createBufferSource(); s.buffer = buf;
const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
const g = a.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
export const msfx = {
tap() { tone({ type: 'triangle', f0: 740, f1: 990, dur: 0.07, vol: 0.14 }); },
lift() { tone({ type: 'sine', f0: 420, f1: 640, dur: 0.1, vol: 0.14 }); },
drop() { tone({ type: 'sine', f0: 520, f1: 300, dur: 0.1, vol: 0.12 }); },
pour() { for (let i = 0; i < 6; i++) tone({ type: 'sine', f0: 380 + Math.random() * 300, f1: 220 + Math.random() * 120, dur: 0.08, vol: 0.09, delay: i * 0.06 }); noise({ dur: 0.35, vol: 0.05, freq: 900, q: 2 }); },
full() { [784, 1175].forEach((f, i) => tone({ type: 'triangle', f0: f, dur: 0.18, vol: 0.14, delay: i * 0.07 })); },
no() { tone({ type: 'square', f0: 210, f1: 160, dur: 0.18, vol: 0.08 }); },
undo() { tone({ type: 'sine', f0: 660, f1: 330, dur: 0.15, vol: 0.12 }); },
swap() { noise({ dur: 0.12, vol: 0.08, freq: 2400, q: 0.7 }); tone({ type: 'sine', f0: 500, f1: 700, dur: 0.08, vol: 0.06 }); },
pop(combo = 0) { const b = 520 * Math.pow(1.12, Math.min(combo, 10)); tone({ type: 'triangle', f0: b, f1: b * 1.5, dur: 0.12, vol: 0.15 }); tone({ type: 'sine', f0: b * 2, dur: 0.1, vol: 0.06, delay: 0.04 }); },
special() { [660, 880, 1320, 1760].forEach((f, i) => tone({ type: 'sine', f0: f, dur: 0.14, vol: 0.1, delay: i * 0.045 })); },
blast() { noise({ dur: 0.35, vol: 0.16, freq: 700, q: 0.6 }); tone({ type: 'sawtooth', f0: 240, f1: 80, dur: 0.3, vol: 0.06 }); },
ice() { noise({ dur: 0.12, vol: 0.12, freq: 4200, q: 3 }); tone({ type: 'triangle', f0: 1900, f1: 1400, dur: 0.08, vol: 0.06 }); },
shuffle() { for (let i = 0; i < 5; i++) noise({ dur: 0.06, vol: 0.06, freq: 1500 + i * 400, delay: i * 0.05 }); },
star(i) { tone({ type: 'triangle', f0: 880 * Math.pow(1.26, i), dur: 0.25, vol: 0.16 }); tone({ type: 'sine', f0: 1760 * Math.pow(1.26, i), dur: 0.2, vol: 0.06, delay: 0.03 }); },
win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone({ type: 'triangle', f0: f, dur: 0.16, vol: 0.13, delay: i * 0.09 })); },
lose() { [392, 330, 262].forEach((f, i) => tone({ type: 'sine', f0: f, f1: f * 0.97, dur: 0.3, vol: 0.13, delay: i * 0.18 })); },
};
export function isDark() {
const t = document.documentElement.dataset.theme;
return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
}
export function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
export function fitCanvas(cv, onResize) {
const g = cv.getContext('2d');
const st = { w: 0, h: 0, d: 1, g };
const fit = () => {
const r = cv.parentElement.getBoundingClientRect();
const d = Math.min(window.devicePixelRatio || 1, 2);
const w = Math.max(50, Math.floor(r.width)), h = Math.max(50, Math.floor(r.height));
if (w === st.w && h === st.h && d === st.d) return;
st.w = w; st.h = h; st.d = d;
cv.width = Math.round(w * d); cv.height = Math.round(h * d);
cv.style.width = w + 'px'; cv.style.height = h + 'px';
onResize && onResize(st);
};
const ro = new ResizeObserver(fit); ro.observe(cv.parentElement); fit();
st.fit = fit; st.stop = () => ro.disconnect();
return st;
}
export const ease = {
out: (t) => 1 - Math.pow(1 - t, 3),
inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
back: (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
bounce: (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; },
};
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const speed = () => (window.__mgSpeed || 1);
export function wait(ms) { return new Promise((r) => setTimeout(r, ms / speed())); }
export function roundRect(g, x, y, w, h, r) {
r = Math.min(r, w / 2, h / 2);
g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
export function shade(hex, k) {
const n = parseInt(hex.slice(1), 16);
let r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
if (k >= 0) { r += (255 - r) * k; gg += (255 - gg) * k; b += (255 - b) * k; } else { r *= 1 + k; gg *= 1 + k; b *= 1 + k; }
return `rgb(${r | 0},${gg | 0},${b | 0})`;
}
export function confetti(n, w, h, r = Math.random) {
const cols = ['#ff5d73', '#ffb933', '#4cc9f0', '#7c5cff', '#2fb67c', '#ff8a5c'];
return Array.from({ length: n }, () => ({ x: r() * w, y: -20 - r() * h * 0.5, vx: (r() - 0.5) * 120, vy: 80 + r() * 160, a: r() * 6, va: (r() - 0.5) * 8, s: 5 + r() * 6, c: cols[Math.floor(r() * cols.length)] }));
}
export function drawConfetti(g, list, dt, h) {
for (const p of list) {
p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.a += p.va * dt;
if (p.y > h + 20) continue;
g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore();
}
}
