// Corrida Infinita — corre sozinho, toque para pular (toque duplo = pulo duplo).
// A cada trecho, um desafio rápido (cor, número, letra, conta) ensina a reconhecer e calcular correndo.
import { msfx, fitCanvas, roundRect, confetti, drawConfetti, clamp } from '../common.js';

const CORES = { VERDE: '#2fb67c', AZUL: '#2e8bff', VERMELHO: '#ff3b3b', AMARELO: '#ffc21a', ROXO: '#8e5cf7', LARANJA: '#ff8a2a', ROSA: '#ff70c8' };
const sem = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const mist = (a) => a.sort(() => Math.random() - 0.5);
function falar(t) { try { const u = new SpeechSynthesisUtterance(String(t)); u.lang = 'pt-BR'; u.rate = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} }

// gera um desafio educativo: { txt, fala, opcoes:[{rot, cor, certo}] }
function geraDesafio(idade, n, k, C) {
  const nomes = [C.crianca, ...(C.familia || []).map((f) => f.nome)].map(sem).filter((s) => s.length >= 2);
  const tipos = idade <= 5 ? ['cor', 'num', 'cor'] : idade <= 6 ? ['cor', 'num', 'letra', 'num'] : idade <= 8 ? ['num', 'soma', 'letra', 'maior', 'soma'] : ['mult', 'soma', 'par', 'mult', 'letra'];
  const tipo = tipos[(k + n) % tipos.length];
  const numOps = (certo, faixa) => {
    const s = new Set([certo]);
    while (s.size < 3) { const v = Math.max(0, certo + ri(-faixa, faixa)); s.add(v); }
    return mist([...s].map((v) => ({ rot: String(v), certo: v === certo })));
  };
  if (tipo === 'cor') {
    const nomesCor = mist(Object.keys(CORES)).slice(0, 3);
    return { txt: `pegue a cor ${nomesCor[0]}`, fala: `Pegue a cor ${nomesCor[0].toLowerCase()}`, opcoes: mist(nomesCor.map((c, i) => ({ rot: '', cor: CORES[c], certo: i === 0 }))) };
  }
  if (tipo === 'num') {
    const max = idade <= 5 ? 5 : idade <= 6 ? 9 : 20, v = ri(1, max);
    return { txt: `pegue o número ${v}`, fala: `Pegue o número ${v}`, opcoes: numOps(v, Math.min(4, max - 1)).map((o) => (Number(o.rot) < 1 ? { ...o, rot: String(v + 2) } : o)) };
  }
  if (tipo === 'letra' && nomes.length) {
    const nm = nomes[k % nomes.length], l = nm[0];
    const outras = mist('ABDEFGILMNOPRSTUV'.split('').filter((x) => x !== l)).slice(0, 2);
    return { txt: `pegue a letra ${l} de ${nm}`, fala: `Pegue a letra ${l.toLowerCase()}, de ${nm.toLowerCase()}`, opcoes: mist([{ rot: l, certo: true }, ...outras.map((x) => ({ rot: x, certo: false }))]) };
  }
  if (tipo === 'maior') {
    const s = new Set(); while (s.size < 3) s.add(ri(1, 20));
    const arr = [...s], m = Math.max(...arr);
    return { txt: 'pegue o MAIOR número', fala: 'Pegue o maior número', opcoes: arr.map((v) => ({ rot: String(v), certo: v === m })) };
  }
  if (tipo === 'par') {
    const par = ri(1, 10) * 2, imp = mist([1, 3, 5, 7, 9, 11, 13, 15, 17, 19]).slice(0, 2);
    return { txt: 'pegue o número PAR', fala: 'Pegue o número par', opcoes: mist([{ rot: String(par), certo: true }, ...imp.map((v) => ({ rot: String(v), certo: false }))]) };
  }
  if (tipo === 'mult') {
    const a = ri(2, Math.min(9, 4 + n)), b = ri(2, Math.min(9, 4 + n));
    return { txt: `pegue ${a} × ${b}`, fala: `Pegue ${a} vezes ${b}`, opcoes: numOps(a * b, 5) };
  }
  // soma
  const lim = idade <= 6 ? 5 : idade <= 8 ? 10 : 20, a = ri(1, lim), b = ri(1, lim);
  return { txt: `pegue ${a} + ${b}`, fala: `Pegue ${a} mais ${b}`, opcoes: numOps(a + b, 3) };
}

