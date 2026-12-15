// Cobrinha — a cobrinha come frutas com letras/números na ordem certa.
// Ensina sequência numérica (1,2,3 / de 2 em 2 / de 5 em 5) e a soletrar nomes da família.
import { msfx, fitCanvas, roundRect, confetti, drawConfetti } from '../common.js';

const FRUTAS = ['🍎', '🍓', '🍊', '🍇', '🍋', '🍑', '🍐', '🍒', '🥝', '🍉'];
const CSS = `
.cob-wrap{position:absolute;inset:0;background:linear-gradient(170deg,#d8ffd0,#b9f0e2 60%,#c6e7ff);touch-action:none;user-select:none;-webkit-user-select:none}
.cob-wrap canvas{width:100%;height:100%;display:block}
.cob-pad{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(2,58px);gap:6px;justify-content:center}
.cob-pad button{min-width:64px;min-height:58px;font-size:28px;padding:0;border-radius:16px}
.cob-pad .u{grid-column:2;grid-row:1}.cob-pad .l{grid-column:1;grid-row:2}.cob-pad .d{grid-column:2;grid-row:2}.cob-pad .r{grid-column:3;grid-row:2}
@media (orientation:landscape) and (max-height:560px){.cob-pad{grid-template-columns:repeat(4,60px);grid-template-rows:52px}.cob-pad button{min-height:52px}.cob-pad .u,.cob-pad .l,.cob-pad .d,.cob-pad .r{grid-row:1}.cob-pad .l{grid-column:1}.cob-pad .u{grid-column:2}.cob-pad .d{grid-column:3}.cob-pad .r{grid-column:4}}
`;
const sem = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
function falar(t) { try { const u = new SpeechSynthesisUtterance(String(t)); u.lang = 'pt-BR'; u.rate = 1; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} }

function desafio(n, idade, C) {
  const nome = C.crianca || 'Você';
  const fam = (C.familia || []).filter((f) => sem(f.nome).length >= 2);
  const maxLetras = idade <= 8 ? 5 : idade <= 10 ? 7 : 9;
  // fases ímpares: números; fases pares: palavras (nome da criança, depois da família)
  if (n % 2 === 1) {
    const k = Math.floor(n / 2); // 0,1,2…
    let passo = 1, ini = 1;
    if (idade >= 9 && k >= 1) passo = [2, 5, 3, 10][(k - 1) % 4];
    else if (idade >= 8 && k >= 2) passo = 2;
    if (passo > 1) ini = passo;
    const qtd = Math.min(8, (idade <= 8 ? 3 : 4) + Math.min(k, 4));
    const seq = Array.from({ length: qtd }, (_, i) => String(ini + i * passo));
    const titulo = passo === 1 ? `Coma na ordem: ${seq.join(', ')}` : `Conte de ${passo} em ${passo}: ${seq.slice(0, 3).join(', ')}…`;
    return { tipo: 'num', seq, titulo, passo };
  }
  const opcoes = [sem(nome), ...fam.map((f) => sem(f.nome))].filter((p) => p.length >= 2 && p.length <= maxLetras);
  const extra = ['SOL', 'BOLA', 'GATO', 'CASA', 'FRUTA', 'ESCOLA', 'AMIGO', 'FAMILIA', 'BRINCAR'].filter((p) => p.length <= maxLetras);
  const lista = opcoes.length ? opcoes.concat(extra) : extra;
  const k = Math.floor(n / 2) - 1;
  const palavra = lista[k % lista.length];
  const de = palavra === sem(nome) ? `o seu nome` : fam.find((f) => sem(f.nome) === palavra) ? `o nome de ${fam.find((f) => sem(f.nome) === palavra).quem || ''} ${fam.find((f) => sem(f.nome) === palavra).nome}`.replace(/\s+/g, ' ') : 'a palavra';
  return { tipo: 'pal', seq: palavra.split(''), titulo: `Forme ${de}: ${palavra}`, palavra };
}

