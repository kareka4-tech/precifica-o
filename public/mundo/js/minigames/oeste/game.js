// Velho Oeste — cavalgada pela pradaria: pule cercas e cactos, pegue moedas e laceie os bezerros fujões.
// A cada 5 fases tem o Tiro ao Alvo nas garrafas (rápido no gatilho!).
import { msfx, fitCanvas, roundRect, confetti, drawConfetti } from '../common.js';
import { isMuted } from '../../audio.js';

export const TOTAL = 40;
export function levelOf(n) {
  const ch = Math.min(1, Math.floor((n - 1) / 20));
  const alvo = n % 5 === 0;
  return {
    n, ch, alvo,
    dist: 900 + n * 45, // metros até o rancho
    vel: 5.2 + ch * 0.9 + (n % 20) * 0.06,
    obst: Math.min(0.62, 0.28 + n * 0.01),
    bezerros: 3 + Math.floor(n / 4),
    garrafas: 14 + n, // tiro ao alvo
    tempoAlvo: 30,
  };
}

let AC = null;
const ac = () => { if (isMuted()) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch {} return AC; };
function som(f1, f2, dur, tipo = 'square', vol = 0.06) { const a = ac(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = tipo; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur); }
const SFX = { pulo: () => som(300, 700, 0.15), moeda: () => { som(1300, 1900, 0.08); setTimeout(() => som(1800, 2600, 0.08), 60); }, laco: () => som(500, 1200, 0.3, 'triangle', 0.08), bate: () => som(260, 60, 0.3, 'sawtooth', 0.08), vidro: () => { som(2400, 900, 0.12, 'square', 0.05); som(3100, 1500, 0.1, 'triangle', 0.04); } };

export function start(ui, n) {
  const L = levelOf(n);
  const cv = document.createElement('canvas');
  cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;border-radius:14px';
  ui.stage.appendChild(cv);
  const g = L.alvo ? new Alvo(L, ui) : new Cavalgada(L, ui);
  const st = fitCanvas(cv, (s) => g.draw(s)); g.st = st;
  if (L.alvo) {
    ui.hint('Tiro ao alvo! Toque nas garrafas antes que elas sumam. Não acerte os chapéus dos amigos!');
    ui.tools.innerHTML = '';
  } else {
    ui.hint('Toque na tela (ou Espaço) para pular. Quando um bezerro fujão aparecer, use o 🪢 Laço (ou L)!');
    ui.tools.innerHTML = `<div style="display:flex;gap:10px;justify-content:center"><button class="btn" data-a="pulo" style="min-width:110px;min-height:54px;font-size:20px">⤒ Pular</button><button class="btn" data-a="laco" style="min-width:110px;min-height:54px;font-size:20px">🪢 Laço</button></div>`;
  }
  const pd = (e) => { e.preventDefault(); ac(); const r = cv.getBoundingClientRect(); g.toque(e.clientX - r.left, e.clientY - r.top); };
  const kd = (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); ac(); g.pular && g.pular(); } else if (e.code === 'KeyL' || e.code === 'Enter') { e.preventDefault(); ac(); g.laco && g.laco(); } };
  const tb = (e) => { const b = e.target.closest('button'); if (!b || !b.dataset.a) return; e.preventDefault(); ac(); g.started = true; if (b.dataset.a === 'pulo') g.pular(); else g.laco(); };
  cv.addEventListener('pointerdown', pd); window.addEventListener('keydown', kd); ui.tools.addEventListener('pointerdown', tb);
  let raf = 0, alive = true, last = performance.now();
  const loop = (t) => { if (!alive) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; g.update(dt); g.draw(st); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  return { destroy() { alive = false; cancelAnimationFrame(raf); st.stop(); cv.removeEventListener('pointerdown', pd); window.removeEventListener('keydown', kd); ui.tools.removeEventListener('pointerdown', tb); }, get game() { return g; } };
}

