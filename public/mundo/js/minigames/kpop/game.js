// Palco Estrela — jogo de ritmo no mundo do K-pop (grupo original "LUMI").
// As notas descem em 4 trilhas; toque na trilha (ou D F J K) quando a nota chegar na linha.
import { msfx, fitCanvas, isDark, roundRect, confetti, drawConfetti, clamp } from '../common.js';
import { isMuted } from '../../audio.js';

export const TOTAL = 40;
const LANES = ['#ff4f9a', '#a764ff', '#3fa7ff', '#ffc531'];
const KEYS = { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
const SONGS = [
  'Brilho de Neon', 'Coração em Seul', 'Luz da Lua', 'Dança das Estrelas', 'Sonho Rosa', 'Eco do Palco', 'Céu de Purpurina', 'Melodia Fofa',
  'Batida Mágica', 'Asas de Cristal', 'Noite Doce', 'Arco-íris Pop', 'Sorriso Lumi', 'Fogos no Palco', 'Pulo do Gato', 'Coreô Perfeita',
  'Juntas pra Sempre', 'Fã Número 1', 'Encore!', 'Grande Final',
];
const MEMBROS = [['Mina', '#ff4f9a'], ['Yuna', '#a764ff'], ['Sora', '#3fa7ff'], ['Lia', '#ffc531']];

export function levelOf(n) {
  const ch = Math.min(1, Math.floor((n - 1) / 20)), k = (n - 1) % 20;
  return {
    n, ch, song: SONGS[k], bpm: 92 + n * 2.2, beats: 48 + Math.min(40, n * 2),
    dens: Math.min(0.92, 0.42 + n * 0.012), // chance de nota em cada tempo
    dupla: n >= 8 ? Math.min(0.28, (n - 6) * 0.012) : 0, // notas duplas
    meio: n >= 12, // notas no contratempo
    speed: 0.9 + ch * 0.25 + k * 0.012, // tela por segundo
    goal: Math.min(85, 60 + Math.round(n * 0.6)), // % de acerto para passar
  };
}

// som próprio (bateria + baixo + melodia), sem depender de música de fora
let AC = null, OUT = null;
const dest = (a) => OUT || a.destination;
const ac = () => { if (isMuted()) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch {} return AC; };
function nota(f, t, dur, tipo = 'triangle', vol = 0.12) {
  const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest(a)); o.start(t); o.stop(t + dur + 0.02);
}
function bumbo(t) { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(g); g.connect(dest(a)); o.start(t); o.stop(t + 0.2); }
function caixa(t, vol = 0.18) { const a = ac(); if (!a) return; const n = a.sampleRate * 0.12, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(dest(a)); s.start(t); }
const ESC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5]; // pentatônica
const ACORDES = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]];

