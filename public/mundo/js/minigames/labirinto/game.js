// Labirinto — leve a criança até alguém da família. Deslize o dedo, use as setas ou o teclado.
// O personagem anda reto até a próxima esquina (bom para dedos pequenos). Estrelas pelo tempo.
import { msfx, rng, hash, fitCanvas, roundRect } from '../common.js';

const FIG = { mamae: '👩', mae: '👩', papai: '👨', pai: '👨', vovo: '👵', avo: '👵', tia: '👩‍🦰', tio: '🧔', irma: '👧', irmao: '👦', prima: '👧', primo: '👦', madrinha: '👩', padrinho: '👨' };
const tira = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const figDe = (f) => (/ô/i.test(f.quem || '') && /^(vov|av)/i.test(tira(f.quem)) ? '👴' : FIG[tira(f.quem)] || '💖');
const TEMAS = [
  { bg: ['#e7fbe0', '#c9f2c0'], wall: '#2f8f2a', path: '#fff8e1', trail: '#ffc21a', deco: '🌳' },
  { bg: ['#e0f2ff', '#c4e4ff'], wall: '#2a6fd6', path: '#ffffff', trail: '#ff5c8a', deco: '🐟' },
  { bg: ['#fff0d9', '#ffe0b0'], wall: '#c0602b', path: '#fffaf0', trail: '#7c4dff', deco: '🌵' },
  { bg: ['#efe3ff', '#dccbff'], wall: '#6b3fd6', path: '#ffffff', trail: '#16c79a', deco: '⭐' },
];
const DIRS = { U: [0, -1, 1], R: [1, 0, 2], D: [0, 1, 4], L: [-1, 0, 8] }; // bit de parede aberta
const CSS = `
.lab-wrap{position:absolute;inset:0;touch-action:none;overflow:hidden}
.lab-wrap canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.lab-pad{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(2,58px);gap:6px}
.lab-pad .btn{padding:0;font-size:28px;min-width:64px;min-height:56px;touch-action:manipulation}
.lab-pad [data-d=U]{grid-column:2;grid-row:1}.lab-pad [data-d=L]{grid-column:1;grid-row:2}.lab-pad [data-d=D]{grid-column:2;grid-row:2}.lab-pad [data-d=R]{grid-column:3;grid-row:2}
@media (min-width:700px){.lab-pad{grid-template-columns:repeat(4,72px);grid-template-rows:58px}.lab-pad .btn{min-width:72px}
 .lab-pad [data-d]{grid-row:1!important}.lab-pad [data-d=L]{grid-column:1}.lab-pad [data-d=U]{grid-column:2}.lab-pad [data-d=D]{grid-column:3}.lab-pad [data-d=R]{grid-column:4}}
`;
function falar(t) {
  try { const s = globalThis.speechSynthesis; if (!s) return; s.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; u.rate = 0.95; s.speak(u); } catch {}
}
function tamanho(idade, n) {
  const base = idade <= 4 ? 3 : idade <= 5 ? 4 : idade <= 7 ? 5 : idade <= 9 ? 7 : 8;
  const c = Math.min(base + Math.floor((n - 1) / 2), idade <= 5 ? 8 : 14);
  return { cols: c, rows: c + Math.min(3, Math.floor(c / 3)) };
}
// labirinto perfeito (backtracker iterativo)
function gera(cols, rows, r) {
  const m = new Uint8Array(cols * rows), vis = new Uint8Array(cols * rows), pilha = [0]; vis[0] = 1;
  while (pilha.length) {
    const c = pilha[pilha.length - 1], x = c % cols, y = (c / cols) | 0;
    const viz = [];
    for (const [k, [dx, dy, b]] of Object.entries(DIRS)) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !vis[ny * cols + nx]) viz.push([ny * cols + nx, b, k]);
    }
    if (!viz.length) { pilha.pop(); continue; }
    const [nc, b] = viz[Math.floor(r() * viz.length)];
    m[c] |= b; m[nc] |= b === 1 ? 4 : b === 4 ? 1 : b === 2 ? 8 : 2; vis[nc] = 1; pilha.push(nc);
  }
  return m;
}
function bfs(m, cols, rows, a, b) {
  const prev = new Int32Array(cols * rows).fill(-1); prev[a] = a; const q = [a];
  while (q.length) { const c = q.shift(); if (c === b) break; const x = c % cols, y = (c / cols) | 0;
    for (const [dx, dy, bit] of Object.values(DIRS)) if (m[c] & bit) { const nc = (y + dy) * cols + x + dx; if (prev[nc] < 0) { prev[nc] = c; q.push(nc); } } }
  const path = []; for (let c = b; c !== a; c = prev[c]) path.push(c); path.push(a); return path.reverse();
}

