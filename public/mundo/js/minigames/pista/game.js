// Corrida na Pista — a pista vem de frente; toque à esquerda ou à direita para trocar de faixa,
// toque no corredor (ou deslize para cima) para pular. Você escolhe quem corre: a criança ou alguém da família.
import { msfx, fitCanvas, roundRect, confetti, drawConfetti, clamp } from '../common.js';

const CORES = ['#ff5d73', '#2e8bff', '#2fb67c', '#ffb933', '#8e5cf7', '#ff8a2a'];
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function falar(t) { try { const u = new SpeechSynthesisUtterance(String(t)); u.lang = 'pt-BR'; u.rate = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} }
function rosto(quem, sexo) {
  const q = String(quem || '').toLowerCase().trim();
  if (/^(m[ãa]e|mam[ãa]e|mamae)/.test(q)) return '👩';
  if (/^(pai|papai)/.test(q)) return '👨';
  if (/(vov[óo]|av[óo])$/.test(q)) return /ó$/.test(q) ? '👵' : '👴';
  if (/^(tia|irm[ãa]|prima|madrinha|dinda)/.test(q)) return '👱‍♀️';
  if (/^(tio|irm[ãa]o|primo|padrinho|dindo)/.test(q)) return '🧔';
  if (sexo === 'menina') return '👧';
  if (sexo === 'menino') return '👦';
  return '🧒';
}