export function start(ui, n) {
  const idade = Number(globalThis.MJ_IDADE) || 6;
  const C = globalThis.MJ_CRIANCA || {};
  const nome = C.crianca || 'Você';
  const menina = C.sexo === 'menina';
  const fam = C.familia && C.familia.length ? C.familia : [{ quem: 'Vovó', nome: '' }];
  const quem = (i) => { const f = fam[i % fam.length]; return `${f.quem || ''} ${f.nome || ''}`.trim(); };
  const teste = new URLSearchParams(location.search).get('teste') === '1';

  const META = Math.round((300 + (n - 1) * 100 + (idade >= 9 ? 100 : 0)) / 50) * 50;
  const VIDAS = idade <= 6 ? 3 : idade <= 8 ? 2 : 1;
  const AIR = idade <= 6 ? 0.9 : 0.82; // tempo no ar de um pulo (s)
  const TRAVESSIA = (idade <= 6 ? 2.7 : idade <= 8 ? 2.3 : 1.95) * Math.max(0.72, 1 - (n - 1) * 0.035); // s para um obstáculo cruzar a tela
  const MPS = 8 + (idade - 5) * 0.35 + (n - 1) * 0.25; // metros por segundo
  const ALTOS = idade >= 7 && n >= 2; // troncos altos (pulo duplo ajuda)

  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:absolute;inset:0;touch-action:none;user-select:none;-webkit-user-select:none';
  const cv = document.createElement('canvas'); cv.setAttribute('aria-label', `Corrida de ${nome}`); wrap.appendChild(cv);
  ui.stage.appendChild(wrap);

  // estado
  let y = 0, vy = 0, pulos = 0, noChao = true, fase = 'parado', metros = 0, vidas = VIDAS, inv = 0, moedas = 0, estrelas = 0, acertos = 0, desafios = 0, batidas = 0;
  let obs = [], itens = [], orbs = [], nuvens = [], conf = [], fx = [], desafio = null, proxObs = 0, proxDesafio = 5.5, tCorr = 0, perna = 0, banner = null, chegada = null, raf = 0, last = 0, tremor = 0, acabou = false, kDes = 0;
  let W = 0, Hh = 0, H = 100, GY = 0, PX = 0, g = 0, v0 = 0, speed = 0, speed0 = 0, ceu = null;
  const fit = fitCanvas(cv, (f) => medidas(f));
  function medidas(f) {
    W = f.w; Hh = f.h;
    H = clamp(Math.min(Hh * 0.26, W * 0.3), 76, 210); // personagem GRANDE
    GY = Hh * 0.84; PX = Math.max(W * 0.16, H * 0.45 + 8);
    const A = H * 1.75; g = (8 * A) / (AIR * AIR); v0 = (g * AIR) / 2;
    const larg = H * 0.44 + H * 0.62; // corpo + maior obstáculo baixo
    speed0 = Math.max(W / TRAVESSIA, (1.6 * larg) / (0.8 * AIR));
    speed = speed0 * (1 + Math.min(0.18, metros / META * 0.18));
    ceu = f.g.createLinearGradient(0, 0, 0, GY);
    ceu.addColorStop(0, '#7cc8ff'); ceu.addColorStop(0.7, '#c9ecff'); ceu.addColorStop(1, '#fff3c4');
  }

  medidas(fit);
  for (let i = 0; i < 4; i++) nuvens.push({ x: Math.random() * W, y: rnd(0.08, 0.4) * GY, s: rnd(0.6, 1.2) });

  function pular() {
    if (acabou) return;
    if (fase === 'parado') { fase = 'correndo'; msfx.tap(); banner = { t: `Vai, ${nome}!`, life: 1.3 }; return; }
    if (fase !== 'correndo') return;
    if (noChao) { vy = v0; noChao = false; pulos = 1; msfx.lift(); }
    else if (pulos < 2) { vy = v0 * 0.85; pulos = 2; msfx.tap(); fx.push({ x: PX, y: GY - y, life: 0.35, tipo: 'anel' }); }
  }

  // ---------- geração do mundo ----------
  function criaObstaculo(x) {
    const tipos = ['pedra', 'caixa', 'cone', 'arbusto'];
    if (ALTOS && Math.random() < 0.25) tipos.push('tronco', 'tronco');
    const t = pick(tipos);
    const dims = { pedra: [0.55, 0.4], caixa: [0.5, 0.52], cone: [0.4, 0.6], arbusto: [0.62, 0.42], tronco: [0.5, 0.98] }[t];
    const o = { t, x, w: dims[0] * H, h: dims[1] * H };
    obs.push(o);
    // arco de moedas por cima: mostra o caminho do pulo
    const nm = 3, alt = o.h + H * 0.55;
    for (let i = 0; i < nm; i++) {
      const f = (i + 1) / (nm + 1);
      itens.push({ t: Math.random() < 0.12 && i === 1 ? 'estrela' : 'moeda', x: x + o.w / 2 + (f - 0.5) * speed * AIR * 0.7, y: GY - alt * (0.75 + 0.25 * Math.sin(f * Math.PI)), pega: false });
    }
  }
  function linhaMoedas(x) {
    const k = ri(3, 5);
    for (let i = 0; i < k; i++) itens.push({ t: 'moeda', x: x + i * H * 0.55, y: GY - H * 0.5, pega: false });
  }
  function iniciaDesafio() {
    const d = geraDesafio(idade, n, kDes++, C);
    const autor = quem(kDes + n);
    desafio = { ...d, autor, pegou: false, fim: 0 };
    desafios++;
    banner = { t: `${autor}: ${d.txt}!`, life: 99, des: true };
    if (idade <= 7) falar(d.fala);
    // 3 bolhas seguidas, sem obstáculos no meio; alterna baixo/alto
    const base = W + speed * 1.2, passo = speed * Math.max(0.95, AIR * 1.25);
    d.opcoes.forEach((o, i) => {
      const alto = i === 1 ? Math.random() < 0.6 : Math.random() < 0.35;
      orbs.push({ ...o, x: base + i * passo, yc: alto ? GY - H * 1.95 : GY - H * 0.5, r: H * 0.34, pega: false, fase: Math.random() * 6 });
    });
    desafio.fim = base + 2 * passo + H; // posição do fim da sequência (anda junto com o mundo)
  }

  // ---------- atualização ----------
  function atualiza(dt) {
    if (fase === 'parado' || fase === 'morto') { perna += dt * 2; return; }
    tCorr += dt;
    if (fase === 'correndo') {
      metros += MPS * dt;
      speed = speed0 * (1 + Math.min(0.18, (metros / META) * 0.18));
    }
    const dx = speed * dt;
    perna += dt * (speed / H) * 1.25;
    // física do pulo
    if (!noChao) {
      vy -= g * dt; y += vy * dt;
      if (y <= 0) { y = 0; vy = 0; noChao = true; pulos = 0; }
    }
    if (inv > 0) inv -= dt;
    if (tremor > 0) tremor -= dt;
    // mundo anda
    obs.forEach((o) => (o.x -= dx)); itens.forEach((o) => (o.x -= dx)); orbs.forEach((o) => (o.x -= dx));
    nuvens.forEach((nv) => { nv.x -= dx * 0.08 * nv.s; if (nv.x < -120) { nv.x = W + 60; nv.y = rnd(0.08, 0.4) * GY; } });
    if (desafio) desafio.fim -= dx;
    if (chegada) chegada.x -= dx;
    obs = obs.filter((o) => o.x + o.w > -20); itens = itens.filter((o) => o.x > -40 && !o.pega); orbs = orbs.filter((o) => o.x > -H && !o.pega);

    // geração
    const ultimoX = Math.max(W * 0.6, ...obs.map((o) => o.x + o.w), ...orbs.map((o) => o.x + o.r));
    if (fase === 'correndo' && !chegada) {
      if (!desafio && tCorr >= proxDesafio && metros < META - 40) { iniciaDesafio(); }
      if (!desafio) {
        proxObs -= dx;
        if (proxObs <= 0 && ultimoX < W + 10) {
          if (metros < META - 25) {
            criaObstaculo(W + 20);
            if (Math.random() < 0.45) linhaMoedas(W + 20 + speed * AIR * rnd(1.1, 1.4));
          }
          const [a, b] = idade <= 6 ? [1.7, 2.9] : idade <= 8 ? [1.5, 2.6] : [1.45, 2.4];
          proxObs = speed * AIR * rnd(a, b);
        }
      }
      if (metros >= META) { chegada = { x: W + H }; banner = { t: `Chegada! ${quem(n)} está esperando!`, life: 99 }; }
    }
    if (desafio && desafio.fim < PX) {
      if (!desafio.pegou) { banner = { t: 'Passou! Fica para o próximo desafio.', life: 1.6 }; }
      desafio = null; proxDesafio = tCorr + rnd(8, 11); proxObs = speed * AIR * 0.8;
      if (!banner || banner.des) banner = null;
    }
    // colisões
    const top = GY - y - H * 0.95, bot = GY - y, esq = PX - H * 0.2, dir = PX + H * 0.2;
    for (const o of obs) {
      const m = o.w * 0.14;
      if (inv <= 0 && o.x + m < dir && o.x + o.w - m > esq && GY - o.h + o.h * 0.12 < bot) { batida(); break; }
    }
    for (const it of itens) {
      if (!it.pega && Math.abs(it.x - PX) < H * 0.38 && it.y > top - H * 0.15 && it.y < bot + H * 0.1) {
        it.pega = true;
        if (it.t === 'moeda') { moedas++; msfx.tap(); } else { estrelas++; msfx.star(1); }
        fx.push({ x: it.x, y: it.y, life: 0.5, tipo: it.t === 'moeda' ? '+1' : '⭐' });
      }
    }
    for (const o of orbs) {
      if (o.pega || o.some) continue;
      const cx = clamp(o.x, esq, dir), cy = clamp(o.yc, top, bot);
      if (Math.hypot(o.x - cx, o.yc - cy) < o.r + H * 0.06) {
        o.pega = true;
        if (o.certo) {
          acertos++; estrelas += 3; desafio && (desafio.pegou = true); msfx.special();
          conf.push(...confetti(40, W, 10).map((c) => ({ ...c, x: o.x + rnd(-40, 40), y: o.yc })));
          banner = { t: pick(['Isso! ', 'Acertou! ', 'Muito bem! ']) + (o.rot || 'Cor certa!'), life: 1.6 };
          falar(pick(['Isso!', 'Acertou!', 'Muito bem!']));
          orbs.forEach((q) => { if (!q.certo) q.some = true; });
        } else {
          msfx.no();
          const certo = orbs.find((q) => q.certo);
          banner = { t: `Ops! ${o.rot ? 'Esse é o ' + o.rot : 'Cor errada'}.${certo && !certo.pega ? ' Tente o próximo!' : ''}`, life: 1.6 };
          if (desafio) banner.des = true;
        }
        fx.push({ x: o.x, y: o.yc, life: 0.5, tipo: o.certo ? '⭐+3' : '✖' });
      }
    }
    if (chegada && chegada.x <= PX) vitoria();
    if (banner && (banner.life -= dt) <= 0) banner = desafio && !desafio.pegou ? { t: `${desafio.autor}: ${desafio.txt}!`, life: 99, des: true } : null;
    fx.forEach((f) => (f.life -= dt)); fx = fx.filter((f) => f.life > 0);
  }
  function batida() {
    if (teste) globalThis.__corridaBateu = (globalThis.__corridaBateu || []).concat([obs.filter((o) => o.x < PX + H).map((o) => o.t + ':' + Math.round(o.x - PX)).join(',') + ' y=' + Math.round(y)]);
    batidas++; vidas--; inv = 1.6; tremor = 0.3; msfx.blast();
    if (navigator.vibrate) try { navigator.vibrate(80); } catch {}
    if (vidas <= 0) {
      fase = 'morto'; acabou = true; hud();
      setTimeout(() => ui.lose(`${nome} bateu! Toque para pular antes do obstáculo.`), 700);
      return;
    }
    banner = { t: `Ai! Restam ${vidas} ${vidas > 1 ? 'corações' : 'coração'}`, life: 1.4 };
  }
  function vitoria() {
    if (acabou) return; acabou = true; fase = 'fim'; msfx.win();
    conf.push(...confetti(110, W, Hh));
    banner = { t: `Uhuul, ${nome}! ${META} metros!`, life: 99 };
    const stars = batidas === 0 && acertos >= Math.ceil(desafios * 0.6) ? 3 : batidas <= 1 ? 2 : 1;
    setTimeout(() => ui.win({ stars }), 1300);
  }

  // ---------- desenho ----------
  function desenhaPersonagem(G, x, py, t) {
    const h = H, chao = noChao && fase !== 'parado';
    // sombra
    const sc = 1 - Math.min(0.6, y / (h * 2.5));
    G.fillStyle = 'rgba(29,35,80,.18)'; G.beginPath(); G.ellipse(x, GY + 2, h * 0.3 * sc, h * 0.06 * sc, 0, 0, 7); G.fill();
    if (inv > 0 && Math.floor(inv * 12) % 2) return;
    const camisa = menina ? '#ff5c8a' : '#2e8bff', calca = menina ? '#7c4dff' : '#1d2350', pele = '#ffd2ad';
    const sw = chao ? Math.sin(perna * Math.PI) * 0.75 : fase === 'parado' ? 0 : -0.5;
    const quadril = py - h * 0.3;
    G.lineCap = 'round';
    // pernas
    for (const s of [1, -1]) {
      const a = sw * s, cx = x + Math.sin(a) * h * 0.28, cy = quadril + Math.cos(a) * h * 0.28;
      G.strokeStyle = calca; G.lineWidth = h * 0.13; G.beginPath(); G.moveTo(x, quadril); G.lineTo(cx, cy); G.stroke();
      G.fillStyle = '#ff8a2a'; G.beginPath(); G.ellipse(cx + h * 0.05, cy, h * 0.1, h * 0.055, 0, 0, 7); G.fill();
    }
    // braço de trás
    const ombro = py - h * 0.56;
    G.strokeStyle = pele; G.lineWidth = h * 0.09;
    G.beginPath(); G.moveTo(x - h * 0.12, ombro); G.lineTo(x - h * 0.12 - Math.sin(sw) * h * 0.24, ombro + Math.cos(sw) * h * 0.22); G.stroke();
    // corpo
    G.fillStyle = camisa; roundRect(G, x - h * 0.22, py - h * 0.64, h * 0.44, h * 0.38, h * 0.13); G.fill();
    G.fillStyle = '#ffffff'; G.font = `900 ${h * 0.16}px sans-serif`; G.textAlign = 'center'; G.textBaseline = 'middle';
    G.fillText(sem(nome)[0] || '★', x, py - h * 0.46);
    // braço da frente
    G.strokeStyle = pele; G.lineWidth = h * 0.09;
    G.beginPath(); G.moveTo(x + h * 0.1, ombro); G.lineTo(x + h * 0.1 + Math.sin(sw) * h * 0.24, ombro + Math.cos(sw) * h * 0.22); G.stroke();
    G.fillStyle = pele; G.beginPath(); G.arc(x + h * 0.1 + Math.sin(sw) * h * 0.24, ombro + Math.cos(sw) * h * 0.22, h * 0.06, 0, 7); G.fill();
    // cabeça
    const hy = py - h * 0.8, hr = h * 0.2;
    if (menina) { G.fillStyle = '#5a3418'; G.beginPath(); G.arc(x - hr * 0.95, hy + hr * 0.2, hr * 0.42, 0, 7); G.fill(); }
    G.fillStyle = pele; G.beginPath(); G.arc(x, hy, hr, 0, 7); G.fill();
    G.fillStyle = '#5a3418'; G.beginPath(); G.arc(x - hr * 0.1, hy - hr * 0.15, hr * 1.02, Math.PI * 1.05, Math.PI * 1.95); G.fill();
    if (menina) { G.fillStyle = '#ffc21a'; G.beginPath(); G.arc(x - hr * 0.75, hy - hr * 0.75, hr * 0.28, 0, 7); G.fill(); }
    else { G.fillStyle = '#ff3b3b'; G.beginPath(); G.arc(x, hy - hr * 0.25, hr * 1.02, Math.PI, Math.PI * 2); G.fill(); G.fillRect(x, hy - hr * 0.3, hr * 1.25, hr * 0.22); }
    G.fillStyle = '#1d2350'; G.beginPath(); G.arc(x + hr * 0.42, hy - hr * 0.02, hr * 0.13, 0, 7); G.fill();
    G.fillStyle = '#fff'; G.beginPath(); G.arc(x + hr * 0.46, hy - hr * 0.07, hr * 0.05, 0, 7); G.fill();
    G.strokeStyle = '#1d2350'; G.lineWidth = Math.max(2, h * 0.02); G.beginPath(); G.arc(x + hr * 0.38, hy + hr * 0.3, hr * 0.28, 0.1, Math.PI * 0.75); G.stroke();
    G.fillStyle = 'rgba(255,92,138,.45)'; G.beginPath(); G.arc(x + hr * 0.1, hy + hr * 0.32, hr * 0.15, 0, 7); G.fill();
    // plaquinha com o nome
    const ny = hy - hr - h * 0.2, fs = clamp(h * 0.17, 14, 28);
    G.font = `400 ${fs}px ${FF}`;
    const tw = G.measureText(nome).width + fs;
    G.fillStyle = 'rgba(255,255,255,.95)'; roundRect(G, x - tw / 2, ny - fs * 0.75, tw, fs * 1.5, fs * 0.6); G.fill();
    G.strokeStyle = camisa; G.lineWidth = 2.5; G.stroke();
    G.fillStyle = '#1d2350'; G.fillText(nome, x, ny + fs * 0.05);
    void t;
  }
  function desenhaObs(G, o) {
    const x = o.x, b = GY, w = o.w, h = o.h;
    if (o.t === 'pedra') { G.fillStyle = '#8b93a8'; G.beginPath(); G.ellipse(x + w / 2, b - h / 2, w / 2, h / 2, 0, Math.PI, 0); G.lineTo(x + w, b); G.lineTo(x, b); G.fill(); G.fillStyle = '#b4bccd'; G.beginPath(); G.ellipse(x + w * 0.38, b - h * 0.65, w * 0.14, h * 0.12, -0.4, 0, 7); G.fill(); }
    else if (o.t === 'caixa') { G.fillStyle = '#c98a3c'; roundRect(G, x, b - h, w, h, 6); G.fill(); G.strokeStyle = '#8d5a1e'; G.lineWidth = 3; G.strokeRect(x + 4, b - h + 4, w - 8, h - 8); G.beginPath(); G.moveTo(x + 4, b - h + 4); G.lineTo(x + w - 4, b - 4); G.moveTo(x + w - 4, b - h + 4); G.lineTo(x + 4, b - 4); G.stroke(); }
    else if (o.t === 'cone') { G.fillStyle = '#ff7a2f'; G.beginPath(); G.moveTo(x + w / 2, b - h); G.lineTo(x + w, b); G.lineTo(x, b); G.fill(); G.fillStyle = '#fff'; G.beginPath(); G.moveTo(x + w * 0.32, b - h * 0.45); G.lineTo(x + w * 0.68, b - h * 0.45); G.lineTo(x + w * 0.76, b - h * 0.28); G.lineTo(x + w * 0.24, b - h * 0.28); G.fill(); }
    else if (o.t === 'arbusto') { G.fillStyle = '#2fa45a'; for (const [dx, r] of [[0.25, 0.3], [0.55, 0.38], [0.8, 0.26]]) { G.beginPath(); G.arc(x + w * dx, b - h * 0.42, w * r, 0, 7); G.fill(); } G.fillRect(x, b - h * 0.42, w, h * 0.42); G.fillStyle = '#ff5c8a'; G.beginPath(); G.arc(x + w * 0.5, b - h * 0.75, w * 0.06, 0, 7); G.fill(); }
    else { G.fillStyle = '#9a6233'; roundRect(G, x, b - h, w, h, w * 0.2); G.fill(); G.fillStyle = '#c98a3c'; G.beginPath(); G.ellipse(x + w / 2, b - h + w * 0.18, w * 0.42, w * 0.16, 0, 0, 7); G.fill(); G.strokeStyle = '#7a4a22'; G.lineWidth = 2; for (let k = 1; k < 4; k++) { G.beginPath(); G.moveTo(x + w * 0.2, b - h * k / 4); G.lineTo(x + w * 0.5, b - h * k / 4 + 6); G.stroke(); } }
  }
  const FF = (getComputedStyle(document.documentElement).getPropertyValue('--display') || 'sans-serif').trim();
  function draw(dt, t) {
    const G = fit.g, d = fit.d;
    G.setTransform(d, 0, 0, d, 0, 0);
    if (tremor > 0) G.translate(rnd(-4, 4), rnd(-3, 3));
    G.fillStyle = ceu; G.fillRect(-10, -10, W + 20, GY + 10);
    // sol e nuvens
    G.fillStyle = '#ffe066'; G.beginPath(); G.arc(W * 0.85, GY * 0.18, Math.min(W, Hh) * 0.07, 0, 7); G.fill();
    G.fillStyle = 'rgba(255,255,255,.92)';
    for (const nv of nuvens) { const s = H * 0.35 * nv.s; G.beginPath(); G.arc(nv.x, nv.y, s, 0, 7); G.arc(nv.x + s, nv.y - s * 0.4, s * 1.15, 0, 7); G.arc(nv.x + s * 2.1, nv.y, s * 0.9, 0, 7); G.fill(); }
    // morros (paralaxe)
    const off = (tCorr * speed) * 0.15;
    G.fillStyle = '#a8e08a'; G.beginPath(); G.moveTo(0, GY);
    for (let i = 0; i <= 16; i++) { const xx = (i / 16) * W; G.lineTo(xx, GY - H * 0.9 - Math.sin((xx + off) / (W * 0.18)) * H * 0.35); }
    G.lineTo(W, GY); G.fill();
    const off2 = (tCorr * speed) * 0.35;
    G.fillStyle = '#7fcf6a'; G.beginPath(); G.moveTo(0, GY);
    for (let i = 0; i <= 16; i++) { const xx = (i / 16) * W; G.lineTo(xx, GY - H * 0.45 - Math.sin((xx + off2) / (W * 0.11) + 1) * H * 0.2); }
    G.lineTo(W, GY); G.fill();
    // chão
    G.fillStyle = '#e9b874'; G.fillRect(0, GY, W, Hh - GY);
    G.fillStyle = '#58c75a'; G.fillRect(0, GY - 4, W, Math.max(10, H * 0.1));
    G.fillStyle = 'rgba(160,102,63,.35)';
    const listra = H * 0.9, deslo = (tCorr * speed) % listra;
    for (let xx = -deslo; xx < W; xx += listra) G.fillRect(xx, GY + H * 0.22, listra * 0.4, Math.max(4, H * 0.05));
    // chegada
    if (chegada) {
      const x = chegada.x; G.fillStyle = '#1d2350'; G.fillRect(x, GY - H * 2.2, 6, H * 2.2);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { G.fillStyle = (r + c) % 2 ? '#1d2350' : '#fff'; G.fillRect(x + 6 + c * H * 0.12, GY - H * 2.2 + r * H * 0.12, H * 0.12, H * 0.12); }
      G.font = `${H * 0.8}px sans-serif`; G.textAlign = 'center'; G.textBaseline = 'alphabetic'; G.fillText('🧑‍🤝‍🧑', x + H * 0.9, GY);
    }
    // obstáculos e itens
    obs.forEach((o) => desenhaObs(G, o));
    G.textAlign = 'center'; G.textBaseline = 'middle';
    for (const it of itens) {
      const bob = Math.sin(t * 6 + it.x * 0.02) * H * 0.03;
      if (it.t === 'moeda') {
        const r = H * 0.13; G.fillStyle = '#ffc21a'; G.beginPath(); G.ellipse(it.x, it.y + bob, r * Math.abs(Math.cos(t * 4 + it.x * 0.01)) + 2, r, 0, 0, 7); G.fill();
        G.strokeStyle = '#d99a00'; G.lineWidth = 2; G.stroke();
      } else { G.font = `${H * 0.32}px sans-serif`; G.fillText('⭐', it.x, it.y + bob); }
    }
    for (const o of orbs) {
      const bob = Math.sin(t * 3 + o.fase) * H * 0.06, cy = o.yc + bob;
      G.globalAlpha = o.some ? 0.35 : 1;
      G.fillStyle = o.cor || '#ffffff'; G.beginPath(); G.arc(o.x, cy, o.r, 0, 7); G.fill();
      G.lineWidth = 4; G.strokeStyle = '#1d2350'; G.stroke();
      G.fillStyle = 'rgba(255,255,255,.55)'; G.beginPath(); G.arc(o.x - o.r * 0.35, cy - o.r * 0.38, o.r * 0.22, 0, 7); G.fill();
      if (o.rot) { G.fillStyle = '#1d2350'; G.font = `400 ${o.r * (o.rot.length > 2 ? 0.8 : 1.05)}px ${FF}`; G.fillText(o.rot, o.x, cy + o.r * 0.06); }
      G.globalAlpha = 1;
    }
    // personagem
    desenhaPersonagem(G, PX, GY - y, t);
    // efeitos
    for (const f of fx) {
      if (f.tipo === 'anel') { G.strokeStyle = `rgba(255,255,255,${f.life * 2.5})`; G.lineWidth = 4; G.beginPath(); G.ellipse(f.x, f.y, H * 0.5 * (1.4 - f.life), H * 0.12, 0, 0, 7); G.stroke(); continue; }
      G.globalAlpha = Math.min(1, f.life * 2.5); G.fillStyle = '#1d2350'; G.font = `400 ${H * 0.22}px ${FF}`;
      G.fillText(f.tipo, f.x, f.y - (0.5 - f.life) * H * 0.8); G.globalAlpha = 1;
    }
    // barra de progresso
    const bw = Math.min(W - 32, 520), bx = (W - bw) / 2, by = Hh - Math.max(22, (Hh - GY) * 0.55), p = Math.min(1, metros / META);
    G.fillStyle = 'rgba(29,35,80,.25)'; roundRect(G, bx, by, bw, 12, 6); G.fill();
    G.fillStyle = '#ff5c8a'; roundRect(G, bx, by, Math.max(12, bw * p), 12, 6); G.fill();
    G.font = '18px sans-serif'; G.fillText('🏁', bx + bw + 4, by + 6);
    // faixa de mensagens
    const msg = banner ? banner.t : fase === 'parado' ? `Toque na tela para ${nome} correr!` : '';
    if (msg) {
      const fs = clamp(W / 24, 16, 26); G.font = `400 ${fs}px ${FF}`;
      const tw = Math.min(W - 20, G.measureText(msg).width + fs * 1.6), mx = (W - tw) / 2, my = 12;
      G.fillStyle = banner && banner.des ? 'rgba(255,194,26,.96)' : 'rgba(29,35,80,.86)'; roundRect(G, mx, my, tw, fs * 2, fs * 0.7); G.fill();
      G.fillStyle = banner && banner.des ? '#1d2350' : '#fff'; G.fillText(msg, W / 2, my + fs * 1.05, W - 36);
      if (fase === 'parado') { G.font = `${H * 0.4}px sans-serif`; G.fillText('👆', W / 2, GY * 0.5 + Math.sin(t * 5) * 8); }
    }
    if (conf.length) { G.setTransform(d, 0, 0, d, 0, 0); drawConfetti(G, conf, dt, Hh); conf = conf.filter((c) => c.y < Hh + 20); }
  }
  let hudT = 0;
  function hud() {
    ui.info(`🏃 <b>${Math.min(META, Math.floor(metros))}</b>/${META} m · 🪙 <b>${moedas}</b> · ⭐ <b>${estrelas}</b> · ${'❤️'.repeat(Math.max(0, vidas))}${'🤍'.repeat(VIDAS - Math.max(0, vidas))}`);
  }
  function loop(ts) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.033, (ts - (last || ts)) / 1000); last = ts;
    if (teste && piloto.on) piloto();
    atualiza(dt);
    draw(dt, ts / 1000);
    if ((hudT -= dt) <= 0) { hudT = 0.2; hud(); }
  }

  // ---------- controles ----------
  const toque = (e) => { if (e.target.closest && e.target.closest('.venceu, button')) return; e.preventDefault(); pular(); };
  ui.stage.addEventListener('pointerdown', toque);
  const tecla = (e) => { if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); if (!e.repeat) pular(); } };
  window.addEventListener('keydown', tecla);

  // ---------- modo de teste (?teste=1): piloto automático ----------
  const piloto = () => {
    if (fase === 'parado') return pular();
    if (fase !== 'correndo') return;
    const frente = PX + H * 0.2;
    const o = obs.find((q) => q.x > frente - 4);
    if (o) {
      const dist = o.x - frente;
      const alto = o.h > H * 0.8;
      if (noChao && dist > 0 && dist < speed * AIR * (alto ? 0.28 : 0.16)) pular();
      
    }
    const b = orbs.find((q) => !q.pega && q.x + q.r > PX - H * 0.2);
    if (b && noChao) {
      const dist = b.x - b.r - frente, alto = b.yc < GY - H;
      if (b.certo && alto && dist > 0 && dist < speed * AIR * 0.35) pular();
      if (!b.certo && !alto && dist > 0 && dist < speed * AIR * 0.12) pular();
    }
  };
  piloto.on = teste;
  if (teste) globalThis.__corrida = { piloto, get estado() { return { metros, META, vidas, fase, acertos, desafios, H, Hh }; } };

  ui.hint(idade <= 6 ? `Toque para ${nome} pular! Toque 2 vezes para pular mais alto.` : `Toque ou espaço = pular · toque duplo = pulo duplo · chegue a ${META} m e faça os desafios!`);
  hud();
  raf = requestAnimationFrame(loop);

  return {
    destroy() {
      cancelAnimationFrame(raf); acabou = true; fit.stop();
      ui.stage.removeEventListener('pointerdown', toque);
      window.removeEventListener('keydown', tecla);
      try { speechSynthesis.cancel(); } catch {}
      wrap.remove(); delete globalThis.__corrida;
    },
  };
}
