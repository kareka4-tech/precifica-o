// Contar 1, 2, 3 — toca em cada bichinho/fruta contando em voz alta e escolhe o número (2+ anos).
import { msfx } from '../common.js';
import { isMuted } from '../../audio.js';

const ITENS = [
  { e: '🍎', s: 'maçã', p: 'maçãs', g: 'f', v: 'trouxe {p} para {K}' }, { e: '🍌', s: 'banana', p: 'bananas', g: 'f', v: 'comprou {p} para {K}' },
  { e: '🍓', s: 'morango', p: 'morangos', g: 'm', v: 'colheu {p} na horta' }, { e: '🍊', s: 'laranja', p: 'laranjas', g: 'f', v: 'colheu {p} no pé' },
  { e: '🐶', s: 'cachorrinho', p: 'cachorrinhos', g: 'm', v: 'viu {p} na praça' }, { e: '🐱', s: 'gatinho', p: 'gatinhos', g: 'm', v: 'achou {p} no quintal' },
  { e: '🐥', s: 'pintinho', p: 'pintinhos', g: 'm', v: 'achou {p} na fazenda' }, { e: '🐟', s: 'peixinho', p: 'peixinhos', g: 'm', v: 'viu {p} no aquário' },
  { e: '⭐', s: 'estrela', p: 'estrelas', g: 'f', v: 'desenhou {p} para {K}' }, { e: '🎈', s: 'balão', p: 'balões', g: 'm', v: 'encheu {p} para {K}' },
  { e: '🦋', s: 'borboleta', p: 'borboletas', g: 'f', v: 'viu {p} no jardim' }, { e: '🍪', s: 'biscoito', p: 'biscoitos', g: 'm', v: 'assou {p} para {K}' },
  { e: '🚗', s: 'carrinho', p: 'carrinhos', g: 'm', v: 'deu {p} para {K}' }, { e: '🐸', s: 'sapinho', p: 'sapinhos', g: 'm', v: 'viu {p} na lagoa' },
  { e: '🌸', s: 'florzinha', p: 'florzinhas', g: 'f', v: 'colheu {p} para {K}' }, { e: '🐞', s: 'joaninha', p: 'joaninhas', g: 'f', v: 'achou {p} nas folhas' },
  { e: '🧁', s: 'bolinho', p: 'bolinhos', g: 'm', v: 'fez {p} para {K}' }, { e: '🐢', s: 'tartaruguinha', p: 'tartaruguinhas', g: 'f', v: 'viu {p} na praia' },
];
const NUM = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove', 'vinte', 'vinte e um', 'vinte e dois', 'vinte e três'];
const numG = (k, g) => (g === 'f' ? (k === 1 ? 'uma' : k === 2 ? 'duas' : k === 21 ? 'vinte e uma' : k === 22 ? 'vinte e duas' : NUM[k]) : NUM[k]) || String(k);
const FUNDOS = ['#ffe3ee', '#e3f4ff', '#e6ffe9', '#fff4d6', '#efe6ff'];

