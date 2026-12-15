// Estoura Balões — cores, contagem e números (2+ anos), com a família nos balões.
import { msfx } from '../common.js';
import { isMuted } from '../../audio.js';

const CORES = [
  { id: 'vermelho', nome: 'vermelho', pl: 'vermelhos', c: '#ff4d5e' },
  { id: 'azul', nome: 'azul', pl: 'azuis', c: '#2e8bff' },
  { id: 'amarelo', nome: 'amarelo', pl: 'amarelos', c: '#ffc61a' },
  { id: 'verde', nome: 'verde', pl: 'verdes', c: '#22c55e' },
  { id: 'rosa', nome: 'rosa', pl: 'rosa', c: '#ff6fb5' },
  { id: 'roxo', nome: 'roxo', pl: 'roxos', c: '#8b5cf6' },
  { id: 'laranja', nome: 'laranja', pl: 'laranja', c: '#ff8a1f' },
];
const NUM = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove', 'vinte'];
const META = 8;

const CSS = `
.bal-root{position:absolute;inset:0;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none;
  background:linear-gradient(180deg,#7fd3ff 0%,#bfe9ff 55%,#e8fbff 85%,#b8f0a0 100%)}
.bal-sol{position:absolute;right:6%;top:10%;font-size:64px;opacity:.9;animation:bal-gira 18s linear infinite;pointer-events:none}
.bal-nuvem{position:absolute;font-size:56px;opacity:.85;pointer-events:none;animation:bal-nuv 40s linear infinite}
.bal-grama{position:absolute;left:0;right:0;bottom:0;height:28px;background:linear-gradient(#7ad35a,#4fb33b);pointer-events:none}
.bal-tarefa{position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:1;display:flex;align-items:center;gap:10px;max-width:calc(100% - 20px);
  background:var(--card);color:var(--ink);border:3px solid var(--ink);border-radius:20px;padding:8px 14px;font:400 clamp(18px,4.6vw,28px)/1.15 var(--display);
  box-shadow:0 5px 0 #1d235026;text-align:center;pointer-events:none}
.bal-tarefa i{flex:none;width:30px;height:36px;border-radius:50% 50% 46% 46%;border:2px solid #0002;box-shadow:inset -5px -6px 0 #0002}
.bal-tarefa b{font-weight:400;text-transform:uppercase}
.bal-tarefa.bal-nova{animation:bal-pulo .5s}
.bal-b{position:absolute;left:0;top:0;will-change:transform;cursor:pointer;touch-action:none}
.bal-b .bal-c{position:relative;width:var(--w);height:calc(var(--w)*1.2);border-radius:50% 50% 47% 47%/55% 55% 45% 45%;
  background:radial-gradient(circle at 32% 28%,#fff9 0 9%,transparent 10%),radial-gradient(circle at 50% 45%,var(--c),color-mix(in srgb,var(--c) 70%,#000) 100%);
  box-shadow:inset -8px -10px 0 #0000001f;display:grid;place-items:center;color:#fff;text-shadow:0 2px 0 #0005;
  font:400 calc(var(--w)*.38)/1 var(--display);transition:transform .15s}
.bal-b .bal-c small{font-size:calc(var(--w)*.2);line-height:1;max-width:90%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block;text-align:center}
.bal-b .bal-c em{font-style:normal;font-size:calc(var(--w)*.22);display:block;text-align:center}
.bal-b .bal-c:after{content:'';position:absolute;left:50%;bottom:-7px;width:14px;height:10px;transform:translateX(-50%);background:color-mix(in srgb,var(--c) 75%,#000);clip-path:polygon(50% 0,100% 100%,0 100%)}
.bal-b .bal-fio{width:2px;height:calc(var(--w)*.7);margin:6px auto 0;background:#5b6077aa;border-radius:2px}
.bal-b.bal-fam .bal-c{box-shadow:inset -8px -10px 0 #0000001f,0 0 0 4px #fff,0 0 0 7px #ff6fb5}
.bal-b.bal-nao .bal-c{animation:bal-nao .45s}
.bal-b.bal-dica .bal-c{animation:bal-dica 1s infinite}
.bal-b.bal-pum{pointer-events:none}
.bal-b.bal-pum .bal-c{animation:bal-pum .28s forwards}
.bal-b.bal-pum .bal-fio{opacity:0;transition:opacity .2s}
.bal-ok{position:absolute;z-index:1;font:400 34px var(--display);color:#fff;text-shadow:0 3px 0 #1d2350;pointer-events:none;animation:bal-sobe .9s forwards}
.bal-conf{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1}
.bal-conf i{position:absolute;top:-12px;width:10px;height:14px;border-radius:3px;animation:bal-cai 1.4s ease-in forwards}
.bal-ouvir{font-size:18px}
@keyframes bal-gira{to{transform:rotate(360deg)}}
@keyframes bal-nuv{from{transform:translateX(-30vw)}to{transform:translateX(130vw)}}
@keyframes bal-pulo{0%{transform:translateX(-50%) scale(.85)}60%{transform:translateX(-50%) scale(1.08)}100%{transform:translateX(-50%) scale(1)}}
@keyframes bal-nao{0%,100%{transform:rotate(0)}20%{transform:rotate(-14deg)}40%{transform:rotate(12deg)}60%{transform:rotate(-8deg)}80%{transform:rotate(5deg)}}
@keyframes bal-dica{0%,100%{transform:scale(1);filter:none}50%{transform:scale(1.1);filter:drop-shadow(0 0 12px #fff) brightness(1.15)}}
@keyframes bal-pum{0%{transform:scale(1);opacity:1}60%{transform:scale(1.35);opacity:.7}100%{transform:scale(1.6);opacity:0}}
@keyframes bal-sobe{from{transform:translate(-50%,0) scale(.6);opacity:1}to{transform:translate(-50%,-70px) scale(1.2);opacity:0}}
@keyframes bal-cai{to{transform:translate(var(--dx),110vh) rotate(720deg)}}
`;

