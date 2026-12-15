// Inglês Divertido — aprender palavras em inglês brincando (cores, números, animais, frutas, corpo, família).
// Instruções em português, palavras em inglês (voz en-US). Fase = 8 acertos.
import { msfx, rng, hash, shuffle } from '../common.js';

const CSS = `
.ing-wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;gap:10px;padding:56px 12px 12px;
 background:linear-gradient(160deg,#e0f2ff 0%,#fff3d6 50%,#e9ffe0 100%);overflow:hidden}
.ing-tema{font:400 clamp(16px,3.8vmin,22px) var(--display);background:var(--grape);color:#fff;border-radius:999px;padding:4px 16px}
.ing-card{position:relative;display:grid;place-items:center;gap:4px;min-width:min(78vw,260px);min-height:clamp(140px,30vmin,220px);padding:12px 22px;border-radius:28px;
 background:var(--card);border:3px solid var(--line);box-shadow:0 8px 0 #1d235014;cursor:pointer;touch-action:manipulation}
.ing-pic{font-size:clamp(70px,18vmin,130px);line-height:1;animation:ing-bob 2.6s ease-in-out infinite}
.ing-dot{width:clamp(80px,20vmin,140px);height:clamp(80px,20vmin,140px);border-radius:50%;border:4px solid #0002;box-shadow:inset 0 -10px 0 #0002}
.ing-num{display:flex;flex-direction:column;align-items:center;gap:2px}
.ing-num b{font:400 clamp(64px,16vmin,110px)/1 var(--display);color:var(--coral)}
.ing-num span{font-size:clamp(16px,3.6vmin,26px);letter-spacing:2px;max-width:240px;text-align:center;line-height:1.1}
.ing-name{font:400 clamp(18px,4.2vmin,26px) var(--display);color:var(--grape)}
.ing-word{font:400 clamp(26px,6vmin,40px) var(--display);color:var(--ink);min-height:1.1em}
.ing-ouvir{position:absolute;right:8px;top:8px;font-size:22px;opacity:.75}
.ing-ops{display:grid;grid-template-columns:repeat(var(--cols,2),minmax(0,1fr));gap:12px;width:min(100%,640px)}
.ing-op{min-height:var(--oh,76px);border-radius:22px;border:0;cursor:pointer;touch-action:manipulation;color:#fff;
 font:400 clamp(22px,5vmin,32px) var(--display);box-shadow:0 6px 0 #0003;display:grid;place-items:center;padding:6px 10px;transition:transform .12s}
.ing-op:active{transform:translateY(4px);box-shadow:0 2px 0 #0003}
.ing-op .ing-pic{font-size:clamp(44px,11vmin,70px);animation:none}
.ing-op .ing-dot{width:clamp(50px,12vmin,76px);height:clamp(50px,12vmin,76px)}
.ing-op .ing-num b{font-size:clamp(40px,10vmin,64px);color:#fff}
.ing-op .ing-num span{font-size:14px}
.ing-op.ok{background:var(--lime)!important;color:#14300a;transform:scale(1.06)}
.ing-op.shake{animation:ing-shake .4s}
.ing-op.off{opacity:.35;pointer-events:none}
.ing-slots{display:flex;gap:5px;justify-content:center}
.ing-slot{width:var(--sw,46px);height:calc(var(--sw,46px) * 1.25);border-radius:12px;background:var(--card);border:3px dashed var(--line);display:grid;place-items:center;
 font:400 calc(var(--sw,46px) * .7) var(--display);color:var(--ink)}
.ing-slot.now{border:3px solid var(--sky)}
.ing-slot.okk{background:var(--lime);border:3px solid #4f9a0e;color:#14300a}
.ing-tiles{display:flex;flex-wrap:wrap;gap:9px;justify-content:center;max-width:640px}
.ing-tile{width:60px;height:60px;border-radius:18px;border:0;color:#fff;font:400 34px var(--display);cursor:pointer;box-shadow:0 5px 0 #0003;touch-action:manipulation;transition:opacity .2s,transform .12s}
.ing-tile.used{opacity:0;pointer-events:none}
.ing-tile.shake{animation:ing-shake .4s}
.ing-tile.glow{outline:5px solid var(--sun);outline-offset:3px}
.ing-stars{font-size:22px;letter-spacing:2px}
.ing-conf{position:absolute;width:10px;height:14px;border-radius:3px;top:35%;pointer-events:none;animation:ing-fall 1.3s ease-out forwards}
@keyframes ing-bob{50%{transform:translateY(-8px) scale(1.04)}}
@keyframes ing-shake{20%{transform:translateX(-9px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
@keyframes ing-fall{to{transform:translate(var(--dx),var(--dy)) rotate(540deg);opacity:0}}
`;
const CORES = ['#ff5d8f', '#3fa7ff', '#ff9a2e', '#7c5cff', '#2fb67c', '#e0457b', '#00a6a6', '#c86bfa'];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function falar(t, lang = 'en-US', rate = 0.8) {
  try {
    const s = globalThis.speechSynthesis; if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(t); u.lang = lang; u.rate = rate;
    const v = s.getVoices().find((x) => x.lang && x.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
    if (v) u.voice = v;
    s.speak(u);
  } catch {}
}
function confete(box) {
  for (let i = 0; i < 24; i++) {
    const c = document.createElement('i'); c.className = 'ing-conf';
    c.style.left = 30 + Math.random() * 40 + '%'; c.style.background = CORES[i % CORES.length];
    c.style.setProperty('--dx', (Math.random() * 2 - 1) * 180 + 'px'); c.style.setProperty('--dy', 60 + Math.random() * 260 + 'px');
    box.appendChild(c); setTimeout(() => c.remove(), 1400);
  }
}
// ---- vocabulário ----
const T = (w, pt, e) => ({ w, pt, e });
const TEMAS = {
  cores: { nome: 'Cores', kind: 'cor', itens: [T('Red', 'vermelho', '#ff3b3b'), T('Blue', 'azul', '#2e7bff'), T('Green', 'verde', '#2fb64a'), T('Yellow', 'amarelo', '#ffd21a'),
    T('Orange', 'laranja', '#ff8a1a'), T('Purple', 'roxo', '#8b4dff'), T('Pink', 'rosa', '#ff7ac3'), T('Black', 'preto', '#222'), T('White', 'branco', '#fff'), T('Brown', 'marrom', '#8a5a2b')] },
  numeros: { nome: 'Números', kind: 'num', itens: ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'].map((w, i) => T(w, String(i + 1), i + 1)) },
  animais: { nome: 'Animais', kind: 'emo', itens: [T('Dog', 'cachorro', '🐶'), T('Cat', 'gato', '🐱'), T('Cow', 'vaca', '🐮'), T('Pig', 'porco', '🐷'), T('Horse', 'cavalo', '🐴'),
    T('Duck', 'pato', '🦆'), T('Fish', 'peixe', '🐟'), T('Bird', 'passarinho', '🐦'), T('Frog', 'sapo', '🐸'), T('Lion', 'leão', '🦁'), T('Monkey', 'macaco', '🐵'), T('Elephant', 'elefante', '🐘')] },
  frutas: { nome: 'Frutas', kind: 'emo', itens: [T('Apple', 'maçã', '🍎'), T('Banana', 'banana', '🍌'), T('Grapes', 'uvas', '🍇'), T('Strawberry', 'morango', '🍓'), T('Orange', 'laranja', '🍊'),
    T('Watermelon', 'melancia', '🍉'), T('Pineapple', 'abacaxi', '🍍'), T('Pear', 'pera', '🍐'), T('Cherry', 'cereja', '🍒'), T('Lemon', 'limão', '🍋')] },
  corpo: { nome: 'Corpo', kind: 'emo', itens: [T('Eye', 'olho', '👁️'), T('Nose', 'nariz', '👃'), T('Ear', 'orelha', '👂'), T('Mouth', 'boca', '👄'), T('Hand', 'mão', '✋'),
    T('Foot', 'pé', '🦶'), T('Leg', 'perna', '🦵'), T('Arm', 'braço', '💪'), T('Tooth', 'dente', '🦷')] },
};
const FAM_EN = { mamae: ['Mom', '👩'], mae: ['Mom', '👩'], papai: ['Dad', '👨'], pai: ['Dad', '👨'], vovo: ['Grandma', '👵'], avo: ['Grandma', '👵'],
  'vovo^': ['Grandpa', '👴'], 'avo^': ['Grandpa', '👴'], tia: ['Aunt', '👩‍🦰'], tio: ['Uncle', '🧔'], irma: ['Sister', '👧'], irmao: ['Brother', '👦'],
  prima: ['Cousin', '👧'], primo: ['Cousin', '👦'], madrinha: ['Godmother', '👩'], padrinho: ['Godfather', '👨'], dinda: ['Godmother', '👩'], dindo: ['Godfather', '👨'] };
const tira = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
function temaFamilia(C) {
  const itens = [];
  for (const f of C.familia || []) {
    if (!f || !f.nome) continue;
    let k = tira(f.quem); if (/ô/i.test(f.quem || '') && (k === 'vovo' || k === 'avo')) k += '^';
    const m = FAM_EN[k]; if (!m || itens.some((x) => x.w === m[0])) continue;
    itens.push({ w: m[0], pt: f.quem, e: m[1], nome: f.nome, frase: `This is ${m[0]} ${f.nome}` });
  }
  const base = [['Mom', 'Mamãe', '👩'], ['Dad', 'Papai', '👨'], ['Grandma', 'Vovó', '👵'], ['Grandpa', 'Vovô', '👴'], ['Sister', 'Irmã', '👧'], ['Brother', 'Irmão', '👦'], ['Baby', 'Bebê', '👶']];
  for (const [w, pt, e] of base) if (itens.length < 6 && !itens.some((x) => x.w === w)) itens.push({ w, pt, e });
  const me = { w: 'Me', pt: 'Eu', e: C.sexo === 'menino' ? '🙋‍♂️' : C.sexo === 'menina' ? '🙋‍♀️' : '🙋', nome: C.crianca, frase: `This is me, ${C.crianca}!` };
  return { nome: 'Família', kind: 'emo', itens: [...itens, me] };
}
function temasDaIdade(idade, C) {
  const fam = temaFamilia(C);
  const num = idade <= 5 ? { ...TEMAS.numeros, itens: TEMAS.numeros.itens.slice(0, 5), nome: 'Números 1–5' } : { ...TEMAS.numeros, nome: 'Números 1–10' };
  const cores = idade <= 5 ? { ...TEMAS.cores, itens: TEMAS.cores.itens.slice(0, 6) } : TEMAS.cores;
  if (idade <= 5) return [cores, fam, TEMAS.animais, num, TEMAS.frutas, TEMAS.corpo];
  return [cores, fam, num, TEMAS.animais, TEMAS.frutas, TEMAS.corpo];
}
function visual(it, kind, grande) {
  if (kind === 'cor') return `<div class="ing-dot" style="background:${it.e}"></div>`;
  if (kind === 'num') return `<div class="ing-num"><b>${it.e}</b>${grande ? `<span>${'⭐'.repeat(it.e)}</span>` : ''}</div>`;
  return `<div class="ing-pic">${it.e}</div>`;
}

export function start(ui, n) {
  const idade = Math.max(2, Math.min(14, Number(globalThis.MJ_IDADE) || 6));
  const C = globalThis.MJ_CRIANCA || { crianca: 'Você', sexo: '', familia: [] };
  C.crianca = String(C.crianca || 'Você');
  const fam = (C.familia || []).filter((f) => f && f.nome);
  const quem = (f) => `${f.quem ? f.quem + ' ' : ''}${f.nome}`.trim();
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const wrap = document.createElement('div'); wrap.className = 'ing-wrap'; ui.stage.appendChild(wrap);
  const temas = temasDaIdade(idade, C);
  const tema = temas[(n - 1) % temas.length];
  const anterior = n > 1 ? temas[(n - 2) % temas.length] : null;
  const r = rng(hash(n, idade, 31));
  const META = 8;
  const nOps = idade <= 5 ? 3 : 4;
  const escreve = idade >= 8; // 8+: algumas rodadas são para escrever
  // sequência de perguntas: itens do tema + 2 de revisão do tema anterior (repetição espaçada)
  const fila = [];
  const pool = shuffle(tema.itens.slice(), r);
  while (fila.length < META) for (const it of pool) { if (fila.length < META) fila.push({ it, tema }); }
  if (anterior && anterior !== tema) { const rv = shuffle(anterior.itens.slice(), r); fila[3] = { it: rv[0], tema: anterior }; fila[6] = { it: rv[1] || rv[0], tema: anterior }; }
  let q = 0, acertos = 0, erros = 0, travado = false, timers = [], modo = 'escolha';
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const tools = document.createElement('div'); tools.style.cssText = 'display:flex;gap:8px';
  tools.innerHTML = '<button class="btn sm" data-a="ouvir">🔊 Ouvir de novo</button>';
  ui.tools.appendChild(tools);
  const placar = () => ui.info(`Acertos <b>${acertos}</b>/${META}`);
  const fraseDe = (it) => it.frase || it.w;
  tools.querySelector('[data-a=ouvir]').onclick = () => { const f = fila[q]; f && falar(fraseDe(f.it)); };
  const torcedor = fam.length ? quem(fam[n % fam.length]) : '';
  ui.hint(idade <= 5 ? `Ouça a palavra em inglês e toque na figura certa! ${torcedor ? torcedor + ' quer ouvir você!' : ''}`
    : escreve ? 'Escolha a palavra em inglês ou monte com as letras.' : `Qual é o nome em inglês? Toque na palavra certa.`);

  function pergunta() {
    const f = fila[q]; const it = f.it, tm = f.tema;
    modo = escreve && q % 2 === 1 && it.w.length <= 10 && tm.kind !== 'num' ? 'escrever' : idade <= 5 ? 'ouvir' : 'escolha';
    wrap.dataset.ans = it.w; wrap.dataset.modo = modo;
    const outros = shuffle(tm.itens.filter((x) => x.w !== it.w), r).slice(0, nOps - 1);
    const ops = shuffle([it, ...outros], r);
    const nome = it.nome ? `<div class="ing-name">${esc(it.nome)}</div>` : '';
    if (modo === 'ouvir') {
      wrap.innerHTML = `<div class="ing-tema">${esc(tm.nome)}</div>
        <div class="ing-card" data-a="falar"><span class="ing-ouvir">🔊</span><div class="ing-pic">👂</div><div class="ing-word" data-w>?</div></div>
        <div class="ing-ops" style="--cols:${ops.length}">${ops.map((o, i) => `<button class="ing-op" data-w="${esc(o.w)}" style="background:${tm.kind === 'cor' ? '#ffffffcc' : CORES[i % CORES.length]}">${visual(o, tm.kind, false)}${o.nome ? `<small style="font-size:15px">${esc(o.nome)}</small>` : ''}</button>`).join('')}</div>`;
    } else if (modo === 'escolha') {
      wrap.innerHTML = `<div class="ing-tema">${esc(tm.nome)}</div>
        <div class="ing-card" data-a="falar">${visual(it, tm.kind, true)}${nome}<div class="ing-word" data-w></div></div>
        <div class="ing-ops" style="--cols:2">${ops.map((o, i) => `<button class="ing-op" data-w="${esc(o.w)}" style="background:${tm.kind === 'cor' ? '#3b3f6b' : CORES[i % CORES.length]}">${esc(o.w)}</button>`).join('')}</div>`;
    } else {
      const letras = it.w.toUpperCase().split('');
      const alfa = 'ABCDEFGHIKLMNOPRSTUWY'.split('').filter((l) => !letras.includes(l));
      const tiles = shuffle(letras.concat(shuffle(alfa, r).slice(0, 3)), r);
      const sw = Math.max(26, Math.min(48, ((wrap.clientWidth || 360) - 30) / letras.length - 5));
      wrap.innerHTML = `<div class="ing-tema">${esc(tm.nome)} · escreva!</div>
        <div class="ing-card" data-a="falar">${visual(it, tm.kind, true)}${nome}</div>
        <div class="ing-slots" style="--sw:${sw}px">${letras.map(() => '<div class="ing-slot"></div>').join('')}</div>
        <div class="ing-tiles">${tiles.map((l, i) => `<button class="ing-tile" data-l="${l}" style="background:${CORES[i % CORES.length]}">${l}</button>`).join('')}</div>`;
      let pos = 0, errAqui = 0;
      const slots = [...wrap.querySelectorAll('.ing-slot')];
      const mark = () => { slots.forEach((s, i) => s.classList.toggle('now', i === pos)); wrap.dataset.pos = pos; };
      mark();
      wrap.querySelectorAll('.ing-tile').forEach((t) => t.addEventListener('pointerdown', (e) => {
        e.preventDefault(); if (travado) return;
        if (t.dataset.l === letras[pos]) {
          msfx.tap(); t.classList.add('used'); slots[pos].textContent = letras[pos]; slots[pos].classList.add('okk'); pos++; errAqui = 0; mark();
          wrap.querySelectorAll('.ing-tile.glow').forEach((x) => x.classList.remove('glow'));
          if (pos >= letras.length) acertou(it);
        } else {
          msfx.no(); erros++; errAqui++; t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake');
          if (errAqui >= 2) { const g = [...wrap.querySelectorAll('.ing-tile:not(.used)')].find((x) => x.dataset.l === letras[pos]); g && g.classList.add('glow'); }
        }
      }));
    }
    wrap.querySelector('[data-a=falar]').onclick = () => falar(fraseDe(it));
    wrap.querySelectorAll('.ing-op').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); escolhe(b, it); }));
    const H = wrap.clientHeight || 600;
    wrap.style.setProperty('--oh', Math.max(idade <= 4 ? 84 : 60, Math.min(110, H / 7)) + 'px');
    // ouvir/escrever: a voz diz a palavra; escolha: a criança lê e depois ouve ao acertar
    later(() => { if (modo !== 'escolha') falar(fraseDe(it)); else if (it.frase) falar('Who is this?'); }, 250);
    placar();
  }
  function escolhe(b, it) {
    if (travado || b.classList.contains('off')) return;
    if (b.dataset.w === it.w) { b.classList.add('ok'); acertou(it); }
    else {
      msfx.no(); erros++;
      if (modo === 'escolha') falar(b.dataset.w);
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      later(() => b.classList.add('off'), 450);
    }
  }
  function acertou(it) {
    travado = true; acertos++; msfx.full(); confete(wrap); placar();
    const w = wrap.querySelector('[data-w]:not(button)'); if (w) w.textContent = it.w;
    falar(it.frase ? it.frase : `${it.w}! Great job!`);
    later(() => {
      q++;
      if (acertos >= META) {
        const stars = erros <= 1 ? 3 : erros <= 4 ? 2 : 1;
        ui.hint(torcedor ? `${torcedor} disse: Great job, ${C.crianca}!` : `Great job, ${C.crianca}!`);
        try { falar(`Great job, ${C.crianca}!`); } catch {}
        ui.win({ stars });
      } else { travado = false; pergunta(); }
    }, 1400);
  }
  pergunta();
  return {
    destroy() {
      timers.forEach(clearTimeout);
      try { globalThis.speechSynthesis && speechSynthesis.cancel(); } catch {}
      st.remove(); wrap.remove(); tools.remove();
    },
  };
}
