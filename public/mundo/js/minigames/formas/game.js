// Cores e Formas — arrastar (ou tocar e tocar) cada forma para o encaixe de mesma forma e cor (2+ anos).
import { msfx } from '../common.js';
import { isMuted } from '../../audio.js';

const CORES = [
  { id: 'vermelho', m: 'vermelho', f: 'vermelha', c: '#ff4d5e' },
  { id: 'azul', m: 'azul', f: 'azul', c: '#2e8bff' },
  { id: 'amarelo', m: 'amarelo', f: 'amarela', c: '#ffc21a' },
  { id: 'verde', m: 'verde', f: 'verde', c: '#22c55e' },
  { id: 'roxo', m: 'roxo', f: 'roxa', c: '#8b5cf6' },
  { id: 'laranja', m: 'laranja', f: 'laranja', c: '#ff8a1f' },
  { id: 'rosa', m: 'rosa', f: 'rosa', c: '#ff6fb5' },
];
const estrela = (() => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 20 : 47; p.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (53 + r * Math.sin(a)).toFixed(1)); } return p.join(' '); })();
const hexa = (() => { const p = []; for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; p.push((50 + 45 * Math.cos(a)).toFixed(1) + ',' + (50 + 45 * Math.sin(a)).toFixed(1)); } return p.join(' '); })();
const FORMAS = [
  { id: 'circulo', nome: 'círculo', g: 'm', d: (a) => `<circle cx="50" cy="50" r="43" ${a}/>` },
  { id: 'quadrado', nome: 'quadrado', g: 'm', d: (a) => `<rect x="9" y="9" width="82" height="82" rx="8" ${a}/>` },
  { id: 'triangulo', nome: 'triângulo', g: 'm', d: (a) => `<polygon points="50,7 94,89 6,89" stroke-linejoin="round" ${a}/>` },
  { id: 'estrela', nome: 'estrela', g: 'f', d: (a) => `<polygon points="${estrela}" stroke-linejoin="round" ${a}/>` },
  { id: 'coracao', nome: 'coração', g: 'm', d: (a) => `<path d="M50 89 C 22 68 5 50 14 28 C 22 10 43 10 50 27 C 57 10 78 10 86 28 C 95 50 78 68 50 89 Z" ${a}/>` },
  { id: 'losango', nome: 'losango', g: 'm', d: (a) => `<polygon points="50,5 92,50 50,95 8,50" stroke-linejoin="round" ${a}/>` },
  { id: 'hexagono', nome: 'hexágono', g: 'm', d: (a) => `<polygon points="${hexa}" stroke-linejoin="round" ${a}/>` },
];
const nomeDe = (fm, cor) => `${fm.nome} ${fm.g === 'f' ? cor.f : cor.m}`;
const RODADAS = 2;