export function start(ui, n) {
  const idade = Math.max(2, Math.min(14, Number(globalThis.MJ_IDADE) || 5));
  const P = gente();
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let raf = 0, vivo = true;

  // ---- dificuldade pela idade e pela fase
  const nCores = idade <= 3 ? Math.min(4, 3 + (n > 3 ? 1 : 0)) : idade <= 4 ? Math.min(5, 4 + (n > 2 ? 1 : 0)) : Math.min(7, 5 + Math.floor(n / 3));
  const cores = CORES.slice(0, nCores);
  const usaNum = idade >= 5;
  const maxNum = idade >= 7 ? Math.min(20, 10 + n * 2) : Math.min(10, 5 + n);
  const sobe = (idade <= 3 ? 9.5 : idade <= 4 ? 8.5 : idade <= 6 ? 7 : 5.8) * Math.max(0.65, 1 - (n - 1) * 0.04); // segundos para atravessar
  const maxTela = idade <= 3 ? 5 : idade <= 5 ? 6 : 8;
  const tamBase = idade <= 3 ? 108 : idade <= 5 ? 96 : 84;

  // ---- DOM
  const root = document.createElement('div'); root.className = 'bal-root';
  root.innerHTML = `<style>${CSS}</style><div class="bal-sol">☀️</div><div class="bal-nuvem" style="top:16%;animation-delay:-8s">☁️</div><div class="bal-nuvem" style="top:42%;animation-delay:-26s;font-size:44px">☁️</div><div class="bal-grama"></div><div class="bal-tarefa"></div>`;
  ui.stage.appendChild(root);
  { const fl = ui.stage.querySelector('.fala'); if (fl) fl.style.pointerEvents = 'none'; } // o recado da família não pode bloquear toques
  const elTarefa = root.querySelector('.bal-tarefa');
  const ouvir = document.createElement('button'); ouvir.className = 'btn sm bal-ouvir'; ouvir.type = 'button'; ouvir.textContent = '🔊 Ouvir de novo';
  ouvir.addEventListener('click', () => fala(tarefa?.falar || ''));
  ui.tools.appendChild(ouvir);

  let W = 360, H = 600;
  const ro = new ResizeObserver(() => { const r = root.getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(200, r.height); });
  ro.observe(root);
  { const r = root.getBoundingClientRect(); W = Math.max(200, r.width || 360); H = Math.max(200, r.height || 600); }
  const tam = () => Math.round(Math.max(64, Math.min(tamBase * (W > 900 && H > 500 ? 1.25 : 1), W / 3.6)));

  // ---- tarefas
  let acertos = 0, erros = 0, tarefa = null, tarefaDesde = 0, iTarefa = 0, acabou = false;
  const balões = [];
  function novaTarefa() {
    const tipos = ['cor'];
    if (idade >= 3 || n >= 2) tipos.push('conta');
    if (P.fam.length) tipos.push('fam');
    if (usaNum) tipos.push('num', 'num');
    if (idade >= 7 && n >= 2) tipos.push('soma');
    let tipo = iTarefa === 0 ? 'cor' : tipos[Math.floor(Math.random() * tipos.length)];
    if (tarefa && tipo === tarefa.tipo && tipos.length > 1 && Math.random() < 0.6) tipo = tipos.find((t) => t !== tarefa.tipo);
    iTarefa++;
    const t = { tipo, feitos: 0, precisa: 1 };
    if (tipo === 'cor') {
      t.cor = pick(cores.filter((c) => !tarefa || c !== tarefa.cor));
      t.html = `Estoure o balão <i style="background:${t.cor.c}"></i><b style="color:${t.cor.c}">${t.cor.nome}</b>`;
      t.falar = `Estoure o balão ${t.cor.nome}!`;
      t.hint = `Toque no balão ${t.cor.nome.toUpperCase()}.`;
    } else if (tipo === 'conta') {
      t.precisa = idade <= 3 ? 2 : idade <= 5 ? 3 : 3 + Math.floor(Math.random() * 3);
      if (idade >= 6 && Math.random() < 0.5) t.cor = pick(cores);
      const cor = t.cor ? ` ${t.cor.pl}` : '';
      t.html = `Estoure <b>${t.precisa}</b> balões${t.cor ? ` <i style="background:${t.cor.c}"></i><b style="color:${t.cor.c}">${t.cor.pl}</b>` : ''} <span class="bal-cnt">0/${t.precisa}</span>`;
      t.falar = `Estoure ${NUM[t.precisa]} balões${cor}! Vamos contar!`;
      t.hint = `Conte enquanto estoura: ${t.precisa} balões${cor}.`;
    } else if (tipo === 'fam') {
      t.pessoa = pick(P.fam);
      t.cor = pick(cores);
      t.html = `Estoure o balão d${P.art(t.pessoa) || 'e'} <b>${esc(P.nome(t.pessoa))}</b> 💖`;
      t.falar = `Ache o balão d${P.art(t.pessoa) || 'e'} ${P.nome(t.pessoa)}! Ele tem um coração.`;
      t.hint = `O balão com o nome d${P.art(t.pessoa) || 'e'} ${P.nome(t.pessoa)} tem borda de coração.`;
    } else if (tipo === 'num') {
      t.num = 1 + Math.floor(Math.random() * maxNum);
      t.html = `Estoure o número <b style="font-size:1.3em">${t.num}</b>`;
      t.falar = `Estoure o número ${NUM[t.num]}!`;
      t.hint = `Ache o balão com o número ${t.num}.`;
    } else {
      const a = 1 + Math.floor(Math.random() * Math.min(9, maxNum - 1)), b = 1 + Math.floor(Math.random() * Math.max(1, Math.min(9, maxNum - a)));
      t.num = a + b; t.a = a; t.b = b;
      const q = pick(P.fam.length ? P.fam : [null]);
      t.html = `Estoure o resultado: <b>${a} + ${b}</b>`;
      t.falar = `${q ? `${cap(P.art(q))} ${P.nome(q)} quer saber: ` : ''}quanto é ${NUM[a]} mais ${NUM[b]}? Estoure o resultado!`;
      t.hint = `${a} + ${b} = ? Estoure o balão com a resposta.`;
    }
    tarefa = t; tarefaDesde = performance.now();
    elTarefa.innerHTML = t.html; elTarefa.classList.remove('bal-nova'); void elTarefa.offsetWidth; elTarefa.classList.add('bal-nova');
    ui.hint(t.hint);
    fala(t.falar);
    for (const b of balões) marca(b);
    garante();
  }
  function bate(b, t = tarefa) {
    if (!t) return false;
    if (t.tipo === 'cor') return b.cor === t.cor;
    if (t.tipo === 'conta') return !t.cor || b.cor === t.cor;
    if (t.tipo === 'fam') return b.pessoa === t.pessoa;
    return b.num === t.num;
  }
  function marca(b) { b.el.classList.toggle('bal-alvo', bate(b)); b.el.classList.remove('bal-dica'); }

  // ---- balões
  function cria(forcaAlvo) {
    const w = tam();
    const b = { w, x: 0, y: H + 20, fase: Math.random() * 6.28, vx: 0, cor: pick(cores), num: 0, pessoa: null, el: null, morto: false };
    b.x = 8 + Math.random() * Math.max(10, W - w - 16);
    // não nasce em cima de outro balão que ainda está embaixo
    for (let k = 0; k < 6; k++) { if (!balões.some((o) => Math.abs(o.x - b.x) < w * 0.9 && o.y > H - w * 1.6)) break; b.x = 8 + Math.random() * Math.max(10, W - w - 16); }
    const t = tarefa;
    if (t && forcaAlvo) {
      if (t.cor) b.cor = t.cor;
      if (t.tipo === 'fam') b.pessoa = t.pessoa;
      if (t.tipo === 'num' || t.tipo === 'soma') b.num = t.num;
    } else if (P.fam.length && Math.random() < 0.16) b.pessoa = pick(P.fam);
    if (usaNum && !b.pessoa && !b.num) {
      b.num = 1 + Math.floor(Math.random() * maxNum);
      if (t && (t.tipo === 'num' || t.tipo === 'soma') && b.num === t.num && !forcaAlvo && Math.random() < 0.5) b.num = (b.num % maxNum) + 1;
    }
    const el = document.createElement('div'); el.className = 'bal-b' + (b.pessoa ? ' bal-fam' : '');
    el.style.setProperty('--w', w + 'px'); el.style.setProperty('--c', b.cor.c);
    const txt = b.pessoa ? `<em>💖</em><small>${esc(b.pessoa.nome || b.pessoa.quem)}</small>` : b.num ? String(b.num) : '';
    el.innerHTML = `<div class="bal-c">${txt}</div><div class="bal-fio"></div>`;
    el.dataset.cor = b.cor.id; if (b.num) el.dataset.num = b.num;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); toca(b); });
    b.el = el; root.appendChild(el); balões.push(b); marca(b);
    return b;
  }
  function falta() { return tarefa ? Math.max(1, tarefa.precisa - tarefa.feitos) : 0; }
  function garante() {
    if (!tarefa || acabou) return;
    const vivos = balões.filter((b) => !b.morto && bate(b) && b.y > H * 0.25);
    if (vivos.length < Math.min(2, falta())) cria(true);
  }
  function toca(b) {
    if (b.morto || acabou || !tarefa) return;
    if (!bate(b)) {
      erros++;
      msfx.no();
      b.el.classList.remove('bal-nao'); void b.el.offsetWidth; b.el.classList.add('bal-nao');
      const t = tarefa;
      if (t.tipo === 'cor' || (t.tipo === 'conta' && t.cor)) fala(`Esse é ${b.cor.nome}. Ache o ${t.cor.nome}!`);
      else if (t.tipo === 'fam') fala(b.pessoa ? `Esse é d${P.art(b.pessoa) || 'e'} ${P.nome(b.pessoa)}. Ache o d${P.art(t.pessoa) || 'e'} ${P.nome(t.pessoa)}!` : `Procure o balão com coração!`);
      else fala(b.num ? `Esse é o ${NUM[b.num] || b.num}. Procure o ${NUM[t.num] || t.num}!` : `Procure o número ${NUM[t.num]}!`);
      return;
    }
    estoura(b, true);
    const t = tarefa;
    t.feitos++;
    if (t.tipo === 'conta') {
      const c = elTarefa.querySelector('.bal-cnt'); if (c) c.textContent = `${t.feitos}/${t.precisa}`;
      fala(NUM[t.feitos] + '!');
      pop(b, String(t.feitos));
    } else if (t.tipo === 'fam') { fala(`O balão d${P.art(t.pessoa) || 'e'} ${P.nome(t.pessoa)}!`); pop(b, '💖'); }
    else if (t.tipo === 'cor') { fala(`${cap(t.cor.nome)}! Muito bem!`); pop(b, '✔'); }
    else { fala(t.tipo === 'soma' ? `${NUM[t.a]} mais ${NUM[t.b]} é ${NUM[t.num]}!` : `${cap(NUM[t.num])}! Isso!`); pop(b, String(t.num)); }
    if (t.feitos >= t.precisa) {
      tarefa = null; acertos++;
      ui.info(`Acertos <b>${acertos}</b>/${META}`);
      confete(18);
      if (acertos >= META) return fim();
      later(() => { if (vivo && !acabou) novaTarefa(); }, t.tipo === 'conta' ? 1100 : 900);
    } else garante();
  }
  function estoura(b) {
    b.morto = true; msfx.pop(acertos);
    b.el.classList.add('bal-pum');
    later(() => b.el.remove(), 300);
  }
  function pop(b, txt) {
    const o = document.createElement('div'); o.className = 'bal-ok'; o.textContent = txt;
    o.style.left = b.x + b.w / 2 + 'px'; o.style.top = b.y + 'px';
    root.appendChild(o); later(() => o.remove(), 950);
  }
  function confete(qt) {
    const c = document.createElement('div'); c.className = 'bal-conf';
    const cs = ['#ff4d5e', '#2e8bff', '#ffc61a', '#22c55e', '#ff6fb5', '#8b5cf6'];
    for (let i = 0; i < qt; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%'; p.style.background = cs[i % cs.length];
      p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); p.style.animationDelay = Math.random() * 0.3 + 's';
      c.appendChild(p);
    }
    root.appendChild(c); later(() => c.remove(), 1900);
  }
  function fim() {
    acabou = true;
    msfx.win(); confete(60);
    fala(`Parabéns, ${P.kid}! ${P.fam.length ? `${cap(P.art(P.fam[0]))} ${P.nome(P.fam[0])} ficou muito feliz!` : 'Você estourou tudo!'}`);
    elTarefa.innerHTML = `🎉 Parabéns, <b>${esc(P.kid)}</b>!`;
    const stars = erros <= 1 ? 3 : erros <= 4 ? 2 : 1;
    later(() => { if (vivo) ui.win({ stars }); }, 1300);
  }

  // ---- laço
  let ultimo = performance.now(), prox = 0;
  function passo(agora) {
    if (!vivo) return;
    const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    const vel = (H + 260) / sobe;
    for (let i = balões.length - 1; i >= 0; i--) {
      const b = balões[i];
      if (!b.morto) b.y -= vel * dt;
      b.fase += dt * 1.6;
      const x = Math.max(0, Math.min(W - b.w, b.x + Math.sin(b.fase) * 10));
      b.el.style.transform = `translate3d(${x}px,${b.y}px,0) rotate(${Math.sin(b.fase) * 4}deg)`;
      if (b.y < -b.w * 2.2 && !b.morto) { b.morto = true; b.el.remove(); }
      if (b.morto && !b.el.isConnected) balões.splice(i, 1);
    }
    if (!acabou) {
      prox -= dt;
      const ativos = balões.filter((b) => !b.morto).length;
      if (prox <= 0 && ativos < maxTela) { cria(tarefa && Math.random() < 0.38); prox = (sobe / maxTela) * (0.75 + Math.random() * 0.5); }
      if (tarefa) {
        garante();
        const espera = (agora - tarefaDesde) / 1000;
        if (espera > (idade <= 4 ? 6 : 11)) for (const b of balões) if (!b.morto && bate(b)) b.el.classList.add('bal-dica');
      }
    }
    raf = requestAnimationFrame(passo);
  }

  ui.info(`Acertos <b>0</b>/${META}`);
  novaTarefa();
  // primeiros balões já na tela, para ninguém esperar
  for (let k = 0; k < Math.min(3, maxTela); k++) { const b = cria(k === 0); b.y = H * (0.45 + k * 0.18); }
  raf = requestAnimationFrame((t) => { ultimo = t; passo(t); });

  return {
    destroy() {
      vivo = false; cancelAnimationFrame(raf); ro.disconnect();
      timers.forEach(clearTimeout); timers.clear();
      try { globalThis.speechSynthesis?.cancel(); } catch {}
      root.remove(); ouvir.remove();
    },
  };
}

