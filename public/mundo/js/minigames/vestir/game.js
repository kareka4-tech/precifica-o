// Vestir — personagem fofo no centro; abas Roupa, Cabeça, Pés e Acessório (2+ anos).
// Desafio da fase: "A Mamãe pediu: vista para ir à praia" (3 peças do tema). Nunca perde.
// REGRA DO DONO: menina só vê itens de menina, menino só de menino; bichinho só fantasias neutras.
import { msfx } from '../common.js';
import { isMuted } from '../../audio.js';
import { TEMAS, ORDEM_TEMAS, CATS, MENINA, MENINO, BICHO } from './itens.js';

const PELE = '#f5c9a0';
const META = 3;

const CSS = `
.ves-root{position:absolute;inset:0;display:grid;grid-template-rows:auto 1fr auto;gap:6px;padding:8px;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:manipulation;
  background:linear-gradient(170deg,#ffe3f1 0%,#e9e3ff 45%,#d8f3ff 100%)}
.ves-root.ves-lado{grid-template-columns:1fr minmax(300px,46%);grid-template-rows:auto 1fr}
.ves-root.ves-lado .ves-palco{grid-row:2;grid-column:1}
.ves-root.ves-lado .ves-painel{grid-row:1/3;grid-column:2}
.ves-root.ves-lado .ves-topo{grid-column:1}
.ves-topo{display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;min-width:0}
.ves-desafio{background:var(--card);color:var(--ink);border:3px solid var(--ink);border-radius:18px;padding:6px 12px;font:400 clamp(15px,3.8vw,21px)/1.2 var(--display);
  box-shadow:0 4px 0 #1d235026;text-align:center;max-width:100%}
.ves-desafio b{font-weight:400;color:var(--coral)}
.ves-prog{display:inline-flex;gap:4px;margin-left:6px;vertical-align:middle}
.ves-prog i{width:22px;height:22px;border-radius:50%;background:#1d235018;display:inline-grid;place-items:center;font-style:normal;font-size:14px;transition:background .3s}
.ves-prog i.ves-on{background:var(--mint);animation:ves-pulo .4s}
.ves-palco{position:relative;min-height:0;min-width:0;display:grid;place-items:center}
.ves-chao{position:absolute;left:50%;bottom:4%;width:min(70%,320px);height:26px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(#1d235022,transparent 70%)}
.ves-wrap{position:relative}
.ves-nome{position:absolute;left:50%;bottom:-6px;transform:translate(-50%,100%);font:400 18px var(--display);color:#1d2350;white-space:nowrap}
.ves-b{position:absolute;left:0;top:0;width:240px;height:380px;transform-origin:0 0}
.ves-b > *{position:absolute;box-sizing:border-box}
.ves-b .ves-pulo{animation:ves-pulo .35s}
.ves-pele{background:var(--pele)}
.ves-braco{width:26px;height:98px;top:146px;border-radius:13px}
.ves-perna{width:24px;height:108px;top:236px;border-radius:12px}
.ves-pe0{width:34px;height:18px;top:336px;border-radius:50%;background:color-mix(in srgb,var(--pele) 85%,#a0522d)}
.ves-corpo{left:78px;top:136px;width:84px;height:110px;border-radius:30px 30px 18px 18px}
.ves-pesc{left:108px;top:124px;width:24px;height:22px;border-radius:8px}
.ves-cab{left:58px;top:14px;width:124px;height:124px;border-radius:50%;box-shadow:inset -8px -8px 0 #0000000d}
.ves-olho{width:12px;height:15px;top:70px;border-radius:50%;background:#2b2140}
.ves-olho:after{content:'';position:absolute;left:3px;top:3px;width:4px;height:4px;border-radius:50%;background:#fff}
.ves-boch{width:18px;height:10px;top:92px;border-radius:50%;background:#ff7aa4;opacity:.45}
.ves-boca{left:108px;top:90px;width:24px;height:13px;border:4px solid #b4475e;border-top:0;border-radius:0 0 14px 14px}
.ves-cabelo{background:#5b3a1e}
.ves-cabelo.ves-franja{left:56px;top:10px;width:128px;height:56px;border-radius:64px 64px 18px 40px}
.ves-cabelo.ves-curto{left:56px;top:8px;width:128px;height:50px;border-radius:64px 64px 22px 22px}
.ves-cabelo.ves-ma{width:40px;height:52px;top:56px;border-radius:50%}
.ves-bichocab{left:120px;top:76px;transform:translate(-50%,-50%);font-size:132px;line-height:1}
.ves-base-top{left:84px;top:150px;width:72px;height:88px;border-radius:14px;background:#ffffff;border:2px solid #1d235014}
.ves-base-top:before,.ves-base-top:after{content:'';position:absolute;top:-14px;width:10px;height:16px;background:#fff;border-radius:4px}
.ves-base-top:before{left:10px}.ves-base-top:after{right:10px}
.ves-base-sh{left:88px;top:224px;width:64px;height:36px;border-radius:8px 8px 14px 14px;background:#bfe3ff}
.ves-top{left:74px;top:136px;width:92px;height:106px;border-radius:28px 28px 14px 14px}
.ves-top.ves-longo{height:168px;border-radius:28px 28px 18px 18px}
.ves-top.ves-sem{left:82px;top:150px;width:76px;height:90px;border-radius:14px}
.ves-top.ves-maio{height:112px;border-radius:14px 14px 30px 30px}
.ves-alca{width:10px;height:18px;top:136px;border-radius:4px}
.ves-manga{width:32px;top:138px;border-radius:16px}
.ves-gravata{left:113px;top:142px;width:14px;height:46px;background:#e0314f;clip-path:polygon(50% 0,100% 18%,70% 30%,100% 100%,50% 88%,0 100%,30% 30%,0 18%)}
.ves-capa{left:58px;top:132px;width:124px;height:178px;clip-path:polygon(22% 0,78% 0,100% 100%,0 100%);border-radius:0 0 18px 18px}
.ves-asa{width:58px;height:82px;top:140px;border-radius:50%;background:#ffffffb0;border:3px solid #9fd8ff}
.ves-short{width:34px;height:50px;top:224px;border-radius:6px 6px 8px 8px}
.ves-calca{width:34px;height:120px;top:224px;border-radius:6px 6px 8px 8px}
.ves-cos{left:86px;top:220px;width:68px;height:22px;border-radius:8px}
.ves-saia{left:64px;top:216px;width:112px;height:66px;clip-path:polygon(20% 0,80% 0,100% 100%,0 100%)}
.ves-vestido{left:56px;top:206px;width:128px;height:92px;clip-path:polygon(22% 0,78% 0,100% 100%,0 100%)}
.ves-emo{line-height:1;transform:translate(-50%,-50%);pointer-events:none;filter:drop-shadow(0 3px 0 #0000001f)}
.ves-gorro{left:58px;top:2px;width:124px;height:64px;border-radius:62px 62px 10px 10px;border-bottom:14px solid #ffffffcc}
.ves-gorro:after{content:'';position:absolute;left:50%;top:-16px;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:#fff}
.ves-touca{left:52px;top:-28px;width:140px;height:96px;clip-path:polygon(0 100%,100% 100%,92% 8%,80% 0)}
.ves-touca-p{left:178px;top:-36px;width:26px;height:26px;border-radius:50%;background:#fff}
.ves-festa{left:92px;top:-44px;width:58px;height:74px;clip-path:polygon(50% 0,100% 100%,0 100%)}
.ves-festa-p{left:110px;top:-56px;width:22px;height:22px;border-radius:50%;background:#ffd21a}
.ves-painel{display:flex;flex-direction:column;gap:6px;min-height:0;min-width:0}
.ves-abas{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.ves-aba{min-height:58px;border-radius:16px;border:3px solid #1d235022;background:#ffffffb3;color:#1d2350;font:400 clamp(13px,3.3vw,17px)/1.1 var(--display);cursor:pointer;display:grid;place-items:center;gap:2px;padding:4px}
.ves-aba span{font-size:24px;line-height:1}
.ves-aba.ves-at{background:var(--sun);border-color:#1d2350;box-shadow:0 4px 0 #1d2350}
.ves-itens{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--it,84px),1fr));gap:8px;overflow:auto;min-height:0;padding:2px 2px 6px;align-content:start}
.ves-root:not(.ves-lado) .ves-itens{grid-auto-flow:column;grid-auto-columns:var(--it,84px);grid-template-columns:none;overflow-x:auto;overflow-y:hidden;padding-bottom:8px;scroll-snap-type:x proximity}
.ves-root:not(.ves-lado) .ves-it{scroll-snap-align:start}
.ves-root:not(.ves-lado) .ves-desafio{font-size:clamp(14px,3.6vw,19px);padding:4px 10px}
.ves-it{position:relative;min-height:var(--it,84px);border-radius:20px;border:3px solid #1d235022;background:#fff;color:#1d2350;cursor:pointer;display:grid;place-items:center;align-content:center;gap:2px;padding:6px 4px;
  font:700 12px/1.1 var(--body,inherit);box-shadow:0 4px 0 #1d23501a;transition:transform .08s}
.ves-it:active{transform:translateY(3px)}
.ves-it span{font-size:calc(var(--it,84px)*.46);line-height:1}
.ves-it.ves-usando{border-color:var(--mint);background:#e6fff5;box-shadow:0 0 0 3px var(--mint)}
.ves-it.ves-nao{animation:ves-nao .45s}
.ves-it em{position:absolute;right:4px;top:2px;font-style:normal;font-size:16px}
.ves-escolha{position:absolute;inset:0;z-index:3;display:grid;place-items:center;align-content:center;gap:16px;padding:16px;background:linear-gradient(170deg,#ffe3f1,#e9e3ff 50%,#d8f3ff)}
.ves-escolha h3{margin:0;font:400 clamp(24px,6vw,36px)/1.1 var(--display);color:#1d2350;text-align:center}
.ves-ops{display:flex;flex-wrap:wrap;justify-content:center;gap:14px}
.ves-op{width:clamp(120px,36vw,160px);height:clamp(130px,38vw,170px);border-radius:26px;border:3px solid #1d2350;background:#fff;color:#1d2350;cursor:pointer;display:grid;place-items:center;align-content:center;gap:6px;
  font:400 20px/1.1 var(--display);box-shadow:0 6px 0 #1d2350}
.ves-op span{font-size:64px;line-height:1}
.ves-op:active{transform:translateY(4px);box-shadow:0 2px 0 #1d2350}
.ves-conf{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:4}
.ves-conf i{position:absolute;top:-12px;width:10px;height:14px;border-radius:3px;animation:ves-cai 1.4s ease-in forwards}
.ves-fala{position:absolute;left:50%;top:6px;transform:translateX(-50%);z-index:2;background:#fff;color:#1d2350;border:3px solid #1d2350;border-radius:16px;padding:6px 12px;font:400 17px/1.15 var(--display);
  max-width:92%;text-align:center;pointer-events:none;transition:opacity .3s}
.ves-fala.ves-some{opacity:0}
@keyframes ves-pulo{0%{transform:scale(1)}40%{transform:scale(1.18)}100%{transform:scale(1)}}
@keyframes ves-nao{0%,100%{translate:0}20%{translate:-8px}40%{translate:8px}60%{translate:-5px}80%{translate:3px}}
@keyframes ves-cai{to{transform:translate(var(--dx),110vh) rotate(720deg)}}
@keyframes ves-danca{0%,100%{transform:rotate(0)}25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}
.ves-wrap.ves-feliz{animation:ves-danca .6s 3}
.ves-wrap.ves-pulo{animation:ves-pulo .35s}
`;