function ceu(g, w, h, ch, x0) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, ch ? '#ff9a5a' : '#7cc8ff'); gr.addColorStop(1, ch ? '#ffd8a8' : '#ffe9c2'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = ch ? '#ffefb0' : '#fff6c2'; g.beginPath(); g.arc(w * 0.82, h * 0.18, 34, 0, 7); g.fill();
  // mesas e cânions ao fundo
  g.fillStyle = ch ? '#b8462e' : '#c97b4a';
  for (let i = -1; i < 6; i++) { const x = ((i * 260 - x0 * 0.15) % (w + 260) + w + 260) % (w + 260) - 130, hh = 70 + (i * 37 % 60); g.beginPath(); g.moveTo(x, h * 0.72); g.lineTo(x + 20, h * 0.72 - hh); g.lineTo(x + 150, h * 0.72 - hh); g.lineTo(x + 175, h * 0.72); g.fill(); }
  g.fillStyle = ch ? '#d9734e' : '#e0a060';
  for (let i = -1; i < 9; i++) { const x = ((i * 170 - x0 * 0.35) % (w + 170) + w + 170) % (w + 170) - 85; g.beginPath(); g.ellipse(x, h * 0.74, 120, 30, 0, Math.PI, 0); g.fill(); }
}
function cacto(g, x, y, s = 1) { g.fillStyle = '#3a9d5d'; roundRect(g, x - 8 * s, y - 52 * s, 16 * s, 52 * s, 8 * s); g.fill(); roundRect(g, x - 24 * s, y - 38 * s, 10 * s, 22 * s, 5 * s); g.fill(); roundRect(g, x - 24 * s, y - 22 * s, 20 * s, 8 * s, 4 * s); g.fill(); roundRect(g, x + 14 * s, y - 44 * s, 10 * s, 20 * s, 5 * s); g.fill(); roundRect(g, x + 4 * s, y - 30 * s, 20 * s, 8 * s, 4 * s); g.fill(); }
function cerca(g, x, y) { g.fillStyle = '#8a5a2b'; g.fillRect(x - 22, y - 40, 7, 40); g.fillRect(x + 15, y - 40, 7, 40); g.fillRect(x - 26, y - 34, 52, 7); g.fillRect(x - 26, y - 18, 52, 7); }
function cavalo(g, x, y, fase, pulando) {
  const p = pulando ? 0 : Math.sin(fase) * 6;
  g.fillStyle = '#8b4a24'; roundRect(g, x - 40, y - 52, 70, 30, 14); g.fill(); // corpo
  g.fillStyle = '#6b3618'; for (const [dx, a] of [[-32, p], [-20, -p], [12, -p], [24, p]]) { g.save(); g.translate(x + dx, y - 26); g.rotate(a * 0.06 + (pulando ? (dx < 0 ? 0.6 : -0.6) : 0)); g.fillRect(-4, 0, 8, 28); g.fillStyle = '#2b1a10'; g.fillRect(-5, 24, 10, 6); g.fillStyle = '#6b3618'; g.restore(); }
  g.fillStyle = '#8b4a24'; g.save(); g.translate(x + 26, y - 50); g.rotate(-0.6); roundRect(g, -6, -30, 18, 36, 8); g.fill(); g.restore();
  g.save(); g.translate(x + 42, y - 76); roundRect(g, -10, -8, 28, 16, 8); g.fill(); g.fillStyle = '#2b1a10'; g.beginPath(); g.arc(4, -3, 2.5, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#2b1a10'; g.beginPath(); g.moveTo(x + 24, y - 80); g.quadraticCurveTo(x + 10, y - 70, x + 18, y - 50); g.lineTo(x + 26, y - 56); g.fill(); // crina
  g.beginPath(); g.moveTo(x - 40, y - 46); g.quadraticCurveTo(x - 62, y - 40 + p, x - 58, y - 18); g.lineTo(x - 50, y - 36); g.fill(); // rabo
  // cowgirl (Ariella)
  g.fillStyle = '#ff6f61'; roundRect(g, x - 14, y - 84, 22, 30, 8); g.fill();
  g.fillStyle = '#f2c39b'; g.beginPath(); g.arc(x - 2, y - 94, 11, 0, 7); g.fill();
  g.fillStyle = '#6b3618'; g.beginPath(); g.moveTo(x - 13, y - 92); g.quadraticCurveTo(x - 22, y - 70, x - 12, y - 66); g.lineTo(x - 8, y - 92); g.fill();
  g.fillStyle = '#c98a3c'; g.beginPath(); g.ellipse(x - 2, y - 102, 20, 5, 0, 0, 7); g.fill(); roundRect(g, x - 11, y - 116, 18, 15, 6); g.fill();
  g.fillStyle = '#3b2a4a'; g.beginPath(); g.arc(x + 3, y - 95, 1.8, 0, 7); g.fill();
}
function bezerro(g, x, y, fase, preso) {
  const p = Math.sin(fase) * 4; g.fillStyle = '#fff'; roundRect(g, x - 24, y - 34, 44, 22, 10); g.fill();
  g.fillStyle = '#3b2a1a'; g.beginPath(); g.arc(x - 8, y - 26, 6, 0, 7); g.arc(x + 10, y - 22, 5, 0, 7); g.fill();
  for (const dx of [-18, -8, 6, 14]) { g.fillStyle = '#e8e0d6'; g.fillRect(x + dx, y - 14, 5, 14 + (dx % 2 ? p : -p) * 0.4); }
  g.fillStyle = '#fff'; roundRect(g, x + 14, y - 46, 18, 16, 7); g.fill(); g.fillStyle = '#ffb3c0'; roundRect(g, x + 24, y - 38, 10, 8, 4); g.fill();
  g.fillStyle = '#3b2a4a'; g.beginPath(); g.arc(x + 22, y - 41, 1.8, 0, 7); g.fill();
  if (preso) { g.strokeStyle = '#c98a3c'; g.lineWidth = 3; g.beginPath(); g.ellipse(x + 18, y - 32, 12, 6, 0, 0, 7); g.stroke(); }
}

class Cavalgada {
  constructor(L, ui) {
    this.L = L; this.ui = ui; this.started = false; this.over = false; this.x = 0; this.vy = 0; this.y = 0; this.fase = 0;
    this.obs = []; this.moedas = []; this.bez = []; this.part = []; this.prox = 3; this.proxB = 6; this.lacos = 0; this.moedasN = 0; this.vidas = 3; this.inv = 0; this.lacoAnim = null; this.conf = null;
    this.bezFaltam = L.bezerros; this.fim = L.dist * 8; this.info();
  }
  info() { this.ui.info(`<div style="display:flex;flex-wrap:wrap;gap:4px 16px"><span>🐎 <b>${Math.min(100, Math.round((this.x / this.fim) * 100))}%</b> até o rancho</span><span>🪢 ${this.lacos}/${this.L.bezerros} bezerros</span><span>🪙 ${this.moedasN}</span><span>${'❤️'.repeat(this.vidas)}</span></div>`); }
  toque() { this.started = true; this.pular(); }
  pular() { this.started = true; if (this.over) return; if (this.y === 0) { this.vy = -620; SFX.pulo(); } }
  laco() {
    this.started = true; if (this.over || this.lacoAnim) return;
    SFX.laco(); this.lacoAnim = { t: 0.45 };
    const alvo = this.bez.find((b) => !b.preso && b.x - this.x > 40 && b.x - this.x < 330);
    if (alvo) { alvo.preso = true; this.lacos++; msfx.pop(3); this.part.push({ x: alvo.x - this.x, txt: 'Laçou! 🤠', t: 1.2 }); }
    else this.part.push({ x: 160, txt: 'Errou o laço', t: 0.8 });
    this.info();
  }
  update(dt) {
    if (!this.started || this.over) return;
    const v = this.L.vel * 60; this.x += v * dt; this.fase += dt * 14;
    this.vy += 1700 * dt; this.y = Math.min(0, this.y + this.vy * dt); if (this.y === 0) this.vy = 0;
    if (this.inv) this.inv = Math.max(0, this.inv - dt);
    if (this.lacoAnim && (this.lacoAnim.t -= dt) <= 0) this.lacoAnim = null;
    const m = this.x / 60;
    if (m > this.prox) { this.prox = m + 5 + Math.random() * 6; if (Math.random() < this.L.obst) this.obs.push({ x: this.x + 900, tipo: Math.random() < 0.5 ? 'cacto' : 'cerca' }); else { const n = 3 + Math.floor(Math.random() * 3), alto = Math.random() < 0.5; for (let i = 0; i < n; i++) this.moedas.push({ x: this.x + 900 + i * 40, y: alto ? -110 : -30 }); } }
    if (m > this.proxB && this.bezFaltam > 0 && m < this.fim / 60 - 6) { this.proxB = m + 10 + Math.random() * 8; this.bezFaltam--; this.bez.push({ x: this.x + 950, preso: false }); }
    for (const b of this.bez) if (!b.preso) b.x += v * 0.35 * dt; else b.x += v * dt * 0.98;
    for (const o of this.obs) if (!o.hit && Math.abs(o.x - (this.x + 140)) < 34 && this.y > -46) {
      o.hit = true; if (!this.inv) { this.vidas--; this.inv = 1.2; SFX.bate(); msfx.lose(); this.info(); if (this.vidas <= 0) return this.finish(false); }
    }
    for (const c of this.moedas) if (!c.pego && Math.abs(c.x - (this.x + 150)) < 30 && Math.abs(c.y - (this.y - 60)) < 46) { c.pego = true; this.moedasN++; SFX.moeda(); this.info(); }
    this.obs = this.obs.filter((o) => o.x > this.x - 200); this.moedas = this.moedas.filter((c) => !c.pego && c.x > this.x - 100); this.bez = this.bez.filter((b) => b.x > this.x - 200);
    this.part = this.part.filter((p) => (p.t -= dt) > 0);
    if ((this._k = (this._k || 0) + 1) % 15 === 0) this.info();
    if (this.x >= this.fim) this.finish(true);
  }
  finish(won) {
    if (this.over) return; this.over = true; this.info();
    if (won) {
      const pct = this.lacos / this.L.bezerros, stars = pct >= 1 && this.vidas === 3 ? 3 : pct >= 0.6 ? 2 : 1;
      this.conf = confetti(70, this.st ? this.st.w : 400, this.st ? this.st.h : 300);
      setTimeout(() => this.ui.win({ stars, detail: `Chegou no rancho! Laçou <b>${this.lacos}</b> de ${this.L.bezerros} bezerros e pegou ${this.moedasN} moedas. 🤠` }), 800);
    } else setTimeout(() => this.ui.lose('O cavalo tropeçou 3 vezes! Pule as cercas e os cactos tocando na tela.'), 600);
  }
  draw(st) {
    if (!st || !st.w) return; const g = st.g, w = st.w, h = st.h; g.setTransform(st.d, 0, 0, st.d, 0, 0);
    ceu(g, w, h, this.L.ch, this.x); const chao = h * 0.84;
    g.fillStyle = this.L.ch ? '#c9733f' : '#d9a066'; g.fillRect(0, h * 0.74, w, h); g.fillStyle = this.L.ch ? '#a85a2e' : '#c48a50';
    for (let i = 0; i < 30; i++) { const x = ((i * 97 - this.x) % w + w) % w; g.fillRect(x, chao + 8 + (i % 3) * 10, 18, 3); }
    const sx = (wx) => wx - this.x + 140; // posição na tela
    for (const c of this.moedas) { const x = sx(c.x); g.fillStyle = '#ffc531'; g.beginPath(); g.ellipse(x, chao + c.y, 9 * Math.abs(Math.cos(this.fase * 0.3 + c.x)) + 2, 11, 0, 0, 7); g.fill(); g.strokeStyle = '#b8860b'; g.lineWidth = 2; g.stroke(); }
    for (const o of this.obs) { const x = sx(o.x); if (o.tipo === 'cacto') cacto(g, x, chao); else cerca(g, x, chao); }
    for (const b of this.bez) bezerro(g, sx(b.x), chao, this.fase * 1.2, b.preso);
    if (!(this.inv && Math.floor(this.inv * 10) % 2)) cavalo(g, 140, chao + this.y, this.fase, this.y < 0);
    if (this.lacoAnim) { const k = 1 - this.lacoAnim.t / 0.45; g.strokeStyle = '#c98a3c'; g.lineWidth = 3; g.beginPath(); g.moveTo(150, chao + this.y - 90); g.quadraticCurveTo(150 + 150 * k, chao - 170, 150 + 300 * k, chao - 40); g.stroke(); g.beginPath(); g.ellipse(150 + 300 * k, chao - 40, 16, 8, 0, 0, 7); g.stroke(); }
    for (const p of this.part) { g.globalAlpha = Math.min(1, p.t * 2); g.fillStyle = '#3b2a4a'; g.font = '900 20px sans-serif'; g.textAlign = 'center'; g.fillText(p.txt, Math.max(80, Math.min(w - 80, p.x + 140)), chao - 150 - (1 - p.t) * 30); }
    g.globalAlpha = 1;
    const prog = Math.min(1, this.x / this.fim); g.fillStyle = 'rgba(59,42,74,.35)'; roundRect(g, w * 0.2, 12, w * 0.6, 10, 5); g.fill(); g.fillStyle = '#ff6f61'; roundRect(g, w * 0.2, 12, w * 0.6 * prog, 10, 5); g.fill(); g.font = '18px sans-serif'; g.fillText('🏠', w * 0.8 + 14, 24);
    if (!this.started) this.banner(g, w, h, `Fase ${this.L.n} · Cavalgada até o rancho`, 'Toque para começar · ⤒ pula · 🪢 laça o bezerro');
    if (this.conf) drawConfetti(g, this.conf, 0.016, h);
  }
  banner(g, w, h, a, b) { const bw = Math.min(w * 0.9, 500), x = (w - bw) / 2, y = h * 0.3; g.fillStyle = 'rgba(255,253,246,.95)'; roundRect(g, x, y, bw, 80, 18); g.fill(); g.fillStyle = '#3b2a4a'; g.textAlign = 'center'; g.font = '900 19px sans-serif'; g.fillText(a, w / 2, y + 34, bw - 20); g.font = '600 14px sans-serif'; g.fillStyle = '#6a4f80'; g.fillText(b, w / 2, y + 60, bw - 20); }
}

class Alvo {
  constructor(L, ui) { this.L = L; this.ui = ui; this.started = false; this.over = false; this.t = 0; this.alvos = []; this.acertos = 0; this.erros = 0; this.prox = 0.5; this.saiu = 0; this.part = []; this.conf = null; this.info(); }
  info() { this.ui.info(`<div style="display:flex;flex-wrap:wrap;gap:4px 16px"><span>🍾 <b>${this.acertos}</b>/${this.L.garrafas} garrafas</span><span>⏱ ${Math.max(0, Math.ceil(this.L.tempoAlvo - this.t))}s</span><span>meta ${Math.ceil(this.L.garrafas * 0.6)}</span></div>`); }
  toque(x, y) {
    if (!this.started) { this.started = true; return; } if (this.over) return;
    for (let i = this.alvos.length - 1; i >= 0; i--) { const a = this.alvos[i]; if (Math.hypot(a.x - x, a.y - 30 - y) < 38) {
      this.alvos.splice(i, 1);
      if (a.chapeu) { this.erros++; msfx.lose(); this.part.push({ x: a.x, y: a.y, txt: 'Ops! Chapéu do amigo', t: 1 }); }
      else { this.acertos++; SFX.vidro(); for (let k = 0; k < 10; k++) this.part.push({ x: a.x, y: a.y - 30, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 300, t: 0.8, caco: true }); }
      this.info(); return; } }
  }
  update(dt) {
    if (!this.started || this.over) return; this.t += dt;
    if ((this.prox -= dt) <= 0 && this.saiu < this.L.garrafas + 6) {
      const st = this.st; if (!st) return; const w = st.w, h = st.h, chapeu = Math.random() < 0.18;
      const linhas = [h * 0.42, h * 0.62, h * 0.82]; this.alvos.push({ x: 50 + Math.random() * (w - 100), y: linhas[Math.floor(Math.random() * 3)], vida: Math.max(1.1, 2.4 - this.L.n * 0.03), chapeu, c: ['#2fb67c', '#8b4a24', '#3fa7ff'][Math.floor(Math.random() * 3)] });
      if (!chapeu) this.saiu++; this.prox = Math.max(0.35, 0.9 - this.L.n * 0.012);
    }
    for (const a of this.alvos) a.vida -= dt; this.alvos = this.alvos.filter((a) => a.vida > 0);
    for (const p of this.part) { p.t -= dt; if (p.caco) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; } } this.part = this.part.filter((p) => p.t > 0);
    if ((this._k = (this._k || 0) + 1) % 15 === 0) this.info();
    if (this.t >= this.L.tempoAlvo || (this.saiu >= this.L.garrafas + 6 && !this.alvos.length)) this.finish();
  }
  finish() {
    this.over = true; const meta = Math.ceil(this.L.garrafas * 0.6);
    if (this.acertos >= meta) { const stars = this.acertos >= this.L.garrafas && !this.erros ? 3 : this.acertos >= this.L.garrafas * 0.8 ? 2 : 1; this.conf = confetti(70, this.st.w, this.st.h); setTimeout(() => this.ui.win({ stars, detail: `Rápida no gatilho! <b>${this.acertos}</b> garrafas${this.erros ? ` (e ${this.erros} chapéu${this.erros > 1 ? 's' : ''} sem querer 😅)` : ''}.` }), 800); }
    else setTimeout(() => this.ui.lose(`Você acertou ${this.acertos} garrafas, faltaram ${meta - this.acertos}. Toque assim que elas aparecerem!`), 500);
  }
  draw(st) {
    if (!st || !st.w) return; const g = st.g, w = st.w, h = st.h; g.setTransform(st.d, 0, 0, st.d, 0, 0);
    ceu(g, w, h, this.L.ch, this.t * 20);
    g.fillStyle = '#d9a066'; g.fillRect(0, h * 0.74, w, h);
    for (const y of [h * 0.42, h * 0.62, h * 0.82]) { g.fillStyle = '#8a5a2b'; g.fillRect(0, y, w, 10); for (let x = 20; x < w; x += 120) g.fillRect(x, y, 10, 40); }
    for (const a of this.alvos) {
      const s = Math.min(1, (a.vida > 0.2 ? 1 : a.vida * 5)); g.save(); g.translate(a.x, a.y); g.scale(s, s);
      if (a.chapeu) { g.fillStyle = '#c98a3c'; g.beginPath(); g.ellipse(0, -8, 30, 8, 0, 0, 7); g.fill(); roundRect(g, -16, -32, 32, 26, 10); g.fill(); g.fillStyle = '#ff6f61'; g.fillRect(-16, -14, 32, 5); }
      else { g.fillStyle = a.c; roundRect(g, -10, -44, 20, 44, 6); g.fill(); g.fillRect(-4, -60, 8, 18); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(-6, -38, 4, 28); g.fillStyle = '#fff3d1'; g.fillRect(-10, -28, 20, 10); }
      g.restore();
    }
    for (const p of this.part) { g.globalAlpha = Math.min(1, p.t * 2); if (p.caco) { g.fillStyle = '#bfe8ff'; g.fillRect(p.x, p.y, 5, 5); } else { g.fillStyle = '#3b2a4a'; g.font = '900 18px sans-serif'; g.textAlign = 'center'; g.fillText(p.txt, p.x, p.y - 60); } }
    g.globalAlpha = 1;
    if (!this.started) this.banner(g, w, h, `Fase ${this.L.n} · Tiro ao alvo 🍾`, 'Toque para começar · acerte as garrafas, não os chapéus!');
    if (this.conf) drawConfetti(g, this.conf, 0.016, h);
  }
  banner(g, w, h, a, b) { Cavalgada.prototype.banner.call(this, g, w, h, a, b); }
}
