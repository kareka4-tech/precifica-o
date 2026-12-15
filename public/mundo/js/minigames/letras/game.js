// Primeiras Letras — monta palavras tocando nas letras (ou sílabas) na ordem certa.
// Começa pelo nome da criança e da família; depois palavras simples. Voz fala a letra e a palavra.
import { msfx, rng, hash, shuffle } from '../common.js';
import { PALAVRAS, emojiDe, rotulo } from './palavras.js';

const CSS = `
.let-wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;gap:10px;padding:56px 12px 12px;
 background:linear-gradient(160deg,#fff7d6 0%,#e3f4ff 55%,#ffe3f1 100%);overflow:hidden}
[data-theme=dark] .let-wrap{background:linear-gradient(160deg,#2a2650 0%,#1b3350 55%,#3a2147 100%)}
.let-card{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;max-width:760px}
.let-pic{font-size:clamp(64px,16vmin,120px);line-height:1;filter:drop-shadow(0 6px 0 #0001);animation:let-bob 2.4s ease-in-out infinite}
.let-who{font:400 clamp(18px,4.4vmin,26px) var(--display);color:var(--grape)}
.let-slots{display:flex;gap:6px;justify-content:center;flex-wrap:nowrap;max-width:100%}
.let-slot{flex:0 1 auto;width:var(--sw,58px);min-width:22px;height:var(--sh,70px);border-radius:14px;background:var(--card);border:3px dashed var(--line);
 display:grid;place-items:center;font:400 var(--sf,44px) var(--display);color:var(--ink);transition:transform .2s,background .2s}
.let-slot.ghost{color:#b9bfd3}
[data-theme=dark] .let-slot.ghost{color:#5d6480}
.let-slot.now{border-color:var(--sky);border-style:solid;animation:let-pulse 1s ease-in-out infinite}
.let-slot.ok{background:var(--lime);border:3px solid #4f9a0e;color:#14300a;transform:scale(1.06)}
.let-slot.sil{width:calc(var(--sw,58px) * 1.7)}
.let-tiles{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;max-width:720px}
.let-tile{min-width:var(--tz,72px);height:var(--tz,72px);padding:0 12px;border-radius:20px;border:0;cursor:pointer;touch-action:manipulation;
 font:400 calc(var(--tz,72px) * .6) var(--display);color:#fff;box-shadow:0 6px 0 #0003;transition:transform .12s,opacity .25s}
.let-tile:active{transform:translateY(4px);box-shadow:0 2px 0 #0003}
.let-tile.used{opacity:0;pointer-events:none;transform:scale(.4)}
.let-tile.glow{outline:5px solid var(--sun);outline-offset:3px;animation:let-pulse .8s ease-in-out infinite}
.let-tile.shake,.let-slot.shake{animation:let-shake .4s}
.let-done{font:400 clamp(28px,7vmin,48px) var(--display);color:var(--coral);animation:let-pop .5s}
.let-conf{position:absolute;width:10px;height:14px;border-radius:3px;top:40%;pointer-events:none;animation:let-fall 1.3s ease-out forwards}
@keyframes let-bob{50%{transform:translateY(-8px) rotate(-3deg)}}
@keyframes let-pulse{50%{transform:scale(1.07)}}
@keyframes let-shake{20%{transform:translateX(-9px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
@keyframes let-pop{0%{transform:scale(.3)}70%{transform:scale(1.15)}100%{transform:scale(1)}}
@keyframes let-fall{to{transform:translate(var(--dx),var(--dy)) rotate(540deg);opacity:0}}
`;
const CORES = ['#ff5d8f', '#3fa7ff', '#ff9a2e', '#7c5cff', '#2fb67c', '#e0457b', '#00a6a6', '#c86bfa'];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function falar(t, lang = 'pt-BR', rate = 0.85) {
  try {
    const s = globalThis.speechSynthesis; if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(t); u.lang = lang; u.rate = rate; u.pitch = 1.1;
    const v = s.getVoices().find((x) => x.lang && x.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
    if (v) u.voice = v;
    s.speak(u);
  } catch {}
}
function confete(box) {
  for (let i = 0; i < 26; i++) {
    const c = document.createElement('i'); c.className = 'let-conf';
    c.style.left = 30 + Math.random() * 40 + '%'; c.style.background = CORES[i % CORES.length];
    c.style.setProperty('--dx', (Math.random() * 2 - 1) * 180 + 'px'); c.style.setProperty('--dy', 60 + Math.random() * 260 + 'px');
    box.appendChild(c); setTimeout(() => c.remove(), 1400);
  }
}
const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

// monta a lista de palavras da fase
function montaFase(n, idade, C) {
  const r = rng(hash(n, idade, 77));
  const nomes = [{ txt: C.crianca, pic: emojiDe('', C.sexo), who: 'Seu nome!' }]
    .concat((C.familia || []).filter((f) => f && f.nome).map((f) => ({ txt: f.nome, pic: emojiDe(f.quem), who: rotulo(f) })))
    .map((p) => ({ ...p, txt: p.txt.trim().split(/\s+/)[0].toUpperCase() }))
    .filter((p) => p.txt.length >= 2 && p.txt.length <= 11);
  const tot = idade <= 5 ? 4 : 5;
  const silabas = idade >= 8;
  const nivel = idade <= 5 ? (n >= 5 ? 1 : 0) : idade <= 7 ? (n >= 3 ? 1 : 0) + (n >= 7 ? 1 : 0) : 1 + (n >= 2 ? 1 : 0);
  const lista = [];
  if (n === 1) lista.push(...nomes.slice(0, Math.min(3, tot - 1)));
  else if (n % 3 === 0 && nomes.length) lista.push(nomes[(n / 3) % nomes.length]); // repetição espaçada do nome
  else if (n % 3 === 2 && nomes.length > 1) lista.push(nomes[1 + (n % (nomes.length - 1))]);
  const banco = shuffle(PALAVRAS[Math.min(2, nivel)].filter((w) => !silabas || w.s.includes('-')), r);
  for (const w of banco) { if (lista.length >= tot) break; lista.push({ txt: w.w, pic: w.e, sil: w.s.split('-'), who: '' }); }
  // nomes: letra a letra; palavras: sílabas para 8+
  return lista.map((p) => ({ ...p, partes: silabas && p.sil ? p.sil : [...p.txt] }));
}

export function start(ui, n) {
  const idade = Math.max(2, Math.min(14, Number(globalThis.MJ_IDADE) || 6));
  const C = globalThis.MJ_CRIANCA || { crianca: 'Você', sexo: '', familia: [] };
  C.crianca = String(C.crianca || 'Você');
  const fam = (C.familia || []).filter((f) => f && f.nome);
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const wrap = document.createElement('div'); wrap.className = 'let-wrap'; ui.stage.appendChild(wrap);
  const fase = montaFase(n, idade, C);
  const copiar = idade <= 5; // letras em cinza para copiar
  const extras = idade <= 5 ? (n >= 3 ? 1 : 0) : idade <= 7 ? 2 : 3;
  let wi = 0, pos = 0, erros = 0, errosAqui = 0, fim = false, tiles = [], slots = [], timers = [];
  const later = (f, ms) => timers.push(setTimeout(f, ms));

  const tools = document.createElement('div'); tools.style.cssText = 'display:flex;gap:8px';
  tools.innerHTML = '<button class="btn sm" data-a="ouvir">🔊 Ouvir</button>';
  ui.tools.appendChild(tools);
  tools.querySelector('[data-a=ouvir]').onclick = () => { const p = fase[wi]; if (p) falar(p.txt.toLowerCase()); };

  ui.hint(copiar ? 'Toque nas letras iguais às cinzas, na ordem!' : idade >= 8 ? 'Ouça a palavra e monte com as sílabas na ordem.' : 'Olhe a figura, ouça a palavra e toque nas letras na ordem.');
  const placar = () => ui.info(`Palavras <b>${Math.min(wi, fase.length)}</b>/${fase.length}`);

  function medidas() {
    const p = fase[wi]; if (!p) return;
    const W = wrap.clientWidth || 360, H = wrap.clientHeight || 600;
    const k = p.partes.length, sil = p.partes[0].length > 1 || p.partes.some((x) => x.length > 1);
    const peso = p.partes.reduce((a, x) => a + (x.length > 1 ? 1.7 : 1), 0);
    const sw = Math.max(22, Math.min(64, (W - 24 - 6 * (k - 1)) / peso));
    wrap.style.setProperty('--sw', sw + 'px');
    wrap.style.setProperty('--sh', Math.min(76, sw * 1.2) + 'px');
    wrap.style.setProperty('--sf', Math.min(46, sw * (sil ? 0.5 : 0.75)) + 'px');
    const nt = tiles.length || 6;
    const porLinha = Math.ceil(nt / (H < 520 ? 1 : 2));
    const tz = Math.max(56, Math.min(idade <= 4 ? 92 : 80, (W - 24 - 10 * (porLinha - 1)) / porLinha, H / 6));
    wrap.style.setProperty('--tz', Math.max(idade <= 4 ? 80 : 56, Math.min(tz, 92)) + 'px');
  }
  const ro = new ResizeObserver(medidas); ro.observe(wrap);

  function monta() {
    const p = fase[wi]; pos = 0; errosAqui = 0;
    const r = rng(hash(n, wi, idade, 9));
    const ehNome = !p.sil;
    let pecas = p.partes.slice();
    const extra = [];
    if (p.partes[0].length > 1 || p.partes.some((x) => x.length > 1)) {
      const outras = PALAVRAS.flat().flatMap((w) => w.s.split('-')).filter((s) => !pecas.includes(s));
      shuffle(outras, r); extra.push(...outras.slice(0, extras));
    } else {
      const alfa = 'ABCDEFGHIJLMNOPRSTUVXZ'.split('').filter((l) => !pecas.map(semAcento).includes(l));
      shuffle(alfa, r); extra.push(...alfa.slice(0, extras));
    }
    pecas = shuffle(pecas.concat(extra), r);
    wrap.innerHTML = `<div class="let-card"><div class="let-pic">${p.pic}</div>${p.who ? `<div class="let-who">${esc(p.who)}</div>` : ''}
      <div class="let-slots">${p.partes.map((x) => `<div class="let-slot ${x.length > 1 ? 'sil' : ''} ${copiar ? 'ghost' : ''}">${copiar ? esc(x) : ''}</div>`).join('')}</div></div>
      <div class="let-tiles">${pecas.map((x, i) => `<button class="let-tile" data-l="${esc(x)}" style="background:${CORES[i % CORES.length]}">${esc(x)}</button>`).join('')}</div>`;
    slots = [...wrap.querySelectorAll('.let-slot')]; tiles = [...wrap.querySelectorAll('.let-tile')];
    wrap.dataset.alvo = p.partes.join('|');
    tiles.forEach((t) => t.addEventListener('pointerdown', (e) => { e.preventDefault(); toca(t); }));
    marca(); medidas(); placar();
    if (ehNome && p.who === 'Seu nome!') falar(`Vamos escrever o seu nome: ${p.txt.toLowerCase()}!`);
    else if (ehNome) falar(`Vamos escrever ${p.who}!`);
    else falar(p.txt.toLowerCase());
  }
  function marca() {
    slots.forEach((s, i) => s.classList.toggle('now', i === pos));
    wrap.dataset.pos = pos;
  }
  function toca(t) {
    if (fim || t.classList.contains('used')) return;
    const p = fase[wi]; const certo = p.partes[pos];
    if (t.dataset.l === certo) {
      msfx.tap(); falar(certo.length > 1 ? certo.toLowerCase() : certo);
      t.classList.add('used');
      const s = slots[pos]; s.textContent = certo; s.classList.remove('ghost', 'now'); s.classList.add('ok');
      tiles.forEach((x) => x.classList.remove('glow'));
      pos++; errosAqui = 0; marca();
      if (pos >= p.partes.length) palavraPronta();
    } else {
      msfx.no(); erros++; errosAqui++;
      t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake');
      if (errosAqui >= 2) { // ajuda: mostra qual é
        const s = slots[pos]; if (!s.textContent) { s.textContent = certo; s.classList.add('ghost'); }
        const g = tiles.find((x) => !x.classList.contains('used') && x.dataset.l === certo); g && g.classList.add('glow');
      }
    }
  }
  function palavraPronta() {
    const p = fase[wi];
    fim = true; msfx.full(); confete(wrap);
    const pessoa = fam.length ? rotulo(fam[(wi + n) % fam.length]) : '';
    const msg = p.who === 'Seu nome!' ? `${C.crianca}! Que lindo!` : p.who ? `${p.who}!` : `${p.txt}!`;
    const d = document.createElement('div'); d.className = 'let-done'; d.textContent = msg;
    wrap.querySelector('.let-card').appendChild(d);
    falar(p.who === 'Seu nome!' ? `${p.txt.toLowerCase()}! Muito bem, ${C.crianca}!` : `${p.txt.toLowerCase()}! ${pessoa ? pessoa + ' adorou!' : 'Muito bem!'}`);
    wi++; placar();
    later(() => {
      if (wi >= fase.length) {
        const stars = erros <= 1 ? 3 : erros <= 5 ? 2 : 1;
        ui.hint(pessoa ? `${pessoa} adorou ver você escrever, ${C.crianca}!` : `Parabéns, ${C.crianca}!`);
        ui.win({ stars });
      } else { fim = false; monta(); }
    }, 1500);
  }
  function tecla(e) {
    if (fim || e.ctrlKey || e.metaKey || e.key.length !== 1) return;
    const p = fase[wi]; if (!p) return;
    const L = e.key.toUpperCase();
    const certo = p.partes[pos];
    const t = tiles.find((x) => !x.classList.contains('used') && (x.dataset.l === certo && semAcento(certo)[0] === semAcento(L)))
      || tiles.find((x) => !x.classList.contains('used') && semAcento(x.dataset.l)[0] === semAcento(L));
    if (t) toca(t);
  }
  window.addEventListener('keydown', tecla);
  monta();
  return {
    destroy() {
      timers.forEach(clearTimeout); ro.disconnect(); window.removeEventListener('keydown', tecla);
      try { globalThis.speechSynthesis && speechSynthesis.cancel(); } catch {}
      st.remove(); wrap.remove(); tools.remove();
    },
  };
}
