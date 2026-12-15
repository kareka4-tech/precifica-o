// Quebra-cabeça — a imagem é desenhada no próprio jogo (cena com o nome da criança) e cortada em peças.
// Arraste uma peça sobre outra (ou toque em duas) para trocar. Peça no lugar certo fica presa.
import { msfx, rng, hash, shuffle } from '../common.js';
import { desenhaCena, CENAS } from './cenas.js';

const CSS = `
.qc-wrap{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:14px;padding:58px 12px 12px;
 background:linear-gradient(160deg,#e8fbe0 0%,#e0f2ff 55%,#fff0d9 100%);overflow:hidden}
.qc-wrap.land{flex-direction:row}.qc-wrap.port{flex-direction:column}
.qc-side{display:flex;flex-direction:column;align-items:center;gap:6px}
.qc-ref{border-radius:14px;border:3px solid #fff;box-shadow:0 5px 0 #1d235022;display:block}
.qc-wrap.port .qc-side{flex-direction:row;gap:10px}
.qc-wrap.port .qc-side small{text-align:left}
.qc-side small{font-weight:800;color:var(--mut);text-align:center;max-width:180px;line-height:1.2}
.qc-board{position:relative;border-radius:16px;background:#ffffff88;box-shadow:0 8px 0 #1d235020;border:3px solid #fff;touch-action:none}
.qc-p{position:absolute;border-radius:8px;background-repeat:no-repeat;cursor:grab;touch-action:none;box-shadow:0 0 0 2px #fff inset,0 3px 6px #0002;
 transition:left .22s,top .22s,transform .15s,box-shadow .2s}
.qc-p.sel{box-shadow:0 0 0 5px var(--sun) inset,0 6px 12px #0003;transform:scale(1.04);z-index:3}
.qc-p.drag{transition:none;z-index:5;transform:scale(1.08);box-shadow:0 10px 18px #0004;cursor:grabbing}
.qc-p.ok{box-shadow:none;cursor:default;border-radius:0}
.qc-p.ok.flash{animation:qc-flash .5s}
.qc-board.done .qc-p{border-radius:0}
.qc-conf{position:absolute;width:10px;height:14px;border-radius:3px;top:35%;pointer-events:none;animation:qc-fall 1.4s ease-out forwards;z-index:6}
@keyframes qc-flash{50%{filter:brightness(1.35)}}
@keyframes qc-fall{to{transform:translate(var(--dx),var(--dy)) rotate(540deg);opacity:0}}
`;
const CORES = ['#ff5d8f', '#3fa7ff', '#ff9a2e', '#7c5cff', '#2fb67c', '#ffd21a'];
function falar(t) {
  try { const s = globalThis.speechSynthesis; if (!s) return; s.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; u.rate = 0.95; s.speak(u); } catch {}
}
function confete(box) {
  for (let i = 0; i < 30; i++) {
    const c = document.createElement('i'); c.className = 'qc-conf';
    c.style.left = 25 + Math.random() * 50 + '%'; c.style.background = CORES[i % CORES.length];
    c.style.setProperty('--dx', (Math.random() * 2 - 1) * 200 + 'px'); c.style.setProperty('--dy', 80 + Math.random() * 280 + 'px');
    box.appendChild(c); setTimeout(() => c.remove(), 1500);
  }
}
function grade(idade, n) {
  if (idade <= 4) return n >= 6 ? 3 : 2;
  if (idade === 5) return n >= 3 ? 3 : 2;
  if (idade <= 8) return n >= 6 ? 4 : 3;
  return n >= 6 ? 5 : 4;
}