const CSS = `
.con-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;padding:10px;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:manipulation;
  background:linear-gradient(160deg,#c9f7e6 0%,#d9efff 55%,#fff1c9 100%)}
.con-frase{flex:none;align-self:center;max-width:min(760px,100%);background:var(--card);color:var(--ink);border:3px solid var(--ink);border-radius:20px;padding:8px 14px;
  font:400 clamp(17px,4.2vw,26px)/1.2 var(--display);text-align:center;box-shadow:0 5px 0 #1d235026}
.con-frase b{font-weight:400;color:var(--coral)}
.con-root.con-lado{display:grid;grid-template-columns:1fr auto;grid-template-rows:auto 1fr}
.con-root.con-lado .con-frase{grid-column:1/3;font-size:clamp(15px,2.6vw,22px);padding:4px 12px}
.con-root.con-lado .con-resp{flex-direction:column;min-height:0;gap:8px}
.con-root.con-lado .con-bt{width:76px;height:clamp(52px,22vh,84px);font-size:clamp(30px,9vh,44px);border-radius:18px}
.con-root.con-lado .con-big{font-size:48px}
.con-area{flex:1;min-height:0;display:flex;gap:10px;align-items:stretch;justify-content:center}
.con-area.con-col{flex-direction:column}
.con-grupo{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;border-radius:24px;padding:8px;background:#ffffffaa;border:3px dashed #1d235033;position:relative}
.con-grupo h4{margin:0 0 4px;text-align:center;font:400 clamp(15px,3.6vw,20px)/1.1 var(--display);color:#1d2350}
.con-itens{flex:1;min-height:0;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:6px}
.con-it{position:relative;width:var(--s);height:var(--s);font-size:calc(var(--s)*.72);line-height:1;display:grid;place-items:center;border:0;background:transparent;padding:0;cursor:pointer;
  border-radius:50%;transition:transform .15s;animation:con-entra .4s backwards;touch-action:manipulation}
.con-it:active{transform:scale(.92)}
.con-it.con-ja{background:radial-gradient(circle,#fff 0 55%,transparent 70%)}
.con-it.con-ja span{animation:con-pulo .35s}
.con-it i{position:absolute;right:-2px;top:-4px;min-width:calc(var(--s)*.38);height:calc(var(--s)*.38);border-radius:99px;background:var(--coral);color:#fff;
  font:400 calc(var(--s)*.26)/calc(var(--s)*.38) var(--display);font-style:normal;text-align:center;padding:0 4px;box-shadow:0 2px 0 #0003;animation:con-pulo .3s}
.con-it.con-brilha span{animation:con-brilha .5s}
.con-big{font:400 clamp(52px,14vw,76px)/1 var(--display);color:#fff;text-shadow:0 4px 0 #1d2350;animation:con-pulo .3s}
.con-big small{display:block;font-size:15px;text-shadow:none;color:#1d2350aa;text-align:center}
.con-resp{flex:none;display:flex;justify-content:center;gap:clamp(10px,3vw,24px);min-height:96px;align-items:center;transition:opacity .3s,transform .3s}
.con-resp.con-off{opacity:0;transform:translateY(30px);pointer-events:none}
.con-bt{width:clamp(84px,24vw,112px);height:clamp(84px,24vw,112px);border-radius:26px;border:3px solid var(--ink);background:var(--card);color:var(--ink);cursor:pointer;
  font:400 clamp(40px,11vw,60px)/1 var(--display);box-shadow:0 6px 0 var(--ink);transition:transform .08s,box-shadow .08s}
.con-bt:active{transform:translateY(4px);box-shadow:0 2px 0 var(--ink)}
.con-bt.con-certo{background:var(--mint);color:#fff;animation:con-pulo .5s}
.con-bt.con-nao{animation:con-nao .45s}
.con-dica{font:700 15px/1.2 var(--body,inherit);color:#1d2350aa;text-align:center}
.con-conf{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}
.con-conf i{position:absolute;top:-12px;width:10px;height:14px;border-radius:3px;animation:con-cai 1.4s ease-in forwards}
@keyframes con-entra{from{transform:scale(0) rotate(-20deg)}to{transform:scale(1)}}
@keyframes con-pulo{0%{transform:scale(1)}40%{transform:scale(1.3)}100%{transform:scale(1)}}
@keyframes con-brilha{0%,100%{transform:scale(1)}50%{transform:scale(1.35);filter:brightness(1.2)}}
@keyframes con-nao{0%,100%{transform:translateX(0)}20%{transform:translateX(-10px)}40%{transform:translateX(10px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
@keyframes con-cai{to{transform:translate(var(--dx),110vh) rotate(720deg)}}
`;