export function start(ui, n) {
  const idade = Math.max(2, Math.min(14, Number(globalThis.MJ_IDADE) || 6));
  const C = globalThis.MJ_CRIANCA || { crianca: 'Você', sexo: '', familia: [] };
  C.crianca = String(C.crianca || 'Você');
  const fam = (C.familia || []).filter((f) => f && f.nome);
  const alvo = fam.length ? fam[(n - 1) % fam.length] : { quem: 'Vovó', nome: '' };
  const alvoNome = `${alvo.quem ? alvo.quem + ' ' : ''}${alvo.nome}`.trim();
  const artigo = (q) => { if (!q) return 'a'; if (/ô$/i.test(q)) return 'o'; return /^(mamae|mae|vovo|avo|tia|irma|prima|madrinha|dinda|bisa)$/.test(tira(q)) ? 'a' : 'o'; };
  const aCrianca = `${C.sexo === 'menino' ? 'o ' : C.sexo === 'menina' ? 'a ' : ''}${C.crianca}`;
  const heroE = C.sexo === 'menino' ? '👦' : C.sexo === 'menina' ? '👧' : '🧒';
  const alvoE = figDe(alvo);
  const tema = TEMAS[(n - 1) % TEMAS.length];
  const r = rng(hash(n, idade, 13));
  const { cols, rows } = tamanho(idade, n);
  const m = gera(cols, rows, r);
  const ini = 0, fimC = cols * rows - 1;
  const sol = bfs(m, cols, rows, ini, fimC);
  // estrelinhas de bônus pelo caminho (só enfeite + diversão)
  const brilhos = new Set(sol.filter((_, i) => i > 1 && i < sol.length - 1 && i % 4 === 2));

  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const wrap = document.createElement('div'); wrap.className = 'lab-wrap'; ui.stage.appendChild(wrap);
  const cv = document.createElement('canvas'); wrap.appendChild(cv);
  wrap.dataset.sol = sol.join(',');
  let L = { cs: 20, ox: 0, oy: 0 }, pronto = false;
  const fit = fitCanvas(cv, (f) => {
    const topo = 58, pad = 10;
    const cs = Math.floor(Math.min((f.w - pad * 2) / cols, (f.h - topo - pad) / rows));
    L = { cs, ox: Math.floor((f.w - cs * cols) / 2), oy: topo + Math.floor((f.h - topo - pad - cs * rows) / 2) };
    if (pronto) desenha();
  });
  let pos = ini, px = 0, py = 0, anim = null, fila = [], fim = false, raf = 0, t0 = 0, tempo = 0, timerId = 0, pegou = 0;
  const rastro = new Set([ini]);
  px = ini % cols; py = (ini / cols) | 0;
  wrap.dataset.pos = pos;

  function desenha() {
    const g = fit.g, d = fit.d, W = fit.w, H = fit.h, cs = L.cs;
    g.setTransform(d, 0, 0, d, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, tema.bg[0]); bg.addColorStop(1, tema.bg[1]);
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.25; g.font = `${Math.max(18, cs * 0.8)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 6; i++) g.fillText(tema.deco, ((i * 173) % 97) / 97 * W, (i % 2 ? 0.92 : 0.08) * H + 30);
    g.globalAlpha = 1;
    // chão
    g.fillStyle = tema.path; roundRect(g, L.ox - 4, L.oy - 4, cs * cols + 8, cs * rows + 8, 10); g.fill();
    // rastro
    g.fillStyle = tema.trail + '55';
    for (const c of rastro) { const x = c % cols, y = (c / cols) | 0; g.fillRect(L.ox + x * cs + cs * 0.2, L.oy + y * cs + cs * 0.2, cs * 0.6, cs * 0.6); }
    // brilhos
    for (const c of brilhos) { const x = c % cols, y = (c / cols) | 0; g.font = `${cs * 0.55}px sans-serif`; g.fillText('✨', L.ox + (x + 0.5) * cs, L.oy + (y + 0.5) * cs); }
    // paredes
    g.strokeStyle = tema.wall; g.lineWidth = Math.max(3, cs * 0.14); g.lineCap = 'round'; g.beginPath();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = m[y * cols + x], X = L.ox + x * cs, Y = L.oy + y * cs;
      if (!(c & 1)) { g.moveTo(X, Y); g.lineTo(X + cs, Y); }
      if (!(c & 8)) { g.moveTo(X, Y); g.lineTo(X, Y + cs); }
      if (y === rows - 1 && !(c & 4)) { g.moveTo(X, Y + cs); g.lineTo(X + cs, Y + cs); }
      if (x === cols - 1 && !(c & 2)) { g.moveTo(X + cs, Y); g.lineTo(X + cs, Y + cs); }
    }
    g.stroke();
    // alvo e herói
    const ex = L.ox + ((fimC % cols) + 0.5) * cs, ey = L.oy + (((fimC / cols) | 0) + 0.5) * cs;
    const pulse = 1 + Math.sin(performance.now() / 300) * 0.06;
    g.font = `${cs * 0.78 * pulse}px sans-serif`; g.fillText(alvoE, ex, ey);
    g.font = `${cs * 0.8}px sans-serif`; g.fillText(heroE, L.ox + (px + 0.5) * cs, L.oy + (py + 0.5) * cs);
    // etiquetas com os nomes
    etiqueta(g, C.crianca, L.ox + (px + 0.5) * cs, L.oy + py * cs - 2, '#ff5c8a');
    etiqueta(g, alvoNome, ex, L.oy + ((fimC / cols) | 0) * cs - 2, '#7c4dff');
  }
  function etiqueta(g, t, x, y, cor) {
    const fs = Math.max(11, Math.min(15, L.cs * 0.32)); g.font = `800 ${fs}px Nunito,system-ui,sans-serif`;
    const w = g.measureText(t).width + 10, h = fs + 6;
    const xx = Math.max(2, Math.min(fit.w - w - 2, x - w / 2)), yy = Math.max(2, y - h);
    g.fillStyle = cor; roundRect(g, xx, yy, w, h, 6); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(t, xx + 5, yy + h / 2 + 1); g.textAlign = 'center';
  }
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (anim) {
      const k = Math.min(1, (performance.now() - anim.t) / anim.ms);
      px = anim.x0 + (anim.x1 - anim.x0) * k; py = anim.y0 + (anim.y1 - anim.y0) * k;
      if (k >= 1) { const a = anim; anim = null; chegou(a.c); }
    }
    desenha();
  };
  pronto = true;
  raf = requestAnimationFrame(loop);

  function aberto(c, d) { return !!(m[c] & DIRS[d][2]); }
  function passo(c, d) { const x = c % cols, y = (c / cols) | 0; return (y + DIRS[d][1]) * cols + x + DIRS[d][0]; }
  function saidas(c) { return Object.keys(DIRS).filter((d) => aberto(c, d)).length; }
  function move(d) {
    if (fim) return;
    if (anim) { fila = [d]; return; }
    if (!aberto(pos, d)) { msfx.no(); return; }
    if (!t0) { t0 = performance.now(); timerId = setInterval(relogio, 250); }
    // anda reto até a próxima esquina/bifurcação, parede ou chegada
    let c = pos, k = 0;
    do { c = passo(c, d); k++; rastro.add(c); } while (c !== fimC && aberto(c, d) && saidas(c) === 2);
    msfx.tap();
    const ms = Math.min(520, 110 * k);
    anim = { x0: pos % cols, y0: (pos / cols) | 0, x1: c % cols, y1: (c / cols) | 0, t: performance.now(), ms, c };
    pos = c; wrap.dataset.pos = pos; wrap.dataset.anda = '1';
  }
  function chegou(c) {
    wrap.dataset.anda = '';
    for (const b of [...brilhos]) if (rastro.has(b)) { brilhos.delete(b); pegou++; msfx.pop(pegou); }
    if (c === fimC) return ganhou();
    if (fila.length) { const d = fila.shift(); move(d); }
  }
  function relogio() { tempo = (performance.now() - t0) / 1000; info(); }
  function info() { ui.info(`⏱ <b>${Math.floor(tempo)}s</b> · ✨ ${pegou}`); }
  function ganhou() {
    fim = true; clearInterval(timerId); tempo = t0 ? (performance.now() - t0) / 1000 : 0; info();
    msfx.win();
    const ideal = sol.length * 0.45 + 3;
    const stars = idade <= 4 ? 3 : tempo <= ideal * 1.6 ? 3 : tempo <= ideal * 3 ? 2 : 1;
    falar(`Oba! ${C.crianca} chegou até ${artigo(alvo.quem || '')} ${alvoNome}! Abraço!`);
    ui.hint(`${alvoNome} ganhou um abraço de ${C.crianca}! 🤗`);
    setTimeout(() => !destruido && ui.win({ stars }), 900);
  }
  // deslizar o dedo (também funciona em sequência sem soltar)
  let sw = null;
  wrap.addEventListener('pointerdown', (e) => { sw = { x: e.clientX, y: e.clientY, id: e.pointerId }; try { wrap.setPointerCapture(e.pointerId); } catch {} });
  wrap.addEventListener('pointermove', (e) => {
    if (!sw || e.pointerId !== sw.id) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y, lim = Math.max(24, L.cs * 0.6);
    if (Math.hypot(dx, dy) < lim) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : dy > 0 ? 'D' : 'U');
    sw.x = e.clientX; sw.y = e.clientY;
  });
  const fimSw = () => { sw = null; };
  wrap.addEventListener('pointerup', fimSw); wrap.addEventListener('pointercancel', fimSw);
  const KEYS = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R', W: 'U', S: 'D', A: 'L', D: 'R' };
  const tecla = (e) => { const d = KEYS[e.key]; if (d) { e.preventDefault(); move(d); } };
  window.addEventListener('keydown', tecla);
  const pad = document.createElement('div'); pad.className = 'lab-pad';
  pad.innerHTML = [['L', '⬅️'], ['U', '⬆️'], ['D', '⬇️'], ['R', '➡️']].map(([d, e]) => `<button class="btn sm" data-d="${d}" aria-label="${d}">${e}</button>`).join('');
  pad.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); move(b.dataset.d); }));
  ui.tools.appendChild(pad);
  let destruido = false;
  ui.hint(`Leve ${aCrianca} até ${artigo(alvo.quem || '')} ${alvoNome}! Deslize o dedo ou use as setas.`);
  info();
  falar(`Leve ${aCrianca} até ${artigo(alvo.quem || '')} ${alvoNome}!`);
  return {
    destroy() {
      destruido = true; cancelAnimationFrame(raf); clearInterval(timerId); fit.stop(); window.removeEventListener('keydown', tecla);
      try { globalThis.speechSynthesis && speechSynthesis.cancel(); } catch {}
      st.remove(); wrap.remove(); pad.remove();
    },
  };
}