export function start(ui, n) {
  const idade = Number(globalThis.MJ_IDADE) || 7;
  const C = globalThis.MJ_CRIANCA || {};
  const nome = C.crianca || 'Você';
  const teste = new URLSearchParams(location.search).get('teste') === '1';
  const D = desafio(n, idade, C);
  const vidasMax = idade <= 8 ? 3 : idade <= 10 ? 2 : 1;
  const passoMs = Math.max(105, (idade <= 7 ? 290 : idade <= 9 ? 240 : 200) - (n - 1) * 7);
  const iscas = idade <= 7 ? 1 : 2;

  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const wrap = document.createElement('div'); wrap.className = 'cob-wrap';
  const cv = document.createElement('canvas'); cv.setAttribute('aria-label', 'Cobrinha'); wrap.appendChild(cv);
  ui.stage.appendChild(wrap);
  const pad = document.createElement('div'); pad.className = 'cob-pad';
  pad.innerHTML = `<button class="btn sm u" data-d="u" aria-label="Cima">⬆️</button><button class="btn sm l" data-d="l" aria-label="Esquerda">⬅️</button><button class="btn sm d" data-d="d" aria-label="Baixo">⬇️</button><button class="btn sm r" data-d="r" aria-label="Direita">➡️</button>`;
  ui.tools.appendChild(pad);

  const DIR = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  let cols = 12, rows = 14, cs = 30, ox = 0, oy = 0, topo = 0;
  let snake = [], dir = 'r', fila = [], frutas = [], idx = 0, vidas = vidasMax, rodando = false, acabou = false, erros = 0, pisca = 0, conf = [], msg = null, acc = 0, last = 0, raf = 0, comeu = 0;
  const FF = (getComputedStyle(document.documentElement).getPropertyValue('--display') || 'sans-serif').trim();
  const fit = fitCanvas(cv, (f) => { grade(f); });

  function grade(f) {
    const w = f.w, h = f.h;
    topo = Math.max(54, Math.min(76, h * 0.11));
    const ah = h - topo - 8, aw = w - 12;
    const alvo = aw < ah ? 11 : 16; // menos colunas no retrato = casas maiores
    cs = Math.floor(Math.min(aw / alvo, ah / 8));
    cs = Math.max(26, Math.min(cs, 64));
    const nc = Math.max(8, Math.floor(aw / cs)), nr = Math.max(8, Math.floor(ah / cs));
    if (!snake.length) { cols = nc; rows = nr; }
    else if (nc !== cols || nr !== rows) { // girou o celular: recomeça a posição (sem perder progresso)
      cols = nc; rows = nr; resetCobra(); frutas = []; espalha();
    }
    ox = Math.floor((w - cols * cs) / 2); oy = Math.floor(topo + (ah - rows * cs) / 2 + 4);
  }
  function resetCobra() {
    const y = Math.floor(rows / 2), x = Math.max(3, Math.floor(cols / 3));
    snake = [[x, y], [x - 1, y], [x - 2, y]]; dir = 'r'; fila = [];
  }
  const ocupado = (x, y) => snake.some((s) => s[0] === x && s[1] === y) || frutas.some((f) => f.x === x && f.y === y);
  function livre() {
    const cab = snake[0];
    for (let t = 0; t < 400; t++) {
      const x = 1 + Math.floor(Math.random() * (cols - 2)), y = 1 + Math.floor(Math.random() * (rows - 2));
      if (ocupado(x, y)) continue;
      if (Math.abs(x - cab[0]) + Math.abs(y - cab[1]) < 3) continue;
      return [x, y];
    }
    return null;
  }
  function rotulosErrados() {
    const certo = D.seq[idx];
    let pool;
    if (D.tipo === 'num') {
      const v = Number(certo), p = D.passo;
      pool = [v + p, v - p, v + 1, v - 1, v + 2 * p].filter((x) => x > 0 && String(x) !== certo).map(String);
    } else {
      pool = 'ABCDEFGHIJLMNOPRSTUVZ'.split('').filter((l) => l !== certo);
    }
    pool = [...new Set(pool)].sort(() => Math.random() - 0.5);
    return pool.slice(0, iscas);
  }
  function espalha() {
    frutas = [];
    if (idx >= D.seq.length) return;
    const rot = [D.seq[idx], ...rotulosErrados()];
    rot.forEach((r, k) => { const p = livre(); if (p) frutas.push({ x: p[0], y: p[1], r, certo: k === 0, e: FRUTAS[(idx + k * 3) % FRUTAS.length], nasc: 0 }); });
  }
  function hud() {
    ui.info(`${D.tipo === 'num' ? 'Números' : 'Letras'} <b>${idx}</b>/${D.seq.length} · ${'❤️'.repeat(vidas)}${'🤍'.repeat(vidasMax - vidas)}`);
  }
  function vira(d) {
    if (acabou) return;
    const ult = fila.length ? fila[fila.length - 1] : dir;
    const [ax, ay] = DIR[ult], [bx, by] = DIR[d];
    if (ax + bx === 0 && ay + by === 0) return; // não volta pra trás
    if (d === ult) { if (!rodando) comecar(); return; }
    if (fila.length < 3) fila.push(d);
    if (!rodando) comecar();
  }
  function comecar() { if (!rodando && !acabou) { rodando = true; msg = null; msfx.tap(); } }
  function passo() {
    if (fila.length) dir = fila.shift();
    const [dx, dy] = DIR[dir];
    const [hx, hy] = snake[0];
    const nx = hx + dx, ny = hy + dy;
    const bate = nx < 0 || ny < 0 || nx >= cols || ny >= rows || snake.slice(0, -1).some((s) => s[0] === nx && s[1] === ny);
    if (bate) return batida();
    snake.unshift([nx, ny]);
    const fi = frutas.findIndex((f) => f.x === nx && f.y === ny);
    if (fi >= 0) {
      const f = frutas[fi];
      if (f.certo) {
        idx++; comeu = 1; msfx.pop(idx); falar(f.r);
        conf.push(...confetti(14, fit.w, 40).map((c) => ({ ...c, x: ox + nx * cs + cs / 2, y: oy + ny * cs })));
        if (idx >= D.seq.length) return vitoria();
        espalha(); // cresce (não tira a cauda)
      } else {
        erros++; msfx.no(); frutas.splice(fi, 1); snake.pop();
        if (snake.length > 3) snake.pop();
        msg = { t: `Ops! Esse é o ${f.r}. Procure o ${D.seq[idx]}!`, life: 1.8 };
        if (idade <= 7) falar(`Procure o ${D.seq[idx]}`);
      }
    } else snake.pop();
    hud();
  }
  function batida() {
    vidas--; erros++; msfx.blast(); pisca = 0.9; rodando = false; hud();
    if (vidas <= 0) { acabou = true; setTimeout(() => ui.lose('A cobrinha bateu! Vire antes de chegar na parede.'), 700); return; }
    resetCobra(); espalha();
    msg = { t: `Bateu! Restam ${vidas} ${vidas > 1 ? 'vidas' : 'vida'}. Toque numa seta para seguir.`, life: 99 };
  }
  function vitoria() {
    acabou = true; rodando = false; msfx.win(); hud();
    conf.push(...confetti(90, fit.w, fit.h));
    const fam = (C.familia || [])[n % Math.max(1, (C.familia || []).length)];
    msg = { t: D.tipo === 'pal' ? `${D.palavra}! Muito bem, ${nome}!` : `Sequência completa! ${fam ? (fam.quem + ' ' + fam.nome).trim() + ' adorou!' : ''}`, life: 99 };
    falar(D.tipo === 'pal' ? D.palavra : 'Muito bem!');
    const stars = erros === 0 ? 3 : erros <= 2 ? 2 : 1;
    setTimeout(() => ui.win({ stars }), 1300);
  }

  // ---------- desenho ----------
  function draw(dt) {
    const g = fit.g, w = fit.w, h = fit.h, d = fit.d;
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    // barra do desafio
    const bw = Math.min(w - 16, 640), bx = (w - bw) / 2;
    g.fillStyle = 'rgba(255,255,255,.9)'; roundRect(g, bx, 6, bw, topo - 10, 16); g.fill();
    const nSeq = D.seq.length, chip = Math.min((bw - 20) / nSeq - 6, topo - 22, 52);
    const tot = nSeq * (chip + 6) - 6; let cx = (w - tot) / 2;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let k = 0; k < nSeq; k++) {
      const feito = k < idx, agora = k === idx;
      g.fillStyle = feito ? '#16c79a' : agora ? '#ffc21a' : '#e7eef8';
      roundRect(g, cx, 6 + (topo - 10 - chip) / 2, chip, chip, 12); g.fill();
      if (agora) { g.strokeStyle = '#1d2350'; g.lineWidth = 3; g.stroke(); }
      g.fillStyle = feito ? '#fff' : '#1d2350'; g.font = `400 ${chip * (D.seq[k].length > 1 ? 0.48 : 0.62)}px ${FF}`;
      g.fillText(D.seq[k], cx + chip / 2, 6 + (topo - 10) / 2 + 1);
      cx += chip + 6;
    }
    // campo
    g.fillStyle = '#7fd36b'; roundRect(g, ox - 5, oy - 5, cols * cs + 10, rows * cs + 10, 14); g.fill();
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      g.fillStyle = (x + y) % 2 ? '#a8e98f' : '#b8f09f'; g.fillRect(ox + x * cs, oy + y * cs, cs, cs);
    }
    // frutas
    const t = performance.now() / 1000;
    for (const f of frutas) {
      f.nasc = Math.min(1, f.nasc + dt * 4);
      const px = ox + f.x * cs + cs / 2, py = oy + f.y * cs + cs / 2, s = f.nasc * (1 + Math.sin(t * 5 + f.x) * 0.05);
      g.globalAlpha = 0.75; g.font = `${cs * 1.0 * s}px sans-serif`; g.fillText(f.e, px, py + cs * 0.04); g.globalAlpha = 1;
      g.font = `900 ${cs * (f.r.length > 1 ? 0.62 : 0.8) * s}px sans-serif`; g.lineJoin = 'round';
      g.strokeStyle = '#1d2350'; g.lineWidth = Math.max(3, cs * 0.14); g.strokeText(f.r, px, py + cs * 0.06);
      g.fillStyle = '#fff'; g.fillText(f.r, px, py + cs * 0.06);
    }
    // cobra
    const vis = !(pisca > 0 && Math.floor(pisca * 10) % 2);
    if (vis) {
      for (let k = snake.length - 1; k >= 0; k--) {
        const [x, y] = snake[k], px = ox + x * cs, py = oy + y * cs;
        g.fillStyle = k === 0 ? '#ff7a2f' : k % 2 ? '#ffb02e' : '#ff9a2e';
        const m = k === 0 ? 1 : 2.5;
        roundRect(g, px + m, py + m, cs - 2 * m, cs - 2 * m, cs * 0.38); g.fill();
      }
      const [hx, hy] = snake[0] || [0, 0], [dx, dy] = DIR[dir];
      const cx2 = ox + hx * cs + cs / 2, cy2 = oy + hy * cs + cs / 2;
      for (const sgn of [-1, 1]) {
        const ex = cx2 + dx * cs * 0.15 + -dy * sgn * cs * 0.2, ey = cy2 + dy * cs * 0.15 + dx * sgn * cs * 0.2;
        g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, cs * 0.14, 0, 7); g.fill();
        g.fillStyle = '#1d2350'; g.beginPath(); g.arc(ex + dx * cs * 0.04, ey + dy * cs * 0.04, cs * 0.07, 0, 7); g.fill();
      }
      if (comeu > 0) { comeu -= dt * 3; g.fillStyle = '#ff3d7f'; g.beginPath(); g.arc(cx2 + dx * cs * 0.45, cy2 + dy * cs * 0.45, cs * 0.12 * comeu + 2, 0, 7); g.fill(); }
    }
    // mensagem
    const txt = msg ? msg.t : !rodando && !acabou ? (snake.length ? 'Toque numa seta ou deslize para começar!' : '') : '';
    if (txt) {
      g.font = `800 ${Math.max(15, Math.min(22, w / 26))}px sans-serif`;
      const tw = Math.min(w - 24, g.measureText(txt).width + 32);
      g.fillStyle = 'rgba(29,35,80,.86)'; roundRect(g, (w - tw) / 2, oy + rows * cs / 2 - 26, tw, 52, 16); g.fill();
      g.fillStyle = '#fff'; g.fillText(txt, w / 2, oy + rows * cs / 2, w - 40);
    }
    if (msg) { msg.life -= dt; if (msg.life <= 0) msg = null; }
    if (conf.length) { drawConfetti(g, conf, dt, h); conf = conf.filter((c) => c.y < h + 20); }
  }

  function loop(ts) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    if (pisca > 0) pisca -= dt;
    if (rodando && !acabou) {
      acc += dt * 1000;
      while (acc >= passoMs && rodando && !acabou) { acc -= passoMs; if (teste && auto.on) piloto(); passo(); }
    } else acc = 0;
    draw(dt);
  }

  // ---------- controles ----------
  const tecla = (e) => {
    const k = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r', W: 'u', S: 'd', A: 'l', D: 'r' }[e.key];
    if (k) { e.preventDefault(); vira(k); }
  };
  window.addEventListener('keydown', tecla);
  pad.addEventListener('pointerdown', (e) => { const b = e.target.closest('button[data-d]'); if (b) { e.preventDefault(); vira(b.dataset.d); } });
  let p0 = null;
  wrap.addEventListener('pointerdown', (e) => { p0 = [e.clientX, e.clientY]; });
  wrap.addEventListener('pointermove', (e) => {
    if (!p0) return;
    const dx = e.clientX - p0[0], dy = e.clientY - p0[1];
    if (Math.hypot(dx, dy) < 24) return;
    vira(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u'); p0 = [e.clientX, e.clientY];
  });
  const solta = () => { p0 = null; };
  wrap.addEventListener('pointerup', solta); wrap.addEventListener('pointercancel', solta);

  // ---------- modo de teste (?teste=1): piloto automático por BFS ----------
  const auto = { on: false };
  function piloto() {
    const alvo = frutas.find((f) => f.certo); if (!alvo) return;
    const bloq = new Set(snake.slice(0, -1).map((s) => s.join(',')));
    frutas.forEach((f) => { if (!f.certo) bloq.add(f.x + ',' + f.y); });
    const ini = snake[0].join(','), prev = new Map([[ini, null]]), q = [snake[0]];
    while (q.length) {
      const [x, y] = q.shift();
      if (x === alvo.x && y === alvo.y) break;
      for (const k of ['u', 'd', 'l', 'r']) {
        const nx = x + DIR[k][0], ny = y + DIR[k][1], key = nx + ',' + ny;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || bloq.has(key) || prev.has(key)) continue;
        prev.set(key, [x + ',' + y, k]); q.push([nx, ny]);
      }
    }
    let key = alvo.x + ',' + alvo.y, mov = null;
    if (!prev.has(key)) { // sem caminho: anda para uma casa livre
      for (const k of ['u', 'r', 'd', 'l']) { const nx = snake[0][0] + DIR[k][0], ny = snake[0][1] + DIR[k][1]; if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && !bloq.has(nx + ',' + ny)) { mov = k; break; } }
    } else { while (prev.get(key) && prev.get(key)[0] !== ini) key = prev.get(key)[0]; mov = prev.get(key) && prev.get(key)[1]; }
    if (mov) { fila = []; dir = mov; }
  }
  if (teste) globalThis.__cobrinha = { auto, get estado() { return { idx, total: D.seq.length, vidas, cols, rows, cs, rodando, acabou }; }, vira };

  resetCobra(); espalha(); hud();
  ui.hint(D.titulo + (idade <= 8 ? ' — deslize o dedo ou use as setas.' : ''));
  msg = { t: D.titulo, life: 2.5 };
  raf = requestAnimationFrame(loop);

  return {
    destroy() {
      cancelAnimationFrame(raf); acabou = true; fit.stop();
      window.removeEventListener('keydown', tecla);
      try { speechSynthesis.cancel(); } catch {}
      wrap.remove(); pad.remove(); st.remove(); delete globalThis.__cobrinha;
    },
  };
}
