// Pinta Mundo — saia do seu cantinho, desenhe um caminho e volte para pintar tudo o que cercou.
// Quem encostar no seu rastro enquanto você está fora te derruba (e você pode derrubar os robôs também!).
import { msfx, fitCanvas, isDark, roundRect, shade, confetti, drawConfetti, clamp } from '../common.js';

export const TOTAL = 60;
let COLS = 44, ROWS = 28; // vira em pé no celular
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const PLAYER = { name: 'Você', color: '#ff4f9a', face: '#fff' };
const BOTS = [
  { name: 'Bolinha', color: '#3fa7ff' }, { name: 'Limão', color: '#58c75a' }, { name: 'Laranjinha', color: '#ff9a2e' },
  { name: 'Uva', color: '#8e5cf7' }, { name: 'Jujuba', color: '#2ec4b6' }, { name: 'Mel', color: '#ffc531' },
];
const THEMES = [
  { name: 'Campinho', bg: ['#e9f7df', '#dcefcf'], dark: ['#1d2a1f', '#223225'] },
  { name: 'Praia do Sol', bg: ['#fff3d6', '#fbe7bd'], dark: ['#2a2518', '#302a1c'] },
  { name: 'Itabirinha', bg: ['#eef0f7', '#e1e5f0'], dark: ['#1c1f2b', '#222636'] },
];

export function levelOf(n) {
  const ch = Math.min(2, Math.floor((n - 1) / 20)), k = (n - 1) % 20;
  return {
    n, theme: THEMES[ch],
    bots: Math.min(6, 1 + Math.floor((n - 1) / 5)),
    goal: Math.min(60, 22 + Math.round(n * 0.65)), // % do mapa para passar
    time: n <= 3 ? 75 : 90,
    botSpeed: 3.4 + ch * 0.5 + k * 0.03, // casas por segundo
    hunt: Math.min(0.85, 0.15 + n * 0.012), // vontade do robô de ir atrás do seu rastro
    lives: 3,
  };
}

export function start(ui, n) {
  const L = levelOf(n);
  const cv = document.createElement('canvas');
  cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;border-radius:14px';
  ui.stage.appendChild(cv);
  const r0 = ui.stage.getBoundingClientRect();
  if (r0.height > r0.width * 1.1) { COLS = 26; ROWS = 40; } else { COLS = 44; ROWS = 28; }
  ui.hint('Arraste o dedo (ou use as setas) para andar. Saia do seu cantinho, faça uma volta e retorne para pintar!');
  const g = new Game(L, ui);
  const st = fitCanvas(cv, (s) => g.draw(s));
  g.st = st;

  // controles: deslizar o dedo, setas/WASD
  let sx = 0, sy = 0, down = false;
  const pd = (e) => { down = true; sx = e.clientX; sy = e.clientY; cv.setPointerCapture?.(e.pointerId); g.started = true; };
  const pm = (e) => {
    if (!down) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.hypot(dx, dy) < 18) return;
    g.turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    sx = e.clientX; sy = e.clientY;
  };
  const pu = () => { down = false; };
  const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  const kd = (e) => { const d = KEYS[e.code]; if (d) { e.preventDefault(); g.started = true; g.turn(d); } else if (e.code === 'Space' || e.code === 'KeyP') { e.preventDefault(); g.paused = !g.paused; } };
  cv.addEventListener('pointerdown', pd); cv.addEventListener('pointermove', pm);
  cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu);
  window.addEventListener('keydown', kd);

  // botões de toque grandes (setas) para quem prefere apertar
  ui.tools.innerHTML = `<div class="pm-pad" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
    ${['left', 'up', 'down', 'right'].map((d) => `<button class="btn" data-d="${d}" style="min-width:56px;min-height:48px;font-size:22px" aria-label="${d}">${{ left: '◀', up: '▲', down: '▼', right: '▶' }[d]}</button>`).join('')}
    <button class="btn" data-p style="min-height:48px">⏸ Pausa</button></div>`;
  const tb = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) { g.started = true; g.turn(b.dataset.d); } else if ('p' in b.dataset) { g.paused = !g.paused; b.textContent = g.paused ? '▶ Voltar' : '⏸ Pausa'; } };
  ui.tools.addEventListener('pointerdown', tb);

  let last = performance.now(), raf = 0, alive = true;
  const loop = (t) => {
    if (!alive) return;
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    g.update(dt); g.draw(st);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return {
    destroy() {
      alive = false; cancelAnimationFrame(raf); st.stop();
      window.removeEventListener('keydown', kd); ui.tools.removeEventListener('pointerdown', tb);
    },
    get game() { return g; },
  };
}