export function start(ui, n) {
  const L = levelOf(n);
  const cv = document.createElement('canvas');
  cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;border-radius:14px';
  ui.stage.appendChild(cv);
  ui.hint('Toque na trilha (ou D F J K) quando a nota chegar na linha brilhante. Faça combos!');
  const g = new Show(L, ui);
  const st = fitCanvas(cv, (s) => g.draw(s)); g.st = st;
  const hitAt = (x) => { if (!st.w) return; g.hit(clamp(Math.floor((x - g.ox) / g.lw), 0, 3)); };
  const pd = (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(); g.begin(); hitAt(e.clientX - r.left); };
  const kd = (e) => { if (e.code in KEYS) { e.preventDefault(); g.begin(); g.hit(KEYS[e.code]); } else if (e.code === 'Space') { e.preventDefault(); g.begin(); } };
  cv.addEventListener('pointerdown', pd); window.addEventListener('keydown', kd);
  ui.tools.innerHTML = `<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">${LANES.map((c, i) => `<button class="btn" data-l="${i}" style="min-width:64px;min-height:52px;background:${c};color:#fff;border:0;font-size:20px">${'DFJK'[i]}</button>`).join('')}</div>`;
  const tb = (e) => { const b = e.target.closest('button'); if (b && b.dataset.l) { e.preventDefault(); g.begin(); g.hit(+b.dataset.l); } };
  ui.tools.addEventListener('pointerdown', tb);
  let raf = 0, alive = true;
  const loop = () => { if (!alive) return; g.update(); g.draw(st); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  return { destroy() { alive = false; cancelAnimationFrame(raf); st.stop(); g.stopSom(); window.removeEventListener('keydown', kd); ui.tools.removeEventListener('pointerdown', tb); }, get game() { return g; } };
}

class Show {
  constructor(L, ui) {
    this.L = L; this.ui = ui; this.started = false; this.over = false; this.t0 = 0;
    this.spb = 60 / L.bpm; this.notes = []; this.fx = []; this.score = 0; this.combo = 0; this.maxCombo = 0;
    this.ok = 0; this.perf = 0; this.miss = 0; this.flash = [0, 0, 0, 0]; this.conf = null; this.timers = [];
    let s = 1234 + L.n * 77; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    let last = 1;
    for (let b = 4; b < L.beats; b++) {
      const tempos = L.meio && b % 4 === 3 ? [b, b + 0.5] : [b];
      for (const tb of tempos) {
        if (rnd() > L.dens) continue;
        let lane = (last + 1 + Math.floor(rnd() * 3)) % 4; last = lane;
        this.notes.push({ t: tb * this.spb, lane, st: 0 });
        if (rnd() < L.dupla) this.notes.push({ t: tb * this.spb, lane: (lane + 2) % 4, st: 0 });
      }
    }
    this.total = this.notes.length; this.dur = L.beats * this.spb + 1.5;
    this.info();
  }
  now() { return this.started ? performance.now() / 1000 - this.t0 : -99; }
  begin() {
    if (this.started || this.over) return; const a = ac(); this.started = true; this.t0 = performance.now() / 1000 + 0.6;
    if (!a) return; const base = a.currentTime + 0.6; // relógio do som alinhado com o do jogo
    try { if (OUT) OUT.disconnect(); } catch {} OUT = a.createGain(); OUT.connect(a.destination);
    // agenda a música inteira
    for (let b = 0; b < this.L.beats + 2; b++) {
      const t = base + b * this.spb;
      bumbo(t); if (b % 2) caixa(t);
      caixa(t + this.spb / 2, 0.05);
      const ac4 = ACORDES[Math.floor(b / 4) % 4]; if (b % 4 === 0) ac4.forEach((f) => nota(f, t, this.spb * 3.6, 'sine', 0.05));
      nota(ac4[0] / 2, t, this.spb * 0.9, 'triangle', 0.1);
    }
    for (const nt of this.notes) nota(ESC[(nt.lane + Math.floor(nt.t / this.spb)) % ESC.length], base + nt.t, 0.18, 'square', 0.035);
  }
  stopSom() { try { if (OUT) OUT.disconnect(); } catch {} OUT = null; }
  hit(lane) {
    if (!this.started || this.over) return;
    this.flash[lane] = 1;
    const t = this.now(); let best = null, bd = 9;
    for (const nt of this.notes) if (!nt.st && nt.lane === lane) { const d = Math.abs(nt.t - t); if (d < bd) { bd = d; best = nt; } }
    if (!best || bd > 0.2) { this.combo = 0; return; }
    best.st = bd < 0.07 ? 2 : 1;
    if (best.st === 2) { this.perf++; this.score += 300 + this.combo * 5; this.fx.push({ lane, txt: 'Perfeito!', t: 1, c: '#fff' }); }
    else { this.ok++; this.score += 120 + this.combo * 3; this.fx.push({ lane, txt: 'Bom!', t: 1, c: '#ffe7a3' }); }
    this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo);
    if (this.combo % 10 === 0) { msfx.pop(4); this.fx.push({ lane: 1.5, txt: `${this.combo} combo!`, t: 1.4, c: '#ffc531', big: true }); }
    this.info();
  }
  acc() { const feitos = this.perf + this.ok + this.miss; return feitos ? Math.round(((this.perf + this.ok * 0.7) / Math.max(1, this.total)) * 100) : 0; }
  info() { this.ui.info(`<div style="display:flex;flex-wrap:wrap;gap:4px 16px;align-items:baseline"><span>🎤 <b>${this.L.song}</b></span><span><b style="font-size:22px">${this.score}</b> pts</span><span>combo ${this.combo}</span><span>acerto ${this.acc()}% · meta ${this.L.goal}%</span></div>`); }
  update() {
    if (!this.started || this.over) return;
    const t = this.now();
    for (const nt of this.notes) if (!nt.st && t - nt.t > 0.2) { nt.st = -1; this.miss++; this.combo = 0; this.fx.push({ lane: nt.lane, txt: 'Errou', t: 0.8, c: '#ff8aa0' }); }
    this.flash = this.flash.map((f) => Math.max(0, f - 0.08)); this.fx = this.fx.filter((f) => (f.t -= 0.02) > 0);
    if ((this._k = (this._k || 0) + 1) % 10 === 0) this.info();
    if (t > this.dur) this.finish();
  }
  finish() {
    this.over = true; const a = this.acc(); this.info();
    if (a >= this.L.goal) {
      const stars = a >= this.L.goal + 12 ? 3 : a >= this.L.goal + 6 ? 2 : 1;
      this.conf = confetti(90, this.st ? this.st.w : 400, this.st ? this.st.h : 300);
      setTimeout(() => this.ui.win({ stars, detail: `Show incrível! <b>${a}%</b> de acerto, ${this.perf} perfeitos e combo de ${this.maxCombo}. A plateia pediu bis! 🎉` }), 900);
    } else setTimeout(() => this.ui.lose(`Você acertou ${a}% (meta ${this.L.goal}%). Olhe a linha brilhante e toque no ritmo da batida!`), 600);
  }
  draw(st) {
    if (!st || !st.w) return;
    const g = st.g, w = st.w, h = st.h, dark = isDark(); void dark;
    g.setTransform(st.d, 0, 0, st.d, 0, 0);
    const t = this.now(), beat = this.started ? (t / this.spb) : performance.now() / 600;
    // palco
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, this.L.ch ? '#120a2e' : '#2b0f45'); bg.addColorStop(1, '#4a1667'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { // holofotes
      const x = w * (0.1 + i * 0.16), ang = Math.sin(beat * 0.5 + i) * 0.35;
      g.save(); g.translate(x, 0); g.rotate(ang); const gr = g.createLinearGradient(0, 0, 0, h * 0.9); gr.addColorStop(0, LANES[i % 4] + '88'); gr.addColorStop(1, 'transparent');
      g.fillStyle = gr; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.lineTo(70, h * 0.9); g.lineTo(-70, h * 0.9); g.fill(); g.restore();
    }
    // integrantes dançando (silhuetas originais)
    const pulo = Math.abs(Math.sin(beat * Math.PI)) * 8;
    MEMBROS.forEach(([nome, cor], i) => {
      const x = w * (0.2 + i * 0.2), y = h * 0.34 - (i % 2 ? pulo : 8 - pulo);
      g.fillStyle = cor; roundRect(g, x - 14, y - 6, 28, 38, 12); g.fill();
      g.fillStyle = '#ffe0c7'; g.beginPath(); g.arc(x, y - 18, 13, 0, 7); g.fill();
      g.fillStyle = '#2b1a3a'; g.beginPath(); g.arc(x, y - 22, 14, Math.PI, 0); g.fill(); g.fillRect(x - 14, y - 22, 6, 22);
      g.strokeStyle = cor; g.lineWidth = 6; g.lineCap = 'round'; const br = Math.sin(beat * Math.PI + i) * 0.9;
      g.beginPath(); g.moveTo(x - 12, y); g.lineTo(x - 26, y - 14 - br * 10); g.moveTo(x + 12, y); g.lineTo(x + 26, y - 14 + br * 10); g.stroke();
      g.fillStyle = '#fff'; g.font = '800 12px sans-serif'; g.textAlign = 'center'; g.fillText(nome, x, y + 48);
    });
    g.fillStyle = '#fff'; g.font = `900 ${Math.min(26, w / 18)}px sans-serif`; g.textAlign = 'center'; g.fillText('✨ LUMI ✨', w / 2, 30);
    // trilhas
    const lw = Math.min(110, w / 4.6), ox = (w - lw * 4) / 2, top = h * 0.46, linha = h - 70; this.lw = lw; this.ox = ox;
    g.fillStyle = 'rgba(0,0,0,.35)'; roundRect(g, ox - 6, top, lw * 4 + 12, h - top - 8, 14); g.fill();
    for (let i = 0; i < 4; i++) {
      g.fillStyle = `rgba(255,255,255,${0.04 + this.flash[i] * 0.25})`; g.fillRect(ox + i * lw + 2, top, lw - 4, h - top - 14);
      g.strokeStyle = LANES[i]; g.lineWidth = 4; g.beginPath(); g.arc(ox + i * lw + lw / 2, linha, lw * 0.32, 0, 7); g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(ox, linha - 2, lw * 4, 4);
    const pxs = (h - top) * this.L.speed; // pixels por segundo
    for (const nt of this.notes) {
      if (nt.st > 0) continue; const y = linha - (nt.t - t) * pxs; if (y < top - 20 || y > h + 30) continue;
      const x = ox + nt.lane * lw + lw / 2, r = lw * 0.3;
      g.globalAlpha = nt.st < 0 ? 0.3 : 1; g.fillStyle = LANES[nt.lane]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.25 : r * 0.55; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); g.globalAlpha = 1;
    }
    for (const f of this.fx) { g.globalAlpha = Math.min(1, f.t * 2); g.fillStyle = f.c; g.font = `900 ${f.big ? 30 : 18}px sans-serif`; g.textAlign = 'center'; g.fillText(f.txt, ox + f.lane * lw + lw / 2, linha - 50 - (1 - f.t) * 40); }
    g.globalAlpha = 1;
    if (!this.started) this.banner(g, w, h, `Música ${this.L.n}: ${this.L.song}`, 'Toque em qualquer trilha para o show começar');
    else if (t < 0) this.banner(g, w, h, 'Prontas?', '3… 2… 1…');
    if (this.conf) drawConfetti(g, this.conf, 0.016, h);
  }
  banner(g, w, h, a, b) {
    const bw = Math.min(w * 0.9, 480), bh = 80, x = (w - bw) / 2, y = h * 0.5;
    g.fillStyle = 'rgba(255,255,255,.94)'; roundRect(g, x, y, bw, bh, 18); g.fill();
    g.fillStyle = '#3b2a4a'; g.textAlign = 'center'; g.font = '900 19px sans-serif'; g.fillText(a, w / 2, y + 34, bw - 20);
    g.font = '600 14px sans-serif'; g.fillStyle = '#6a4f80'; g.fillText(b, w / 2, y + 60, bw - 20);
  }
}
