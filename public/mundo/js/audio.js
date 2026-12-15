let ctx = null;
let master = null;
let muted = false;
try { muted = localStorage.getItem('mda_mute') === '1'; } catch {}
function ac() {
if (!ctx) {
const C = window.AudioContext || window.webkitAudioContext;
if (!C) return null;
ctx = new C();
master = ctx.createGain();
master.gain.value = muted ? 0 : 0.5;
master.connect(ctx.destination);
}
if (ctx.state === 'suspended') ctx.resume();
return ctx;
}
export function unlock() { ac(); }
export function isMuted() { return muted; }
export function setMuted(m) {
muted = m;
try { localStorage.setItem('mda_mute', m ? '1' : '0'); } catch {}
if (master) master.gain.value = m ? 0 : 0.5;
}
function tone({ type = 'square', f0 = 440, f1 = f0, dur = 0.12, vol = 0.25, delay = 0, attack = 0.005 }) {
const a = ac(); if (!a || muted) return;
const t = a.currentTime + delay;
const o = a.createOscillator();
const g = a.createGain();
o.type = type;
o.frequency.setValueAtTime(f0, t);
o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
g.gain.setValueAtTime(0.0001, t);
g.gain.exponentialRampToValueAtTime(vol, t + attack);
g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
o.connect(g); g.connect(master);
o.start(t); o.stop(t + dur + 0.02);
}
function noise({ dur = 0.15, vol = 0.2, delay = 0, freq = 1200 }) {
const a = ac(); if (!a || muted) return;
const t = a.currentTime + delay;
const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
const d = buf.getChannelData(0);
for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
const s = a.createBufferSource(); s.buffer = buf;
const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
const g = a.createGain(); g.gain.value = vol;
s.connect(f); f.connect(g); g.connect(master);
s.start(t);
}
export const sfx = {
jump() { tone({ type: 'square', f0: 330, f1: 660, dur: 0.14, vol: 0.12 }); },
coin() { tone({ type: 'triangle', f0: 1046, dur: 0.07, vol: 0.2 }); tone({ type: 'triangle', f0: 1568, dur: 0.12, vol: 0.18, delay: 0.06 }); },
clue() { [523, 659, 784, 1046].forEach((f, i) => tone({ type: 'sine', f0: f, dur: 0.22, vol: 0.22, delay: i * 0.08 })); },
spring() { tone({ type: 'sine', f0: 200, f1: 900, dur: 0.3, vol: 0.25 }); },
stomp() { tone({ type: 'triangle', f0: 600, f1: 180, dur: 0.18, vol: 0.25 }); tone({ type: 'sine', f0: 900, f1: 1200, dur: 0.2, vol: 0.08, delay: 0.15 }); },
bump() { tone({ type: 'sawtooth', f0: 220, f1: 120, dur: 0.2, vol: 0.12 }); },
fall() { tone({ type: 'sine', f0: 700, f1: 120, dur: 0.6, vol: 0.18 }); },
checkpoint() { [392, 523, 659].forEach((f, i) => tone({ type: 'square', f0: f, dur: 0.1, vol: 0.12, delay: i * 0.07 })); },
land() { noise({ dur: 0.06, vol: 0.08, freq: 500 }); },
wrong() { tone({ type: 'square', f0: 200, f1: 150, dur: 0.25, vol: 0.12 }); },
click() { tone({ type: 'triangle', f0: 880, dur: 0.05, vol: 0.12 }); },
bell() { [0, 0.5, 1].forEach((d) => { tone({ type: 'sine', f0: 880, f1: 870, dur: 1.2, vol: 0.25, delay: d }); tone({ type: 'sine', f0: 1320, f1: 1310, dur: 0.9, vol: 0.1, delay: d }); }); },
win() { [523, 659, 784, 659, 784, 1046].forEach((f, i) => tone({ type: 'square', f0: f, dur: 0.16, vol: 0.13, delay: i * 0.11 })); noise({ dur: 0.4, vol: 0.06, delay: 0.66, freq: 3000 }); },
};
export function audioOut() { const a = ac(); return a ? { ctx: a, out: master } : null; }