class Game {
  constructor(L, ui) {
    this.L = L; this.ui = ui;
    this.own = new Uint8Array(COLS * ROWS); // 0 = ninguém, 1..7 = dono
    this.trail = new Uint8Array(COLS * ROWS); // de quem é o rastro nessa casa
    this.time = L.time; this.started = false; this.paused = false; this.over = false;
    this.lives = L.lives; this.parts = []; this.pops = []; this.conf = null; this.endT = 0;
    const spots = this.spots(L.bots + 1);
    this.ents = [];
    this.ents.push(this.mk(1, PLAYER, spots[0], true));
    for (let i = 0; i < L.bots; i++) this.ents.push(this.mk(i + 2, BOTS[i % BOTS.length], spots[i + 1], false));
    this.best = 0; this.info();
  }
  spots(k) { // cantos e meio, longe uns dos outros
    const all = [[6, ROWS / 2 | 0], [COLS - 7, ROWS / 2 | 0], [COLS / 2 | 0, 4], [COLS / 2 | 0, ROWS - 5], [8, 5], [COLS - 9, ROWS - 6], [COLS - 9, 5], [8, ROWS - 6]];
    return all.slice(0, k);
  }
  mk(id, look, [x, y], human) {
    const e = { id, ...look, human, x, y, px: x, py: y, dir: human ? 'right' : ['left', 'up', 'down', 'right'][id % 4], next: null, prog: 0, path: [], out: false, dead: 0, home: [x, y], plan: [], steps: 0, kills: 0 };
    this.claimBase(e); return e;
  }
  claimBase(e) { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = e.home[0] + dx, y = e.home[1] + dy; if (this.inb(x, y)) this.own[y * COLS + x] = e.id; } }
  inb(x, y) { return x >= 0 && y >= 0 && x < COLS && y < ROWS; }
  turn(d) { const p = this.ents[0]; if (p.dead || this.over) return; if (d === OPP[p.dir] && p.path.length) return; p.next = d; }
  pct(id) { let c = 0; for (let i = 0; i < this.own.length; i++) if (this.own[i] === id) c++; return (c / this.own.length) * 100; }
  info() {
    const p = Math.round(this.pct(1));
    const rank = this.ents.map((e) => ({ e, p: this.pct(e.id) })).sort((a, b) => b.p - a.p).slice(0, 4)
      .map(({ e, p }) => `<span style="display:inline-flex;align-items:center;gap:4px;margin:2px 8px 2px 0;white-space:nowrap"><i style="width:12px;height:12px;border-radius:4px;background:${e.color};display:inline-block"></i>${e.human ? '<b>Você</b>' : e.name} ${Math.round(p)}%</span>`).join('');
    this.ui.info(`<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px"><span><b style="font-size:22px">${p}%</b> pintado · meta ${this.L.goal}%</span><span>⏱ ${Math.ceil(this.time)}s</span><span>${'❤️'.repeat(this.lives)}${'🤍'.repeat(this.L.lives - this.lives)}</span></div><div style="margin-top:4px;font-size:13px">${rank}</div>`);
  }
  update(dt) {
    if (this.over) { this.endT += dt; return; }
    if (!this.started || this.paused) return;
    this.time -= dt;
    for (const e of this.ents) {
      if (e.dead) { e.dead -= dt; if (e.dead <= 0) this.respawn(e); continue; }
      const sp = e.human ? 6 : this.L.botSpeed;
      e.prog += sp * dt;
      while (e.prog >= 1 && !e.dead) { e.prog -= 1; this.step(e); }
    }
    this.parts = this.parts.filter((q) => (q.t -= dt) > 0);
    this.pops = this.pops.filter((q) => (q.t -= dt) > 0);
    if ((this._it = (this._it || 0) + dt) > 0.25) { this._it = 0; this.info(); }
    const me = this.pct(1);
    this.best = Math.max(this.best, me);
    if (me >= Math.min(99, this.L.goal + 25)) return this.finish(true);
    if (this.time <= 0) return this.finish(this.pct(1) >= this.L.goal);
  }
  step(e) {
    if (!e.human) this.think(e);
    if (e.next && !(e.next === OPP[e.dir] && e.path.length)) e.dir = e.next;
    e.next = null;
    const [dx, dy] = DIRS[e.dir];
    let nx = e.x + dx, ny = e.y + dy;
    if (!this.inb(nx, ny)) { // bateu na borda: vira sozinho (mais gentil para crianças)
      const alt = (e.dir === 'left' || e.dir === 'right') ? ['up', 'down'] : ['left', 'right'];
      const ok = alt.filter((d) => this.inb(e.x + DIRS[d][0], e.y + DIRS[d][1]) && this.trail[(e.y + DIRS[d][1]) * COLS + e.x + DIRS[d][0]] !== e.id);
      if (!ok.length) return;
      e.dir = ok[(Math.random() * ok.length) | 0]; nx = e.x + DIRS[e.dir][0]; ny = e.y + DIRS[e.dir][1];
    }
    e.px = e.x; e.py = e.y; e.x = nx; e.y = ny;
    const i = ny * COLS + nx, tr = this.trail[i];
    if (tr) {
      const victim = this.ents.find((o) => o.id === tr);
      if (victim === e) { this.kill(e, null); return; } // bateu no próprio rastro
      if (victim && !victim.dead) this.kill(victim, e);
    }
    // encostou em outro jogador de frente fora de casa: quem estiver fora cai
    for (const o of this.ents) if (o !== e && !o.dead && o.x === nx && o.y === ny && (o.path.length || e.path.length)) { if (o.path.length) this.kill(o, e); if (e.path.length) { this.kill(e, o); return; } }
    if (this.own[i] === e.id) { if (e.path.length) this.close(e); }
    else { e.path.push(i); this.trail[i] = e.id; }
  }
  close(e) { // fecha o laço: pinta o rastro + tudo o que ficou cercado
    for (const i of e.path) { this.trail[i] = 0; this.own[i] = e.id; }
    const seen = new Uint8Array(COLS * ROWS), q = [];
    for (let x = 0; x < COLS; x++) for (const y of [0, ROWS - 1]) { const i = y * COLS + x; if (this.own[i] !== e.id && !seen[i]) { seen[i] = 1; q.push(i); } }
    for (let y = 0; y < ROWS; y++) for (const x of [0, COLS - 1]) { const i = y * COLS + x; if (this.own[i] !== e.id && !seen[i]) { seen[i] = 1; q.push(i); } }
    while (q.length) {
      const i = q.pop(), x = i % COLS, y = (i / COLS) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + dx, Y = y + dy; if (!this.inb(X, Y)) continue;
        const j = Y * COLS + X; if (seen[j] || this.own[j] === e.id) continue; seen[j] = 1; q.push(j);
      }
    }
    let got = e.path.length;
    for (let i = 0; i < this.own.length; i++) if (!seen[i] && this.own[i] !== e.id) {
      const t = this.trail[i]; if (t) { const v = this.ents.find((o) => o.id === t); if (v && !v.dead) this.kill(v, e); }
      this.own[i] = e.id; got++;
    }
    e.path = [];
    if (e.human && got > 0) { msfx.pop(Math.min(8, got / 10)); this.pops.push({ x: e.x, y: e.y, txt: `+${got}`, t: 1 }); }
  }
  kill(e, by) {
    if (e.dead) return;
    for (const i of e.path) this.trail[i] = 0;
    e.path = []; e.dead = e.human ? 1.4 : 2.2;
    for (let k = 0; k < 18; k++) this.parts.push({ x: e.x + 0.5, y: e.y + 0.5, vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.5) * 8, c: e.color, t: 0.8 });
    if (e.human) {
      this.lives--; msfx.lose();
      for (let i = 0; i < this.own.length; i++) if (this.own[i] === 1) this.own[i] = 0; // perde o terreno e recomeça
      if (this.lives <= 0) this.finish(false, by ? `${by.name} cortou o seu rastro!` : 'Você bateu no próprio rastro!');
    } else {
      if (by && by.human) { by.kills++; msfx.blast(); this.pops.push({ x: e.x, y: e.y, txt: `${e.name} caiu!`, t: 1.2 }); }
      for (let i = 0; i < this.own.length; i++) if (this.own[i] === e.id) this.own[i] = 0;
    }
  }
  respawn(e) {
    e.dead = 0;
    // procura um lugar vazio perto da casa
    let best = e.home;
    for (let r = 0; r < 10; r++) {
      const c = [e.home[0] + ((Math.random() * 2 - 1) * r | 0), e.home[1] + ((Math.random() * 2 - 1) * r | 0)];
      if (c[0] > 1 && c[1] > 1 && c[0] < COLS - 2 && c[1] < ROWS - 2 && !this.ents.some((o) => o !== e && !o.dead && Math.abs(o.x - c[0]) < 3 && Math.abs(o.y - c[1]) < 3)) { best = c; break; }
    }
    e.home = best; e.x = e.px = best[0]; e.y = e.py = best[1]; e.prog = 0; e.plan = [];
    this.claimBase(e);
  }
  think(e) { // robô: faz retângulos saindo de casa; às vezes corre atrás do seu rastro
    const me = this.ents[0], i = e.y * COLS + e.x;
    if (!me.dead && me.path.length && Math.random() < this.L.hunt * 0.25) {
      let bestD = 1e9, tgt = null;
      for (const j of me.path) { const x = j % COLS, y = (j / COLS) | 0, d = Math.abs(x - e.x) + Math.abs(y - e.y); if (d < bestD) { bestD = d; tgt = [x, y]; } }
      if (tgt && bestD < 9) { const dx = tgt[0] - e.x, dy = tgt[1] - e.y; e.plan = []; e.next = this.safe(e, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); return; }
    }
    if (e.path.length > 18) { e.plan = []; e.next = this.safe(e, this.toward(e, e.home)); return; } // longe demais: volta
    if (!e.plan.length) {
      if (this.own[i] === e.id) {
        const d = ['up', 'down', 'left', 'right'][(Math.random() * 4) | 0], side = (Math.random() < 0.5) ? 'cw' : 'ccw';
        const a = 3 + ((Math.random() * 5) | 0), b = 2 + ((Math.random() * 4) | 0);
        const r = { up: ['right', 'left'], down: ['left', 'right'], left: ['up', 'down'], right: ['down', 'up'] }[d][side === 'cw' ? 0 : 1];
        e.plan = [...Array(a).fill(d), ...Array(b).fill(r), ...Array(a + 1).fill(OPP[d])];
      } else { e.next = this.safe(e, this.toward(e, e.home)); return; }
    }
    e.next = this.safe(e, e.plan.shift());
  }
  toward(e, [x, y]) { const dx = x - e.x, dy = y - e.y; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
  safe(e, d) { // evita bater no próprio rastro e na borda
    const ok = (dd) => { if (dd === OPP[e.dir] && e.path.length) return false; const x = e.x + DIRS[dd][0], y = e.y + DIRS[dd][1]; return this.inb(x, y) && this.trail[y * COLS + x] !== e.id; };
    if (ok(d)) return d;
    const alt = ['up', 'down', 'left', 'right'].filter(ok); return alt.length ? alt[(Math.random() * alt.length) | 0] : d;
  }
  finish(won, why) {
    if (this.over) return; this.over = true; this.info();
    const p = Math.round(this.pct(1)), goal = this.L.goal;
    if (won) {
      const stars = p >= goal + 20 || (p >= goal + 10 && this.lives === this.L.lives) ? 3 : p >= goal + 10 || this.lives === this.L.lives ? 2 : 1;
      this.conf = confetti(70, this.st ? this.st.w : 400, this.st ? this.st.h : 300);
      setTimeout(() => this.ui.win({ stars, detail: `Você pintou <b>${p}%</b> do mapa (meta ${goal}%)${this.ents[0].kills ? ` e derrubou ${this.ents[0].kills} robô${this.ents[0].kills > 1 ? 's' : ''}` : ''}!` }), 900);
    } else {
      setTimeout(() => this.ui.lose(why || `Você pintou ${p}%, faltou chegar em ${goal}%. Tente fazer voltas maiores perto de casa!`), 700);
    }
  }
  draw(st) {
    if (!st || !st.w) return;
    const g = st.g, dark = isDark();
    g.setTransform(st.d, 0, 0, st.d, 0, 0);
    const cs = Math.min(st.w / COLS, st.h / ROWS), ox = (st.w - cs * COLS) / 2, oy = (st.h - cs * ROWS) / 2;
    g.clearRect(0, 0, st.w, st.h);
    const [b1, b2] = dark ? this.L.theme.dark : this.L.theme.bg;
    g.save(); g.fillStyle = b1; roundRect(g, ox, oy, cs * COLS, cs * ROWS, 12); g.fill(); g.clip();
    g.fillStyle = b2; for (let y = 0; y < ROWS; y++) for (let x = (y % 2); x < COLS; x += 2) g.fillRect(ox + x * cs, oy + y * cs, cs, cs);
    const col = {}; for (const e of this.ents) col[e.id] = e.color;
    for (let i = 0; i < this.own.length; i++) {
      const o = this.own[i]; if (!o) continue;
      const x = i % COLS, y = (i / COLS) | 0;
      g.fillStyle = col[o]; g.fillRect(ox + x * cs, oy + y * cs, cs + 0.5, cs + 0.5);
    }
    g.restore();
    g.globalAlpha = 0.55;
    for (let i = 0; i < this.trail.length; i++) {
      const t = this.trail[i]; if (!t) continue;
      const x = i % COLS, y = (i / COLS) | 0;
      g.fillStyle = shade(col[t], 0.35); roundRect(g, ox + x * cs + cs * 0.12, oy + y * cs + cs * 0.12, cs * 0.76, cs * 0.76, cs * 0.25); g.fill();
    }
    g.globalAlpha = 1;
    for (const e of this.ents) {
      if (e.dead) continue;
      const k = this.over || !this.started || this.paused ? 1 : clamp(e.prog, 0, 1);
      const [dx, dy] = DIRS[e.dir];
      const x = ox + (e.px + (e.x - e.px) * k) * cs, y = oy + (e.py + (e.y - e.py) * k) * cs;
      const s = cs * 1.25, cx = x + cs / 2, cy = y + cs / 2;
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(cx, cy + s * 0.45, s * 0.45, s * 0.14, 0, 0, 7); g.fill();
      g.fillStyle = shade(e.color, -0.15); roundRect(g, cx - s / 2, cy - s / 2, s, s, s * 0.3); g.fill();
      g.fillStyle = e.color; roundRect(g, cx - s / 2, cy - s / 2 - s * 0.08, s, s, s * 0.3); g.fill();
      // olhinhos olhando para onde anda
      g.fillStyle = '#fff'; for (const sx of [-0.18, 0.18]) { g.beginPath(); g.arc(cx + sx * s + dx * s * 0.08, cy - s * 0.12 + dy * s * 0.08, s * 0.13, 0, 7); g.fill(); }
      g.fillStyle = '#2b2140'; for (const sx of [-0.18, 0.18]) { g.beginPath(); g.arc(cx + sx * s + dx * s * 0.13, cy - s * 0.12 + dy * s * 0.13, s * 0.06, 0, 7); g.fill(); }
      g.strokeStyle = '#2b2140'; g.lineWidth = Math.max(1.2, s * 0.05); g.beginPath(); g.arc(cx, cy + s * 0.06, s * 0.13, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
      if (e.human) { g.fillStyle = dark ? '#fff' : '#2b2140'; g.font = `800 ${Math.max(10, cs * 0.7)}px sans-serif`; g.textAlign = 'center'; g.fillText('Você', cx, cy - s * 0.75); }
    }
    for (const q of this.parts) { q.x += q.vx * 0.016; q.y += q.vy * 0.016; g.globalAlpha = q.t; g.fillStyle = q.c; g.beginPath(); g.arc(ox + q.x * cs, oy + q.y * cs, cs * 0.25, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    for (const q of this.pops) { g.globalAlpha = Math.min(1, q.t * 1.5); g.fillStyle = dark ? '#fff' : '#2b2140'; g.font = `900 ${Math.max(12, cs * 0.9)}px sans-serif`; g.textAlign = 'center'; g.fillText(q.txt, ox + (q.x + 0.5) * cs, oy + (q.y - 1 - (1 - q.t)) * cs); }
    g.globalAlpha = 1;
    if (!this.started && !this.over) this.banner(g, st, dark, `Fase ${this.L.n} · Pinte ${this.L.goal}% do mapa`, 'Arraste o dedo ou aperte uma seta para começar');
    else if (this.paused) this.banner(g, st, dark, 'Pausado', 'Toque em ▶ Voltar');
    else if (this.ents[0].dead && !this.over) this.banner(g, st, dark, 'Ops! Cortaram o seu rastro', 'Voltando para casa…');
    if (this.conf) drawConfetti(g, this.conf, 0.016, st.h);
  }
  banner(g, st, dark, a, b) {
    const w = Math.min(st.w * 0.9, 520), h = 86, x = (st.w - w) / 2, y = Math.max(8, st.h * 0.2 - h / 2);
    g.fillStyle = dark ? 'rgba(20,18,36,.88)' : 'rgba(255,255,255,.92)'; roundRect(g, x, y, w, h, 18); g.fill();
    g.fillStyle = dark ? '#fff' : '#2b2140'; g.textAlign = 'center';
    g.font = '900 20px sans-serif'; g.fillText(a, st.w / 2, y + 36, w - 20);
    g.font = '600 14px sans-serif'; g.fillStyle = dark ? '#cfc8ea' : '#5a4f72'; g.fillText(b, st.w / 2, y + 62, w - 20);
  }
}