const CSS = `
.for-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;padding:10px;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;
  background:linear-gradient(150deg,#fff0c2 0%,#ffe0ec 50%,#dcd6ff 100%)}
.for-root.for-lado{flex-direction:row}
.for-caixa{flex:1.15;min-height:0;min-width:0;display:flex;flex-direction:column;border-radius:26px;padding:8px 10px 10px;
  background:repeating-linear-gradient(90deg,#d79a5f 0 22px,#cf9055 22px 44px);border:4px solid #9a5f2c;box-shadow:inset 0 6px 0 #0000001a,0 6px 0 #9a5f2c55}
.for-caixa h4{margin:0 0 6px;text-align:center;color:#fff;font:400 clamp(15px,3.8vw,22px)/1.1 var(--display);text-shadow:0 2px 0 #6b3d14}
.for-band{flex:1;min-height:0;min-width:0;display:flex;flex-direction:column;border-radius:26px;padding:8px;background:#ffffffa6;border:3px dashed #1d235033}
.for-band h4{margin:0 0 4px;text-align:center;color:#1d2350;font:400 clamp(14px,3.4vw,19px)/1.1 var(--display)}
.for-grade{flex:1;min-height:0;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:10px}
.for-slot{position:relative;width:var(--s);height:var(--s);border-radius:20px;background:#fff7ee;box-shadow:inset 0 4px 0 #0000001f;display:grid;place-items:center;cursor:pointer}
.for-slot svg,.for-peca svg{width:84%;height:84%;overflow:visible;pointer-events:none}
.for-slot.for-quero{box-shadow:inset 0 4px 0 #0000001f,0 0 0 4px #fff,0 0 0 8px var(--sky)}
.for-slot.for-nao{animation:for-nao .45s}
.for-slot.for-cheio{cursor:default}
.for-slot.for-cheio .for-sombra{display:none}
.for-peca{width:var(--s);height:var(--s);display:grid;place-items:center;cursor:grab;touch-action:none;position:relative;z-index:1;transition:transform .2s;border-radius:20px}
.for-peca svg{filter:drop-shadow(0 5px 0 #0000002a)}
.for-peca.for-sel{transform:scale(1.12) translateY(-6px);background:#ffffffaa;box-shadow:0 0 0 4px var(--sun)}
.for-peca.for-arrasta{transition:none;z-index:5;cursor:grabbing}
.for-peca.for-arrasta svg{filter:drop-shadow(0 12px 6px #0000003a)}
.for-peca.for-nao{animation:for-nao .45s}
.for-peca.for-volta{transition:transform .25s}
.for-slot .for-peca{cursor:default;animation:for-pulo .45s;box-shadow:none;background:transparent}
.for-balao{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:6;background:var(--card);color:var(--ink);border:3px solid var(--ink);border-radius:18px;
  padding:8px 16px;font:400 clamp(18px,4.4vw,26px)/1.1 var(--display);box-shadow:0 5px 0 #1d235026;pointer-events:none;white-space:nowrap;transition:opacity .3s}
.for-balao.for-some{opacity:0}
.for-conf{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:7}
.for-conf i{position:absolute;top:-12px;width:10px;height:14px;border-radius:3px;animation:for-cai 1.4s ease-in forwards}
@keyframes for-nao{0%,100%{translate:0}20%{translate:-10px}40%{translate:10px}60%{translate:-6px}80%{translate:4px}}
@keyframes for-pulo{0%{transform:scale(1.3)}60%{transform:scale(.92)}100%{transform:scale(1)}}
@keyframes for-cai{to{transform:translate(var(--dx),110vh) rotate(720deg)}}
`;