export function start(ui, n = 1) {
  const C = globalThis.MJ_CRIANCA || {};
  const idade = clamp(Number(globalThis.MJ_IDADE) || 6, 2, 14);
  const pequeno = idade <= 4;
  const nomeCri = C.crianca || 'Você';
  const opcoes = [{ nome: nomeCri, quem: '', e: rosto('', C.sexo) }, ...(C.familia || []).filter((f) => f && f.nome).slice(0, 6).map((f) => ({ nome: f.nome, quem: f.quem || '', e: rosto(f.quem, '') }))];
  const salvo = (() => { try { return JSON.parse(localStorage.getItem('mj_pista_corredor') || 'null'); } catch { return null; } })();

  const st = document.createElement('style');
  st.textContent = `
  .pst-wrap{position:absolute;inset:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
  .pst-wrap canvas{display:block;width:100%;height:100%}
  .pst-esc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;background:linear-gradient(180deg,#8fd3ff,#d6f3ff 60%,#bfe9a8);text-align:center;overflow:auto}
  .pst-esc h3{margin:0;font-family:var(--display,inherit);font-size:clamp(22px,5vw,34px);color:#1d2b4a}
  .pst-esc p{margin:0;font-size:16px;color:#2c3e5e}
  .pst-ops{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:640px}
  .pst-op{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:92px;padding:10px 12px;border-radius:18px;border:3px solid transparent;background:#fff;box-shadow:0 6px 16px rgba(0,0,0,.12);font:inherit;font-weight:800;color:#1d2b4a;cursor:pointer}
  .pst-op span{font-size:44px;line-height:1}
  .pst-op small{font-weight:600;color:#5a6a88;font-size:12px}
  .pst-op.on{border-color:#ff8a2a;transform:translateY(-3px)}
  .pst-cores{display:flex;gap:10px}
  .pst-cor{width:44px;height:44px;border-radius:50%;border:4px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.18);cursor:pointer}
  .pst-cor.on{outline:4px solid #1d2b4a}
  .pst-ir{padding:14px 34px;border:0;border-radius:999px;background:linear-gradient(135deg,#ff8a2a,#ff5d73);color:#fff;font:inherit;font-weight:900;font-size:20px;box-shadow:0 8px 20px rgba(255,93,115,.35);cursor:pointer}
  .pst-dica{position:absolute;left:0;right:0;bottom:10px;text-align:center;pointer-events:none;font-weight:800;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.45);font-size:15px}
  `;
  document.head.appendChild(st);

  const wrap = document.createElement('div'); wrap.className = 'pst-wrap'; ui.stage.appendChild(wrap);
  const cv = document.createElement('canvas'); wrap.appendChild(cv);
  const dica = document.createElement('div'); dica.className = 'pst-dica'; wrap.appendChild(dica);
  let S = null, raf = 0, last = 0, vivo = true, jogando = false;
  const timers = [];

  // ---------- escolha do corredor ----------
  let esc = salvo && opcoes.some((o) => o.nome === salvo.nome) ? opcoes.find((o) => o.nome === salvo.nome) : opcoes[0];
  let cor = (salvo && salvo.cor) || CORES[0];
  const tela = document.createElement('div'); tela.className = 'pst-esc';
  const montar = () => {
    tela.innerHTML = `<h3>Quem vai correr?</h3><p>Escolha o corredor e a cor da camiseta</p>
      <div class="pst-ops">${opcoes.map((o, i) => `<button class="pst-op ${o === esc ? 'on' : ''}" data-i="${i}"><span>${o.e}</span>${o.nome}${o.quem ? `<small>${o.quem}</small>` : ''}</button>`).join('')}</div>
      <div class="pst-cores">${CORES.map((c) => `<button class="pst-cor ${c === cor ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="cor"></button>`).join('')}</div>
      <button class="pst-ir">Correr! 🏁</button>`;
  };
  montar();
  tela.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.i) { esc = opcoes[Number(b.dataset.i)]; msfx.tap(); montar(); }
    else if (b.dataset.c) { cor = b.dataset.c; msfx.tap(); montar(); }
    else if (b.classList.contains('pst-ir')) {
      try { localStorage.setItem('mj_pista_corredor', JSON.stringify({ nome: esc.nome, cor })); } catch {}
      tela.remove(); comecar();
    }
  });
  wrap.appendChild(tela);
  ui.hint('Escolha quem vai correr');

  // ---------- jogo ----------
  const meta = Math.round((pequeno ? 220 : 320) + n * (pequeno ? 30 : 60));
  const vel0 = (pequeno ? 0.34 : 0.42) + Math.min(n, 30) * 0.018 + (idade >= 9 ? 0.06 : 0);
  const vidasIni = pequeno ? 99 : 3;
  const G = { lane: 0, x: 0, jy: 0, jv: 0, dist: 0, vel: vel0, objs: [], gap: 0, estrelas: 0, vidas: vidasIni, hit: 0, conf: [], fim: false, scroll: 0, recado: '', recT: 0 };
  const famDe = () => (C.familia || []).filter((f) => f && f.nome && f.nome !== esc?.nome);
  const recado = (t) => { G.recado = t; G.recT = 2.6; };

  const cv2 = fitCanvas(cv, (s) => { S = s; });
  S = cv2;

  function comecar() {
    jogando = true; last = performance.now();
    ui.info(`Meta <b>${meta} m</b>`);
    ui.hint('Toque na esquerda ou direita para trocar de faixa. Toque no corredor para pular!');
    dica.textContent = '◀ toque aqui · toque no corredor para pular · toque aqui ▶';
    timers.push(setTimeout(() => { dica.textContent = ''; }, 4500));
    falar(`Vai, ${esc.nome}!`);
    raf = requestAnimationFrame(loop);
  }

  // controles
  let toque = null;
  const pular = () => { if (G.jy <= 0.001 && !G.fim) { G.jv = 2.6; msfx.lift(); } };
  const mover = (d) => { if (G.fim) return; const nl = clamp(G.lane + d, -1, 1); if (nl !== G.lane) { G.lane = nl; msfx.tap(); } };
  const onDown = (e) => {
    if (!jogando) return;
    const r = cv.getBoundingClientRect(); toque = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
  };
  const onUp = (e) => {
    if (!jogando || !toque) return;
    const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, dx = x - toque.x, dy = y - toque.y;
    const w = r.width; toque = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { mover(dx > 0 ? 1 : -1); return; }
    if (dy < -40) { pular(); return; }
    // toque: perto do corredor = pula; lados = troca de faixa
    const px = w / 2 + G.x * w * 0.26;
    if (Math.abs(x - px) < w * 0.14 && y > r.height * 0.55) pular();
    else mover(x < px ? -1 : 1);
  };
  const onKey = (e) => {
    if (!jogando) return;
    if (e.key === 'ArrowLeft' || e.key === 'a') mover(-1);
    else if (e.key === 'ArrowRight' || e.key === 'd') mover(1);
    else if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') { e.preventDefault(); pular(); }
  };
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointerup', onUp);
  window.addEventListener('keydown', onKey);

  // objetos: tipo 'pedra' (pula), 'barreira' (desvia), 'estrela' (pega)
  function spawn() {
    const nivel = Math.min(n, 25);
    const faixas = [-1, 0, 1];
    const r = Math.random();
    if (r < 0.32) { // fileira de estrelas
      const l = pick(faixas); for (let k = 0; k < 4; k++) G.objs.push({ t: 'estrela', l, d: 1 + k * 0.06 });
    } else if (r < 0.62 || pequeno) {
      const l = pick(faixas); G.objs.push({ t: 'pedra', l, d: 1, e: pick(['🪨', '🪵', '🧱']) });
      if (!pequeno && nivel > 4 && Math.random() < 0.35) G.objs.push({ t: 'pedra', l: pick(faixas.filter((x) => x !== l)), d: 1, e: '🪨' });
    } else {
      const livre = pick(faixas), bloq = faixas.filter((x) => x !== livre);
      const qtd = nivel > 8 && Math.random() < 0.5 ? 2 : 1;
      for (const l of bloq.slice(0, qtd)) G.objs.push({ t: 'barreira', l, d: 1, e: pick(['🚧', '🚌', '🌳']) });
      G.objs.push({ t: 'estrela', l: livre, d: 1.02 });
    }
    G.gap = rnd(0.42, 0.7) - Math.min(nivel, 20) * 0.008;
  }

  // projeção: d=0 perto (embaixo), d=1 longe (horizonte)
  const proj = (l, d, w, h) => { const hz = h * 0.34, p = 1 / (1 + d * 6); return { x: w / 2 + l * w * 0.26 * p * 1.25, y: hz + (h * 0.9 - hz) * p, s: p }; };

  function loop(t) {
    if (!vivo) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    const w = S.w, h = S.h, g = S.g; g.setTransform(S.d, 0, 0, S.d, 0, 0);
    if (!G.fim) {
      G.vel = vel0 + Math.min(0.25, G.dist / meta * 0.18);
      G.dist += G.vel * dt * 60; G.scroll += G.vel * dt * 2.2;
      G.gap -= G.vel * dt; if (G.gap <= 0) spawn();
      // pulo
      if (G.jy > 0 || G.jv > 0) { G.jy += G.jv * dt; G.jv -= 7.5 * dt; if (G.jy <= 0) { G.jy = 0; G.jv = 0; } }
      for (const o of G.objs) o.d -= G.vel * dt;
      // colisões perto do corredor
      for (const o of G.objs) {
        if (o.done || o.d > 0.06 || o.d < -0.02 || o.l !== G.lane) continue;
        if (o.t === 'estrela') { o.done = true; G.estrelas++; msfx.pop(G.estrelas % 8); }
        else if (o.t === 'pedra' && G.jy > 0.25) { /* pulou por cima */ }
        else if (G.hit <= 0) {
          o.done = true; G.hit = 1.1; msfx.no();
          if (!pequeno) { G.vidas--; if (G.vidas > 0) { const fam = famDe(); recado(fam.length ? `${(fam[0].quem ? fam[0].quem + ' ' : '') + fam[0].nome}: cuidado, ${esc.nome}!` : `Cuidado, ${esc.nome}!`); }; }
          else G.dist = Math.max(0, G.dist - 15);
        }
      }
      G.objs = G.objs.filter((o) => o.d > -0.1 && !(o.done && o.t === 'estrela'));
      if (G.hit > 0) G.hit -= dt;
      G.x += (G.lane - G.x) * Math.min(1, dt * 14);
      if (G.recT > 0) G.recT -= dt;
      // marcos de incentivo
      const pct = G.dist / meta;
      if (!G.m50 && pct >= 0.5) { G.m50 = 1; const fam = famDe(), f = pick(fam.length ? fam : [{ quem: '', nome: 'Torcida' }]); recado(`${(f.quem ? f.quem + ' ' : '') + f.nome}: metade do caminho, vai ${esc.nome}!`); }
      ui.info(`<b>${Math.min(meta, Math.floor(G.dist))}</b>/${meta} m · ⭐ ${G.estrelas}${pequeno ? '' : ` · ${'❤️'.repeat(Math.max(0, G.vidas))}`}`);
      if (!pequeno && G.vidas <= 0) { G.fim = true; msfx.lose(); timers.push(setTimeout(() => ui.lose(`${esc.nome} bateu! Toque nos lados para desviar e no corredor para pular.`), 800)); }
      else if (G.dist >= meta) {
        G.fim = true; msfx.win(); G.conf = confetti(90, w, h);
        const perdas = vidasIni - G.vidas, stars = pequeno ? 3 : perdas === 0 && G.estrelas >= 8 ? 3 : perdas <= 1 ? 2 : 1;
        falar(`Chegou, ${esc.nome}!`);
        timers.push(setTimeout(() => ui.win({ stars }), 1300));
      }
    }
    desenhar(g, w, h, dt);
  }

  function desenhar(g, w, h, dt) {
    const hz = h * 0.34;
    // céu
    let gr = g.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, '#5bb8ff'); gr.addColorStop(1, '#cdefff'); g.fillStyle = gr; g.fillRect(0, 0, w, hz + 1);
    g.font = `${Math.round(h * 0.07)}px system-ui`; g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('☁️', (w * 0.2 + G.scroll * 6) % (w + 80) - 40, hz * 0.3); g.fillText('☁️', (w * 0.75 + G.scroll * 4) % (w + 80) - 40, hz * 0.55);
    // grama
    gr = g.createLinearGradient(0, hz, 0, h); gr.addColorStop(0, '#9be07a'); gr.addColorStop(1, '#4fb35a'); g.fillStyle = gr; g.fillRect(0, hz, w, h - hz);
    // pista (trapézio)
    const a = proj(-1.6, 1, w, h), b = proj(1.6, 1, w, h), c = proj(1.6, 0, w, h), d0 = proj(-1.6, 0, w, h);
    g.fillStyle = '#5b6170'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x + w * 0.1, h); g.lineTo(d0.x - w * 0.1, h); g.closePath(); g.fill();
    // faixas tracejadas (movem com o scroll)
    g.strokeStyle = '#fff'; g.lineWidth = 2;
    for (const l of [-0.5, 0.5]) {
      for (let k = 0; k < 12; k++) {
        const d1 = ((k / 12) - (G.scroll % (1 / 12))) , d2 = d1 + 0.035; if (d1 < 0 || d2 > 1) continue;
        const p1 = proj(l, d1, w, h), p2 = proj(l, d2, w, h); g.lineWidth = Math.max(1, 6 * p1.s); g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.stroke();
      }
    }
    // bordas vermelho/branco
    for (const l of [-1.6, 1.6]) for (let k = 0; k < 14; k++) {
      const d1 = (k / 14) - (G.scroll % (1 / 14)); if (d1 < 0) continue; const p1 = proj(l, d1, w, h), p2 = proj(l, Math.min(1, d1 + 1 / 28), w, h);
      g.strokeStyle = k % 2 ? '#ff5d73' : '#fff'; g.lineWidth = Math.max(2, 10 * p1.s); g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.stroke();
    }
    // linha de chegada perto do fim
    const falta = (meta - G.dist) / 60;
    if (falta < 1 && falta > 0) { const p = proj(0, falta, w, h); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(p.x - w * 0.42 * p.s, p.y - 6 * p.s, w * 0.84 * p.s, 12 * p.s); g.font = `${Math.round(40 * p.s + 10)}px system-ui`; g.fillText('🏁', p.x, p.y - 30 * p.s); }
    // objetos (de longe para perto)
    const os = [...G.objs].filter((o) => o.d >= -0.05 && o.d <= 1).sort((x, y) => y.d - x.d);
    for (const o of os) {
      const p = proj(o.l, Math.max(0, o.d), w, h), sz = Math.round((o.t === 'barreira' ? 170 : o.t === 'estrela' ? 90 : 115) * p.s * (h / 700) + 8);
      g.font = `${sz}px system-ui`;
      g.fillStyle = '#000';
      if (o.t === 'estrela') { g.fillText('⭐', p.x, p.y - sz * 0.6 - Math.sin(G.scroll * 8 + o.d * 9) * 4 * p.s); }
      else { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(p.x, p.y, sz * 0.45, sz * 0.12, 0, 0, 7); g.fill(); g.fillStyle = '#000'; g.fillText(o.e, p.x, p.y - sz * 0.42); }
    }
    // corredor
    const pc = proj(G.x, 0, w, h), sc = h / 700, base = pc.y - 6;
    const pulo = G.jy * 120 * sc, bob = G.fim ? 0 : Math.abs(Math.sin(G.scroll * 14)) * 5 * sc;
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(pc.x, base, 46 * sc * (1 - G.jy * 0.25), 12 * sc, 0, 0, 7); g.fill();
    const y = base - pulo - bob;
    if (!(G.hit > 0 && Math.floor(G.hit * 12) % 2)) {
      roundRect(g, pc.x - 30 * sc, y - 92 * sc, 60 * sc, 62 * sc, 22 * sc); g.fillStyle = cor; g.fill();
      g.fillStyle = '#33414f'; const pe = Math.sin(G.scroll * 14) * 10 * sc; g.fillRect(pc.x - 18 * sc, y - 34 * sc + pe, 12 * sc, 34 * sc - pe); g.fillRect(pc.x + 6 * sc, y - 34 * sc - pe, 12 * sc, 34 * sc + pe);
      g.font = `${Math.round(78 * sc)}px system-ui`; g.fillStyle = '#000'; g.fillText(esc.e, pc.x, y - 118 * sc);
    }
    // nome sobre o corredor
    g.font = `800 ${Math.round(18 * sc + 6)}px system-ui`; const tw = g.measureText(esc.nome).width + 18;
    roundRect(g, pc.x - tw / 2, y - 186 * sc, tw, 28 * sc + 6, 14); g.fillStyle = 'rgba(255,255,255,.92)'; g.fill(); g.fillStyle = '#1d2b4a'; g.fillText(esc.nome, pc.x, y - 186 * sc + 14 * sc + 3);
    // barra de progresso
    const pr = clamp(G.dist / meta, 0, 1); roundRect(g, 14, 12, w - 28, 12, 6); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(); roundRect(g, 14, 12, Math.max(12, (w - 28) * pr), 12, 6); g.fillStyle = '#ff8a2a'; g.fill();
    g.font = '20px system-ui'; g.fillStyle = '#000'; g.fillText(esc.e, 14 + (w - 28) * pr, 18);
    // recado da família
    if (G.recT > 0 && G.recado) { g.font = `800 ${Math.round(Math.min(22, w / 22))}px system-ui`; const rw = Math.min(w - 30, g.measureText(G.recado).width + 30); roundRect(g, w / 2 - rw / 2, hz * 0.62, rw, 40, 20); g.fillStyle = 'rgba(29,43,74,.85)'; g.fill(); g.fillStyle = '#fff'; g.fillText(G.recado, w / 2, hz * 0.62 + 20, rw - 20); }
    if (G.conf.length) drawConfetti(g, G.conf, dt, h);
  }

  return {
    destroy() {
      vivo = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout);
      cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointerup', onUp); window.removeEventListener('keydown', onKey);
      try { S && S.stop && S.stop(); } catch {}
      st.remove(); wrap.remove();
    },
  };
}