// ---------- ajudantes
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
const FEM = /^(m[ãa]e|mam[ãa]e|mam[ãa]|v[óo]|vov[óo]|av[óo]|bisav[óo]|bisa|tia|titia|madrinha|dinda|irm[ãa]|maninha|prima|mana|nona|bab[áa]|madrasta|sogra|tata)$/i;
function gente() {
  const M = globalThis.MJ_CRIANCA || {};
  const fam = (Array.isArray(M.familia) ? M.familia : []).filter((f) => f && (f.nome || f.quem));
  const art = (f) => {
    if (!f || !f.quem) return '';
    const q = f.quem.trim().toLowerCase();
    if (/ô$/.test(q)) return 'o';
    return FEM.test(q) ? 'a' : 'o';
  };
  return { kid: M.crianca || 'você', sexo: M.sexo || '', fam, art, nome: (f) => `${f.quem || ''} ${f.nome || ''}`.trim() };
}
function fala(t) {
  if (!t) return;
  try {
    if (isMuted()) return;
    const s = globalThis.speechSynthesis; if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; u.rate = 0.95; u.pitch = 1.1;
    const v = s.getVoices().find((x) => /^pt[-_]BR/i.test(x.lang)) || s.getVoices().find((x) => /^pt/i.test(x.lang));
    if (v) u.voice = v;
    s.speak(u);
  } catch {}
}