export function start(ui, n) {
  const idade = Math.max(2, Math.min(14, Number(globalThis.MJ_IDADE) || 5));
  const P = gente();
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let vivo = true, tFala = 0;

  const tema = ORDEM_TEMAS[(n - 1) % ORDEM_TEMAS.length];
  const T = TEMAS[tema];
  const pede = P.fam.length ? P.fam[(n - 1) % P.fam.length] : null;
  const marcaTema = idade <= 4; // pequenos: os itens do tema mostram o desenho do tema

  const root = document.createElement('div'); root.className = 'ves-root';
  root.innerHTML = `<style>${CSS}</style>
    <div class="ves-topo"><div class="ves-desafio"></div></div>
    <div class="ves-palco"><div class="ves-chao"></div><div class="ves-wrap"><div class="ves-b"></div><div class="ves-nome"></div></div><div class="ves-fala ves-some"></div></div>
    <div class="ves-painel"><div class="ves-abas"></div><div class="ves-itens"></div></div>`;
  ui.stage.appendChild(root);
  { const fl = ui.stage.querySelector('.fala'); if (fl) fl.style.pointerEvents = 'none'; } // o recado da família não pode bloquear toques
  const elDes = root.querySelector('.ves-desafio'), elPalco = root.querySelector('.ves-palco'), elWrap = root.querySelector('.ves-wrap'), elB = root.querySelector('.ves-b');
  const elNome = root.querySelector('.ves-nome'), elAbas = root.querySelector('.ves-abas'), elItens = root.querySelector('.ves-itens'), elFala = root.querySelector('.ves-fala');

  const btOuvir = botao('🔊 Ouvir', () => fala(pedido()));
  const btTirar = botao('🔄 Tirar tudo', () => { if (!quem) return; usando = {}; msfx.undo(); desenha(); listaItens(); progresso(); });

  let quem = null;          // 'menina' | 'menino' | 'gato' | 'cachorro'
  let guarda = null;        // itens permitidos (nunca mistura)
  let aba = 'roupa', usando = {}, erros = 0, errados = new Set(), ganhou = false;

  const ro = new ResizeObserver(() => ajusta());
  ro.observe(root);

  // ---------- escolha do personagem
  function escolha() {
    const ops = [];
    if (P.sexo === 'menina') ops.push({ id: 'menina', ico: '👧', nome: P.kid });
    else if (P.sexo === 'menino') ops.push({ id: 'menino', ico: '👦', nome: P.kid });
    else ops.push({ id: 'menina', ico: '👧', nome: 'Menina' }, { id: 'menino', ico: '👦', nome: 'Menino' });
    ops.push({ id: 'gato', ico: '🐱', nome: 'Gatinho' }, { id: 'cachorro', ico: '🐶', nome: 'Cachorrinho' });
    const d = document.createElement('div'); d.className = 'ves-escolha';
    d.innerHTML = `<h3>${P.sexo ? `Quem vamos vestir, ${esc(P.kid)}?` : 'Menina ou menino? Ou um bichinho?'}</h3>
      <div class="ves-ops">${ops.map((o) => `<button type="button" class="ves-op" data-q="${o.id}"><span>${o.ico}</span>${esc(o.nome)}</button>`).join('')}</div>`;
    d.querySelectorAll('.ves-op').forEach((b) => b.addEventListener('click', () => { msfx.tap(); d.remove(); comeca(b.dataset.q); }));
    root.appendChild(d);
    ui.hint('Escolha quem você quer vestir.');
    ui.info(`${T.ico} ${cap(T.nome)}`);
    fala(P.sexo ? `Quem vamos vestir, ${P.kid}?` : 'Menina ou menino? Ou um bichinho?');
  }

  function comeca(q) {
    quem = q;
    guarda = q === 'menina' ? MENINA : q === 'menino' ? MENINO : BICHO(q === 'gato' ? 'gato' : 'cachorro');
    root.dataset.quem = q;
    const corBicho = q === 'gato' ? '#ffbe6e' : '#c9935e';
    elB.style.setProperty('--pele', q === 'gato' || q === 'cachorro' ? corBicho : PELE);
    elNome.textContent = q === 'gato' ? `Gatinho d${artKid()} ${P.kid}` : q === 'cachorro' ? `Cachorrinho d${artKid()} ${P.kid}` : P.kid;
    abas(); listaItens(); desenha(); progresso(); ajusta();
    ui.hint(idade <= 4 ? `Toque nas roupas. Os itens com ${T.ico} são para ${T.para}!` : `Escolha 3 peças certas para ${T.para}. Use as abas.`);
    fala(pedido());
  }

  function artKid() { return P.sexo === 'menina' ? 'a' : P.sexo === 'menino' ? 'o' : 'e'; }
  function alvo() { return quem === 'gato' ? 'o gatinho' : quem === 'cachorro' ? 'o cachorrinho' : P.sexo ? `${P.sexo === 'menina' ? 'a' : 'o'} ${P.kid}` : P.kid; }
  function pedido() {
    const q = pede ? `${cap(P.art(pede))} ${P.nome(pede)}`.trim() : 'A família';
    return `${q} pediu: vista ${alvo()} para ${T.para}! Escolha ${META} peças.`;
  }

  // ---------- abas e itens
  function abas() {
    elAbas.innerHTML = CATS.map((c) => `<button type="button" class="ves-aba${c.id === aba ? ' ves-at' : ''}" data-c="${c.id}"><span>${c.ico}</span>${c.nome}</button>`).join('');
    elAbas.querySelectorAll('.ves-aba').forEach((b) => b.addEventListener('click', () => { aba = b.dataset.c; msfx.tap(); abas(); listaItens(); }));
  }
  function listaItens() {
    if (!guarda) return;
    elItens.innerHTML = '';
    for (const it of guarda[aba]) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ves-it' + (usando[aba] === it ? ' ves-usando' : '');
      b.dataset.id = it.id; b.dataset.cat = aba; b.dataset.temas = it.temas.join(' ');
      b.innerHTML = `<span>${it.ico}</span>${esc(it.nome)}${marcaTema && it.temas.includes(tema) ? `<em>${T.ico}</em>` : ''}`;
      b.addEventListener('click', () => veste(it, b));
      elItens.appendChild(b);
    }
  }

  function veste(it, b) {
    if (ganhou) return;
    const cat = aba;
    if (usando[cat] === it) { delete usando[cat]; msfx.drop(); desenha(); listaItens(); progresso(); return; }
    usando[cat] = it;
    msfx.lift();
    desenha(cat);
    listaItens();
    const bom = it.temas.includes(tema);
    if (bom) {
      const k = contaTema();
      falaBalao(`${it.nome}! ${k >= META ? 'Pronto!' : `Ótimo para ${T.para}!`}`);
      if (k < META) confete(10);
    } else {
      if (!errados.has(it.id)) { errados.add(it.id); erros++; }
      const outro = TEMAS[it.temas[0]];
      falaBalao(`${it.nome} é bom para ${outro.para}. Para ${T.para}, tente outra coisa!`);
      const nb = elItens.querySelector(`[data-id="${it.id}"]`); if (nb) { nb.classList.add('ves-nao'); }
    }
    progresso();
    if (contaTema() >= META) venceu();
  }
  function contaTema() { return Object.values(usando).filter((x) => x && x.temas.includes(tema)).length; }

  function progresso() {
    const k = contaTema();
    elDes.innerHTML = `${pede ? `${esc(cap(P.art(pede)) + ' ' + P.nome(pede)).trim()} pediu:` : 'Desafio:'} vista ${esc(alvo())} para <b>${esc(T.para)}</b> ${T.ico}
      <span class="ves-prog">${[...Array(META)].map((_, i) => `<i class="${i < k ? 'ves-on' : ''}">${i < k ? '✔' : ''}</i>`).join('')}</span>`;
    ui.info(`${T.ico} Peças certas <b>${Math.min(k, META)}</b>/${META}`);
  }

  function venceu() {
    ganhou = true;
    msfx.win(); confete(60);
    elWrap.classList.add('ves-feliz');
    const q = pede ? `${cap(P.art(pede))} ${P.nome(pede)}`.trim() : 'Todo mundo';
    falaBalao(`Que lindo! ${q} adorou!`);
    fala(`Que lindo! ${alvo()} está pronto para ${T.para}! ${q} adorou!`.replace('pronto', quem === 'menina' ? 'pronta' : 'pronto'));
    const stars = erros <= 1 ? 3 : erros <= 3 ? 2 : 1;
    later(() => { if (vivo) ui.win({ stars }); }, 1800);
  }

  // ---------- desenho do personagem
  function desenha(pulou) {
    const bicho = quem === 'gato' || quem === 'cachorro';
    const h = [];
    const r = usando.roupa;
    if (r?.capa) h.push(`<div class="ves-capa" style="background:${r.capa}"></div>`);
    if (r?.asas) h.push(`<div class="ves-asa" style="left:30px;transform:rotate(-20deg)"></div><div class="ves-asa" style="left:152px;transform:rotate(20deg)"></div>`);
    // braços, pernas e pés
    h.push(`<div class="ves-pele ves-braco" style="left:54px;transform:rotate(8deg)"></div><div class="ves-pele ves-braco" style="left:160px;transform:rotate(-8deg)"></div>`);
    h.push(`<div class="ves-pele ves-perna" style="left:92px"></div><div class="ves-pele ves-perna" style="left:124px"></div>`);
    if (!usando.pes) h.push(`<div class="ves-pe0" style="left:86px"></div><div class="ves-pe0" style="left:120px"></div>`);
    h.push(`<div class="ves-pele ves-corpo"></div>`);
    if (!r) h.push(`<div class="ves-base-sh"></div><div class="ves-base-top"></div>`);
    if (r) h.push(roupa(r));
    h.push(`<div class="ves-pele ves-pesc"></div>`);
    // cabeça
    if (bicho) h.push(`<div class="ves-bichocab">${quem === 'gato' ? '🐱' : '🐶'}</div>`);
    else {
      if (quem === 'menina') h.push(`<div class="ves-cabelo ves-ma" style="left:34px"></div><div class="ves-cabelo ves-ma" style="left:166px"></div>`);
      h.push(`<div class="ves-pele ves-cab"></div>`);
      h.push(`<div class="ves-olho" style="left:92px"></div><div class="ves-olho" style="left:136px"></div><div class="ves-boch" style="left:76px"></div><div class="ves-boch" style="left:146px"></div><div class="ves-boca"></div>`);
      h.push(`<div class="ves-cabelo ${quem === 'menina' ? 'ves-franja' : 'ves-curto'}"></div>`);
    }
    if (usando.cabeca) h.push(cabeca(usando.cabeca, bicho));
    if (usando.pes) {
      const e = usando.pes.pe;
      h.push(`<div class="ves-emo" style="left:100px;top:344px;font-size:42px;transform:translate(-50%,-50%) scaleX(-1)">${e}</div><div class="ves-emo" style="left:140px;top:344px;font-size:42px">${e}</div>`);
    }
    if (usando.acess) {
      const a = usando.acess, at = a.at, dy = bicho && at.olhos ? -8 : 0;
      h.push(`<div class="ves-emo" style="left:${at.x}px;top:${at.y + dy}px;font-size:${at.fs}px">${a.e}</div>`);
    }
    elB.innerHTML = h.join('');
    if (pulou) { elWrap.classList.remove('ves-pulo'); void elWrap.offsetWidth; elWrap.classList.add('ves-pulo'); }
  }
  function fundo(cor, pad) {
    if (pad === 'listras') return `background:repeating-linear-gradient(0deg,${cor} 0 10px,#ffffff 10px 18px)`;
    if (pad === 'bolinhas') return `background:radial-gradient(#ffffffd0 0 3px,transparent 4px) 0 0/16px 16px,${cor}`;
    if (pad === 'xadrez') return `background:repeating-linear-gradient(90deg,#ffffff40 0 8px,transparent 8px 16px),repeating-linear-gradient(0deg,#ffffff40 0 8px,transparent 8px 16px),${cor}`;
    if (pad === 'abelha') return `background:repeating-linear-gradient(0deg,${cor} 0 16px,#2b2b2b 16px 28px)`;
    if (pad === 'brilho') return `background:radial-gradient(circle at 30% 25%,#ffffff90 0 6%,transparent 7%),radial-gradient(circle at 70% 60%,#ffffff70 0 4%,transparent 5%),${cor}`;
    return `background:${cor}`;
  }
  function roupa(r) {
    const h = [];
    const b = r.baixo;
    if (b) {
      const f = fundo(b.cor, b.pad);
      if (b.tipo === 'short' || b.tipo === 'calca') {
        const c = b.tipo === 'short' ? 'ves-short' : 'ves-calca';
        h.push(`<div class="${c}" style="left:86px;${f}"></div><div class="${c}" style="left:120px;${f}"></div><div class="ves-cos" style="${f}"></div>`);
      } else if (b.tipo === 'saia') h.push(`<div class="ves-saia" style="${f}"></div>`);
      else if (b.tipo === 'vestido') h.push(`<div class="ves-vestido" style="${f}"></div>`);
    }
    const t = r.top;
    if (t) {
      const f = fundo(t.cor, t.pad);
      if (t.manga === 'sem') {
        h.push(`<div class="ves-alca" style="left:90px;${f}"></div><div class="ves-alca" style="left:140px;${f}"></div>`);
        h.push(`<div class="ves-top ves-sem${t.maio ? ' ves-maio' : ''}" style="${f};border:2px solid #1d235014"></div>`);
      } else {
        const hm = t.manga === 'longa' ? 104 : 44;
        h.push(`<div class="ves-manga" style="left:50px;height:${hm}px;transform:rotate(8deg);${f}"></div><div class="ves-manga" style="left:158px;height:${hm}px;transform:rotate(-8deg);${f}"></div>`);
        h.push(`<div class="ves-top${t.longo ? ' ves-longo' : ''}" style="${f};border:2px solid #1d235014"></div>`);
        if (t.manga === 'longa') h.push(`<div class="ves-pele" style="left:54px;top:238px;width:24px;height:16px;border-radius:50%"></div><div class="ves-pele" style="left:162px;top:238px;width:24px;height:16px;border-radius:50%"></div>`);
      }
      if (t.gravata) h.push('<div class="ves-gravata"></div>');
    }
    return h.join('');
  }
  function cabeca(c, bicho) {
    const dy = bicho ? 6 : 0;
    if (c.css === 'gorro') return `<div class="ves-gorro" style="background:${c.cor};top:${2 + dy}px"></div>`;
    if (c.css === 'touca') return `<div class="ves-touca" style="${fundo(c.cor, 'bolinhas')};top:${-28 + dy}px"></div><div class="ves-touca-p" style="top:${-36 + dy}px"></div>`;
    if (c.css === 'festa') return `<div class="ves-festa" style="${fundo(c.cor, 'listras')};top:${-44 + dy}px"></div><div class="ves-festa-p" style="top:${-56 + dy}px"></div>`;
    const at = c.at;
    return `<div class="ves-emo" style="left:${at.x}px;top:${at.y + dy}px;font-size:${at.fs}px;${at.rot ? `rotate:${at.rot}deg;` : ''}">${c.e}</div>`;
  }

  // ---------- tamanho (retrato e paisagem)
  function ajusta() {
    const r = root.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const lado = r.width > r.height * 1.1 && r.width >= 560;
    root.classList.toggle('ves-lado', lado);
    const it = idade <= 4 ? 88 : 80;
    root.style.setProperty('--it', (r.width < 360 ? it - 8 : it) + 'px');
    // no retrato, o painel ocupa no máximo ~45% da altura
    const painel = root.querySelector('.ves-painel');
    painel.style.maxHeight = lado ? '' : Math.round(r.height * 0.42) + 'px';
    requestAnimationFrame(() => {
      if (!vivo) return;
      const p = elPalco.getBoundingClientRect();
      const k = Math.max(0.3, Math.min((p.width - 60) / 250, (p.height - 28) / 420, 1.6));
      elB.style.transform = `scale(${k})`;
      elWrap.style.width = 240 * k + 'px'; elWrap.style.height = 380 * k + 'px';
      elWrap.style.marginTop = 30 * k + 'px';
    });
  }

  // ---------- ajudantes de tela
  function botao(txt, fn) {
    const b = document.createElement('button'); b.className = 'btn sm'; b.type = 'button'; b.textContent = txt;
    b.addEventListener('click', fn); ui.tools.appendChild(b); return b;
  }
  function falaBalao(t) {
    elFala.textContent = t; elFala.classList.remove('ves-some');
    clearTimeout(tFala); tFala = setTimeout(() => elFala.classList.add('ves-some'), 2600);
    fala(t);
  }
  function confete(qt) {
    const c = document.createElement('div'); c.className = 'ves-conf';
    const cs = ['#ff4d5e', '#2e8bff', '#ffc61a', '#22c55e', '#ff6fb5', '#8b5cf6'];
    for (let i = 0; i < qt; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%'; p.style.background = cs[i % cs.length];
      p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); p.style.animationDelay = Math.random() * 0.3 + 's';
      c.appendChild(p);
    }
    root.appendChild(c); later(() => c.remove(), 1900);
  }

  progresso();
  escolha();
  ajusta();

  return {
    destroy() {
      vivo = false; ro.disconnect(); clearTimeout(tFala);
      timers.forEach(clearTimeout); timers.clear();
      try { globalThis.speechSynthesis?.cancel(); } catch {}
      root.remove(); btOuvir.remove(); btTirar.remove();
    },
  };
}

// ---------- ajudantes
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
  const sexo = M.sexo === 'menina' || M.sexo === 'menino' ? M.sexo : '';
  return { kid: M.crianca || 'você', sexo, fam, art, nome: (f) => `${f.quem || ''} ${f.nome || ''}`.trim() };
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