export function start(ui, n) {
  const idade = Math.max(2, Math.min(14, Number(globalThis.MJ_IDADE) || 6));
  const C = globalThis.MJ_CRIANCA || { crianca: 'Você', sexo: '', familia: [] };
  C.crianca = String(C.crianca || 'Você');
  const fam = (C.familia || []).filter((f) => f && f.nome);
  const quem = (f) => `${f.quem ? f.quem + ' ' : ''}${f.nome}`.trim();
  const G = grade(idade, n), N = G * G;
  const r = rng(hash(n, idade, 5));
  const cena = CENAS[(n - 1) % CENAS.length];
  // desenha a imagem (uma vez) num canvas fora da tela
  const de = C.sexo === 'menino' ? 'do' : C.sexo === 'menina' ? 'da' : 'de';
  const titulo = `${cena.nome} ${de} ${C.crianca}`;
  const oNome = `${cena.g} ${cena.nome.toLowerCase()} ${de} ${C.crianca}`;
  const S = 720;
  const cv = document.createElement('canvas'); cv.width = S; cv.height = S;
  desenhaCena(cv.getContext('2d'), S, cena, C, fam, r, titulo);
  const url = cv.toDataURL('image/jpeg', 0.86);

  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const wrap = document.createElement('div'); wrap.className = 'qc-wrap port'; ui.stage.appendChild(wrap);
  wrap.innerHTML = `<div class="qc-side"><img class="qc-ref" alt="Como fica a figura"><small>Assim fica: ${titulo.replace(/[<>&]/g, '')}</small></div><div class="qc-board"></div>`;
  const ref = wrap.querySelector('.qc-ref'); ref.src = url;
  const board = wrap.querySelector('.qc-board');
  // ordem: slot -> peça (índice correto). Embaralha sem deixar nenhuma no lugar (quando dá).
  let ordem;
  for (let k = 0; k < 50; k++) { ordem = shuffle([...Array(N).keys()], r); if (ordem.every((p, i) => p !== i)) break; }
  if (ordem.every((p, i) => p === i)) [ordem[0], ordem[1]] = [ordem[1], ordem[0]];
  const pecas = [...Array(N).keys()].map((i) => {
    const d = document.createElement('div'); d.className = 'qc-p'; d.dataset.i = i;
    d.style.backgroundImage = `url(${url})`; board.appendChild(d); return d;
  });
  let cel = 60, sel = null, movs = 0, fim = false, timers = [];
  const ondeEsta = (i) => ordem.indexOf(i);
  function pinta() {
    ordem.forEach((p, s) => {
      const d = pecas[p], x = (s % G) * cel, y = Math.floor(s / G) * cel;
      d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.width = cel + 'px'; d.style.height = cel + 'px';
      d.style.backgroundSize = `${cel * G}px ${cel * G}px`;
      d.style.backgroundPosition = `${-(p % G) * cel}px ${-Math.floor(p / G) * cel}px`;
      d.dataset.slot = s; d.classList.toggle('ok', p === s);
    });
    const certas = ordem.filter((p, s) => p === s).length;
    ui.info(`Peças certas <b>${certas}</b>/${N}`);
    board.dataset.ordem = ordem.join(',');
  }
  function medidas() {
    const W = wrap.clientWidth - 24, H = wrap.clientHeight - 70;
    const land = W > H * 1.15;
    wrap.classList.toggle('land', land); wrap.classList.toggle('port', !land);
    let tb, rs;
    if (land) { tb = Math.min(H, (W - 14) * 0.74); rs = Math.min(180, W - tb - 14, H * 0.5); }
    else { rs = Math.max(56, Math.min(110, H * 0.17)); tb = Math.min(W, H - rs - 18); }
    tb = Math.max(160, Math.floor(tb / G) * G);
    cel = tb / G;
    board.style.width = tb + 'px'; board.style.height = tb + 'px';
    ref.style.width = rs + 'px'; ref.style.height = rs + 'px';
    pinta();
  }
  const ro = new ResizeObserver(medidas); ro.observe(wrap);
  medidas();

  function troca(a, b) { // a, b = slots
    if (a === b) return;
    [ordem[a], ordem[b]] = [ordem[b], ordem[a]]; movs++;
    msfx.swap();
    const ok = [a, b].filter((s) => ordem[s] === s);
    pinta();
    if (ok.length) { msfx.full(); ok.forEach((s) => { const d = pecas[ordem[s]]; d.classList.remove('flash'); void d.offsetWidth; d.classList.add('flash'); }); }
    if (ordem.every((p, s) => p === s)) ganhou();
  }
  function ganhou() {
    fim = true; board.classList.add('done'); confete(wrap); msfx.win();
    const p = fam.length ? quem(fam[n % fam.length]) : '';
    falar(`Uhuu! Você montou ${oNome}!`);
    ui.hint(p ? `${p} adorou o quebra-cabeça, ${C.crianca}!` : `Muito bem, ${C.crianca}!`);
    const minimo = N - 1; // trocas suficientes no pior caso
    const stars = movs <= Math.ceil(minimo * 1.2) ? 3 : movs <= minimo * 2 ? 2 : 1;
    timers.push(setTimeout(() => ui.win({ stars }), 1100));
  }
  // arrastar ou tocar-tocar
  let drag = null;
  function slotEm(x, y) {
    const b = board.getBoundingClientRect();
    const cx = Math.floor((x - b.left) / cel), cy = Math.floor((y - b.top) / cel);
    if (cx < 0 || cy < 0 || cx >= G || cy >= G) return -1;
    return cy * G + cx;
  }
  board.addEventListener('pointerdown', (e) => {
    if (fim) return;
    const d = e.target.closest('.qc-p'); if (!d || d.classList.contains('ok')) return;
    e.preventDefault();
    drag = { d, s: +d.dataset.slot, x0: e.clientX, y0: e.clientY, l: parseFloat(d.style.left), t: parseFloat(d.style.top), moveu: false, id: e.pointerId };
    try { board.setPointerCapture(e.pointerId); } catch {}
    msfx.lift();
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.moveu && Math.hypot(dx, dy) > 8) { drag.moveu = true; drag.d.classList.add('drag'); sel && sel.classList.remove('sel'); sel = null; }
    if (drag.moveu) { drag.d.style.left = drag.l + dx + 'px'; drag.d.style.top = drag.t + dy + 'px'; }
  });
  const solta = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dg = drag; drag = null; dg.d.classList.remove('drag');
    if (dg.moveu) {
      const s = slotEm(e.clientX, e.clientY);
      if (s >= 0 && s !== dg.s && ordem[s] !== s) troca(dg.s, s); else { msfx.drop(); pinta(); }
      return;
    }
    // toque: seleciona / troca
    if (sel && sel !== dg.d) { const a = +sel.dataset.slot; sel.classList.remove('sel'); sel = null; troca(a, dg.s); }
    else if (sel === dg.d) { sel.classList.remove('sel'); sel = null; }
    else { sel = dg.d; sel.classList.add('sel'); }
  };
  board.addEventListener('pointerup', solta);
  board.addEventListener('pointercancel', (e) => { if (drag) { drag.d.classList.remove('drag'); drag = null; pinta(); } });

  const tools = document.createElement('div'); tools.style.cssText = 'display:flex;gap:8px';
  tools.innerHTML = '<button class="btn sm" data-a="dica">💡 Dica</button>';
  ui.tools.appendChild(tools);
  tools.querySelector('[data-a=dica]').onclick = () => { // coloca uma peça no lugar
    if (fim) return;
    const s = ordem.findIndex((p, k) => p !== k); if (s < 0) return;
    troca(ondeEsta(s), s);
  };
  const pessoa = fam.length ? quem(fam[(n + 1) % fam.length]) : '';
  ui.hint(idade <= 5 ? `Arraste as peças para montar ${oNome}!` : `Arraste uma peça até outra para trocar.${pessoa ? ' ' + pessoa + ' está na figura!' : ''}`);
  try { falar(`Vamos montar ${oNome}!`); } catch {}
  return {
    destroy() {
      timers.forEach(clearTimeout); ro.disconnect();
      try { globalThis.speechSynthesis && speechSynthesis.cancel(); } catch {}
      st.remove(); wrap.remove(); tools.remove();
    },
  };
}