export function start(ui, n) {
  const idade = Math.max(2, Math.min(14, Number(globalThis.MJ_IDADE) || 5));
  const P = gente();
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let vivo = true;

  const R = idade <= 3 ? 4 : 5;
  const maxN = idade <= 3 ? Math.min(5, 2 + n) : idade === 4 ? Math.min(7, 3 + n) : idade === 5 ? Math.min(10, 4 + n) : Math.min(20, 6 + 2 * n);
  const minN = Math.max(1, Math.ceil(maxN * 0.4));
  const somas = idade >= 6;

  const root = document.createElement('div'); root.className = 'con-root';
  root.innerHTML = `<style>${CSS}</style><div class="con-frase"></div><div class="con-area"></div><div class="con-resp"></div>`;
  ui.stage.appendChild(root);
  { const fl = ui.stage.querySelector('.fala'); if (fl) fl.style.pointerEvents = 'none'; } // o recado da família não pode bloquear toques
  const elFrase = root.querySelector('.con-frase'), elArea = root.querySelector('.con-area'), elResp = root.querySelector('.con-resp');
  const mostraConta = (k) => { elResp.innerHTML = `<div class="con-big">${k || '👆'}<small>${k ? 'contando…' : 'toque para contar'}</small></div>`; };
  const ouvir = document.createElement('button'); ouvir.className = 'btn sm'; ouvir.type = 'button'; ouvir.textContent = '🔊 Ouvir de novo';
  ouvir.addEventListener('click', () => fala(rod?.falar || ''));
  ui.tools.appendChild(ouvir);

  const ro = new ResizeObserver(() => dimensiona());
  ro.observe(root);

  let r = 0, erros = 0, rod = null, ultimoItem = null, ultimoN = 0, travado = false, ganhou = false;

  function proxima() {
    r++;
    ui.info(`Rodada <b>${r}</b>/${R}`);
    let it; do it = pick(ITENS); while (it === ultimoItem);
    ultimoItem = it;
    const soma = somas && (r % 2 === 0 || n >= 3) && r > 1;
    let N; do N = minN + Math.floor(Math.random() * (maxN - minN + 1)); while (N === ultimoN && maxN > minN);
    ultimoN = N;
    const grupos = [];
    const p1 = pessoa(r), p2 = pessoa(r + 1);
    if (soma) {
      const a = Math.max(1, Math.min(N - 1, 1 + Math.floor(Math.random() * (N - 1))));
      grupos.push({ k: a, quem: p1 }, { k: N - a, quem: p2 === p1 ? null : p2 });
    } else grupos.push({ k: N, quem: p1 });
    const qt = it.g === 'f' ? 'Quantas' : 'Quantos';
    const prA = P.sexo === 'menina' ? 'para a ' : P.sexo === 'menino' ? 'para o ' : 'para ';
    let html, falar;
    if (soma) {
      const [g1, g2] = grupos;
      const n1 = g1.quem ? `${cap(P.art(g1.quem))} ${P.nome(g1.quem)}`.trim() : '';
      const n2 = g2.quem ? `${P.art(g2.quem)} ${P.nome(g2.quem)}`.trim() : 'depois';
      html = `${esc(n1)} deu <b>${g1.k}</b> e ${esc(n2)} deu <b>${g2.k}</b> ${g2.k === 1 ? it.s : it.p}. ${qt} ao todo?`;
      falar = `${n1} deu ${numG(g1.k, it.g)} e ${n2} deu ${numG(g2.k, it.g)} ${g2.k === 1 ? it.s : it.p} ${prA}${P.kid}. ${qt} ${it.p} ao todo? Toque em ${it.g === 'f' ? 'cada uma' : 'cada um'} para contar.`;
    } else {
      const q = grupos[0].quem;
      const nq = `${cap(P.art(q))} ${P.nome(q)}`.trim();
      const frase = it.v.replace('{p}', it.p).replace('{K}', prA.slice(5) + P.kid);
      html = `${esc(nq)} ${esc(frase)}! ${qt}? ${it.e}`;
      falar = `${nq} ${frase}! ${qt} são? Toque em ${it.g === 'f' ? 'cada uma' : 'cada um'} e conte comigo!`;
    }
    rod = { it, N, grupos, contados: 0, falar, qt, prontos: false };
    elFrase.innerHTML = html;
    ui.hint(`Toque em ${it.g === 'f' ? 'cada uma' : 'cada um'} para contar. Depois escolha o número.`);
    elArea.innerHTML = '';
    let atraso = 0;
    for (const g of grupos) {
      const d = document.createElement('div'); d.className = 'con-grupo';
      d.style.background = FUNDOS[(grupos.indexOf(g) + r) % FUNDOS.length] + 'cc';
      if (grupos.length > 1) d.innerHTML = `<h4>${g.quem ? esc(P.nome(g.quem)) + ' deu ' : 'Depois, mais '}${g.k}</h4>`;
      const box = document.createElement('div'); box.className = 'con-itens';
      for (let i = 0; i < g.k; i++) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'con-it'; b.setAttribute('aria-label', it.s);
        b.innerHTML = `<span>${it.e}</span>`; b.style.animationDelay = (atraso++ * 0.05) + 's';
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); conta(b); });
        box.appendChild(b);
      }
      d.appendChild(box); elArea.appendChild(d);
    }
    elResp.classList.remove('con-off'); mostraConta(0);
    dimensiona();
    fala(falar);
  }

  function dimensiona() {
    if (!rod) return;
    const rr = root.getBoundingClientRect();
    root.classList.toggle('con-lado', rr.height < 470 && rr.width > rr.height * 1.3);
    const ar = elArea.getBoundingClientRect();
    if (!ar.width || !ar.height) return;
    const col = rod.grupos.length > 1 && ar.height > ar.width * 1.1;
    elArea.classList.toggle('con-col', col);
    const maxS = (idade <= 4 ? 120 : 100) * (ar.width > 900 && ar.height > 400 ? 1.4 : 1), minS = idade <= 4 ? 72 : 52;
    for (const [i, gr] of [...elArea.children].entries()) {
      const k = rod.grupos[i].k;
      const gw = (col ? ar.width : ar.width / rod.grupos.length) - 22;
      const gh = (col ? ar.height / rod.grupos.length : ar.height) - (rod.grupos.length > 1 ? 44 : 20);
      // melhor tamanho que cabe: testa número de colunas
      let best = minS;
      for (let c = 1; c <= k; c++) {
        const linhas = Math.ceil(k / c);
        const s = Math.floor(Math.min((gw - (c - 1) * 6) / c, (gh - (linhas - 1) * 6) / linhas));
        if (s > best) best = s;
      }
      gr.style.setProperty('--s', Math.max(Math.min(best, maxS), 40) + 'px');
    }
  }

  function conta(b) {
    if (!rod || rod.prontos || travado) return;
    if (b.classList.contains('con-ja')) { b.classList.remove('con-brilha'); void b.offsetWidth; b.classList.add('con-brilha'); return; }
    rod.contados++;
    const k = rod.contados;
    b.classList.add('con-ja');
    const i = document.createElement('i'); i.textContent = k; b.appendChild(i);
    msfx.pop(Math.min(k - 1, 10));
    mostraConta(k);
    fala(numG(k, rod.it.g));
    if (k >= rod.N) { rod.prontos = true; later(perguntar, 650); }
  }

  function perguntar() {
    if (!vivo || !rod) return;
    const N = rod.N;
    const cand = shuffle([N - 1, N + 1, N - 2, N + 2, N + 3].filter((x) => x >= 1 && x !== N));
    const ops = [N, cand[0], cand[1]].sort((a, b) => a - b);
    elResp.innerHTML = ops.map((x) => `<button type="button" class="con-bt" data-n="${x}">${x}</button>`).join('');
    elResp.querySelectorAll('.con-bt').forEach((b) => b.addEventListener('click', () => escolhe(b)));
    elResp.classList.remove('con-off');
    fala(`${rod.qt} ${rod.it.p}? Escolha o número!`);
    ui.hint(`${rod.qt} ${rod.it.p}? Toque no número certo.`);
  }

  function escolhe(b) {
    if (!rod || travado || ganhou) return;
    const x = Number(b.dataset.n);
    if (x === rod.N) {
      travado = true;
      b.classList.add('con-certo');
      msfx.full(); confete(24);
      fala(`Isso! ${cap(numG(rod.N, rod.it.g))} ${rod.N === 1 ? rod.it.s : rod.it.p}!`);
      elFrase.innerHTML = `🎉 Isso, ${esc(P.kid)}! São <b>${rod.N}</b> ${rod.N === 1 ? rod.it.s : rod.it.p}!`;
      later(() => {
        if (!vivo) return;
        travado = false;
        if (r >= R) return fim();
        proxima();
      }, 1500);
    } else {
      erros++;
      msfx.no();
      b.classList.remove('con-nao'); void b.offsetWidth; b.classList.add('con-nao');
      recontar();
    }
  }

  // erro: contamos juntos de novo, item por item (sem perder nada)
  function recontar() {
    travado = true;
    const its = [...elArea.querySelectorAll('.con-it')];
    fala('Vamos contar juntos de novo!');
    its.forEach((b, i) => later(() => {
      if (!vivo) return;
      b.classList.remove('con-brilha'); void b.offsetWidth; b.classList.add('con-brilha');
      msfx.tap(); fala(numG(i + 1, rod.it.g)); 
    }, 1300 + i * (idade <= 4 ? 750 : 520)));
    later(() => { if (!vivo) return; travado = false; fala(`${rod.qt} ${rod.it.p}?`); }, 1500 + its.length * (idade <= 4 ? 750 : 520));
  }

  function fim() {
    ganhou = true;
    msfx.win(); confete(60);
    const p = pessoa(0);
    elFrase.innerHTML = `🏆 ${esc(P.kid)} sabe contar! ${esc(cap(P.art(p)) + ' ' + P.nome(p)).trim()} adorou!`;
    fala(`Parabéns, ${P.kid}! Você contou tudo certinho!`);
    elResp.classList.add('con-off');
    const stars = erros === 0 ? 3 : erros <= 2 ? 2 : 1;
    later(() => { if (vivo) ui.win({ stars }); }, 1200);
  }

  function confete(qt) {
    const c = document.createElement('div'); c.className = 'con-conf';
    const cs = ['#ff4d5e', '#2e8bff', '#ffc61a', '#22c55e', '#ff6fb5', '#8b5cf6'];
    for (let i = 0; i < qt; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%'; p.style.background = cs[i % cs.length];
      p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); p.style.animationDelay = Math.random() * 0.3 + 's';
      c.appendChild(p);
    }
    root.appendChild(c); later(() => c.remove(), 1900);
  }

  function pessoa(i) { return P.fam.length ? P.fam[i % P.fam.length] : [{ quem: 'Mamãe', nome: '' }, { quem: 'Papai', nome: '' }][i % 2]; }

  proxima();

  return {
    destroy() {
      vivo = false; ro.disconnect();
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