export function start(ui, n) {
  const idade = Math.max(2, Math.min(14, Number(globalThis.MJ_IDADE) || 5));
  const P = gente();
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let vivo = true;

  const K = idade <= 3 ? 3 + (n >= 3 ? 1 : 0) : idade === 4 ? 4 + (n >= 3 ? 1 : 0) : idade <= 6 ? Math.min(6, 4 + Math.floor(n / 2)) : Math.min(8, 5 + Math.floor(n / 2));
  const corImporta = idade >= 5 || n >= 4;
  const formas = FORMAS.slice(0, idade >= 7 && n >= 3 ? 7 : 5);
  const cores = CORES.slice(0, idade <= 3 ? 4 : idade <= 5 ? 6 : 7);
  const dono = P.fam.length ? P.fam[(n - 1) % P.fam.length] : null;

  const root = document.createElement('div'); root.className = 'for-root';
  root.innerHTML = `<style>${CSS}</style>
    <div class="for-caixa"><h4>Caixa de formas ${dono ? `d${P.art(dono) || 'e'} ${esc(P.nome(dono))}` : `de ${esc(P.kid)}`} 📦</h4><div class="for-grade for-g-slots"></div></div>
    <div class="for-band"><h4>Peças de ${esc(P.kid)}</h4><div class="for-grade for-g-pecas"></div></div>
    <div class="for-balao for-some"></div>`;
  ui.stage.appendChild(root);
  { const fl = ui.stage.querySelector('.fala'); if (fl) fl.style.pointerEvents = 'none'; } // o recado da família não pode bloquear toques
  const gSlots = root.querySelector('.for-g-slots'), gPecas = root.querySelector('.for-g-pecas'), elBalao = root.querySelector('.for-balao');
  const ouvir = document.createElement('button'); ouvir.className = 'btn sm'; ouvir.type = 'button'; ouvir.textContent = '🔊 Ouvir de novo';
  ouvir.addEventListener('click', () => fala(sel ? `${cap(nomeDe(sel.fm, sel.cor))}. Onde ${sel.fm.g === 'f' ? 'ela' : 'ele'} mora?` : frase));
  ui.tools.appendChild(ouvir);

  const ro = new ResizeObserver(() => dimensiona());
  ro.observe(root);

  let rodada = 0, erros = 0, slots = [], pecas = [], sel = null, colocadas = 0, frase = '', ganhou = false, tBalao = 0;

  function gera() {
    const pares = [];
    const key = (f, c) => f.id + c.id;
    const usado = new Set();
    if (!corImporta) {
      const fs = shuffle(formas.slice()).slice(0, K), cs = shuffle(cores.slice());
      fs.forEach((f, i) => pares.push({ fm: f, cor: cs[i % cs.length] }));
    } else {
      // formas repetidas em cores diferentes e cores repetidas em formas diferentes: tem que olhar as duas coisas
      const nf = Math.max(2, Math.min(formas.length, Math.ceil(K * 0.6)));
      const fs = shuffle(formas.slice()).slice(0, nf), cs = shuffle(cores.slice()).slice(0, Math.max(3, Math.ceil(K * 0.6)));
      let guard = 0;
      while (pares.length < K && guard++ < 500) {
        const f = fs[pares.length < nf ? pares.length : Math.floor(Math.random() * nf)], c = pick(cs);
        if (usado.has(key(f, c))) continue;
        usado.add(key(f, c)); pares.push({ fm: f, cor: c });
      }
    }
    return pares;
  }

  function svg(fm, cor, sombra) {
    const a = sombra ? `fill="${cor.c}" fill-opacity=".28" stroke="${cor.c}" stroke-width="5" stroke-dasharray="9 7"` : `fill="${cor.c}" stroke="#ffffff" stroke-opacity=".55" stroke-width="4"`;
    return `<svg viewBox="0 0 100 100" ${sombra ? 'class="for-sombra"' : ''}>${fm.d(a)}${sombra ? '' : '<ellipse cx="36" cy="34" rx="10" ry="6" fill="#fff" opacity=".35"/>'}</svg>`;
  }

  function nova() {
    rodada++; colocadas = 0; sel = null;
    const pares = gera();
    gSlots.innerHTML = ''; gPecas.innerHTML = '';
    slots = shuffle(pares.map((p) => ({ ...p }))).map((s) => {
      const el = document.createElement('div'); el.className = 'for-slot'; el.dataset.f = s.fm.id; el.dataset.c = s.cor.id;
      el.innerHTML = svg(s.fm, s.cor, true);
      el.addEventListener('pointerdown', (e) => { if (sel && !s.cheio) { e.preventDefault(); tenta(sel, s); } else if (!s.cheio) { fala(`Aqui mora ${s.fm.g === 'f' ? 'a' : 'o'} ${nomeDe(s.fm, s.cor)}`); } });
      gSlots.appendChild(el); s.el = el; s.cheio = false; return s;
    });
    pecas = shuffle(pares.map((p) => ({ ...p }))).map((p) => {
      const el = document.createElement('div'); el.className = 'for-peca'; el.dataset.f = p.fm.id; el.dataset.c = p.cor.id;
      el.setAttribute('role', 'button'); el.setAttribute('aria-label', nomeDe(p.fm, p.cor));
      el.innerHTML = svg(p.fm, p.cor, false);
      p.el = el; p.ok = false;
      arrastavel(p);
      gPecas.appendChild(el); return p;
    });
    dimensiona();
    info();
    frase = rodada === 1
      ? `${dono ? `${cap(P.art(dono))} ${P.nome(dono)} guardou as formas na caixa. ` : ''}Ajude ${P.sexo === 'menino' ? 'o ' : P.sexo === 'menina' ? 'a ' : ''}${P.kid} a colocar cada forma no lugar certo!`
      : `Mais uma caixa, ${P.kid}! Vamos lá!`;
    ui.hint(idade <= 4 ? 'Arraste cada forma até a sombra igual (ou toque na forma e depois no lugar).' : corImporta ? 'Cada forma vai no lugar da MESMA forma e da MESMA cor. Arraste ou toque e toque.' : 'Arraste cada forma até o lugar igual.');
    fala(frase);
  }

  function info() { ui.info(`Caixa <b>${rodada}</b>/${RODADAS} · Peças <b>${colocadas}</b>/${pecas.length}`); }

  function dimensiona() {
    const r = root.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const lado = r.width > r.height * 1.15;
    root.classList.toggle('for-lado', lado);
    const nS = slots.length || K;
    const melhor = (g, k) => {
      const b = g.getBoundingClientRect(); let best = 0;
      for (let c = 1; c <= k; c++) {
        const l = Math.ceil(k / c);
        best = Math.max(best, Math.floor(Math.min((b.width - (c - 1) * 10 - 4) / c, (b.height - (l - 1) * 10 - 4) / l)));
      }
      return best;
    };
    const max = (idade <= 4 ? 150 : 130) * (r.width > 900 && r.height > 500 ? 1.3 : 1), min = idade <= 4 ? 80 : 60;
    const s = Math.max(min, Math.min(max, melhor(gSlots, nS), melhor(gPecas, nS)));
    root.style.setProperty('--s', s + 'px');
  }

  function balao(t) {
    elBalao.textContent = t; elBalao.classList.remove('for-some');
    clearTimeout(tBalao); tBalao = setTimeout(() => elBalao.classList.add('for-some'), 1800);
  }

  function escolhe(p) {
    if (sel && sel !== p) sel.el.classList.remove('for-sel');
    sel = p; p.el.classList.add('for-sel');
    msfx.lift();
    const nm = cap(nomeDe(p.fm, p.cor));
    balao(nm); fala(nm);
    for (const s of slots) s.el.classList.toggle('for-quero', idade <= 3 && !s.cheio && s.fm === p.fm && s.cor === p.cor);
  }
  function solta() {
    if (sel) sel.el.classList.remove('for-sel');
    sel = null;
    for (const s of slots) s.el.classList.remove('for-quero');
  }

  function arrastavel(p) {
    let x0 = 0, y0 = 0, arr = false, id = null;
    p.el.addEventListener('pointerdown', (e) => {
      if (p.ok || ganhou) return;
      e.preventDefault();
      id = e.pointerId; x0 = e.clientX; y0 = e.clientY; arr = false;
      try { p.el.setPointerCapture(id); } catch {}
    });
    p.el.addEventListener('pointermove', (e) => {
      if (id !== e.pointerId || p.ok) return;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (!arr && Math.hypot(dx, dy) > 8) { arr = true; escolhe(p); p.el.classList.remove('for-sel'); p.el.classList.add('for-arrasta'); }
      if (arr) p.el.style.transform = `translate(${dx}px,${dy}px) scale(1.12)`;
    });
    const fimToque = (e) => {
      if (id !== e.pointerId) return;
      id = null;
      if (p.ok) return;
      if (!arr) { if (sel === p) solta(); else escolhe(p); return; }
      p.el.classList.remove('for-arrasta');
      // acha o encaixe sob o dedo (área um pouco maior, para os pequenos)
      let alvo = null, melhorD = Infinity;
      for (const s of slots) {
        if (s.cheio) continue;
        const r = s.el.getBoundingClientRect(), m = r.width * 0.25;
        if (e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m) {
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          if (d < melhorD) { melhorD = d; alvo = s; }
        }
      }
      if (alvo) tenta(p, alvo); else volta(p);
    };
    p.el.addEventListener('pointerup', fimToque);
    p.el.addEventListener('pointercancel', (e) => { if (id === e.pointerId) { id = null; p.el.classList.remove('for-arrasta'); volta(p); } });
  }

  function volta(p) {
    p.el.classList.add('for-volta'); p.el.style.transform = '';
    later(() => p.el.classList.remove('for-volta'), 260);
  }

  function tenta(p, s) {
    if (p.ok || s.cheio || ganhou) return;
    if (s.fm === p.fm && s.cor === p.cor) {
      p.ok = true; s.cheio = true; colocadas++;
      p.el.classList.remove('for-sel', 'for-arrasta'); p.el.style.transform = '';
      s.el.classList.add('for-cheio'); s.el.classList.remove('for-quero');
      s.el.appendChild(p.el);
      if (sel === p) solta();
      msfx.full(); confete(12);
      const nm = cap(nomeDe(p.fm, p.cor));
      balao(`✔ ${nm}!`); fala(`Isso! ${nm}!`);
      info();
      dimensiona();
      if (colocadas >= pecas.length) later(fimCaixa, 1100);
      return;
    }
    erros++;
    msfx.no();
    volta(p);
    p.el.classList.remove('for-nao'); void p.el.offsetWidth; p.el.classList.add('for-nao');
    s.el.classList.remove('for-nao'); void s.el.offsetWidth; s.el.classList.add('for-nao');
    const art = p.fm.g === 'f' ? 'a' : 'o';
    if (s.fm === p.fm) { fala(`A forma é igual, mas a cor é diferente! Procure o lugar ${p.cor.m}.`); balao(`Cor diferente! Ache o ${p.cor.m}`); }
    else { fala(`Esse lugar é d${s.fm.g === 'f' ? 'a' : 'o'} ${s.fm.nome}. Procure ${art} ${p.fm.nome}!`); balao(`Ache ${art} ${p.fm.nome}!`); }
  }

  function fimCaixa() {
    if (!vivo) return;
    if (rodada < RODADAS) { confete(30); fala(`Caixa arrumada! Muito bem, ${P.kid}!`); later(nova, 1300); return; }
    ganhou = true;
    msfx.win(); confete(60);
    fala(`Parabéns, ${P.kid}! ${dono ? `${cap(P.art(dono))} ${P.nome(dono)} adorou a caixa arrumada!` : 'Tudo no lugar!'}`);
    balao(`🎉 Tudo no lugar, ${P.kid}!`);
    const stars = erros <= 1 ? 3 : erros <= 4 ? 2 : 1;
    later(() => { if (vivo) ui.win({ stars }); }, 1300);
  }

  function confete(qt) {
    const c = document.createElement('div'); c.className = 'for-conf';
    const cs = ['#ff4d5e', '#2e8bff', '#ffc61a', '#22c55e', '#ff6fb5', '#8b5cf6'];
    for (let i = 0; i < qt; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%'; p.style.background = cs[i % cs.length];
      p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); p.style.animationDelay = Math.random() * 0.3 + 's';
      c.appendChild(p);
    }
    root.appendChild(c); later(() => c.remove(), 1900);
  }

  nova();

  return {
    destroy() {
      vivo = false; ro.disconnect(); clearTimeout(tBalao);
      timers.forEach(clearTimeout); timers.clear();
      try { globalThis.speechSynthesis?.cancel(); } catch {}
      root.remove(); ouvir.remove();
    },
  };
}

// ---------- ajudantes
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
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
