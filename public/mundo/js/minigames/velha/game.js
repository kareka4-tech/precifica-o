// Jogo da Velha — a criança contra um parente (o computador).
// Ensina estratégia e antecipação: ver as linhas, bloquear o adversário e criar ameaças.
import { msfx } from '../common.js';

const LINHAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const CSS = `
.vel-root{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;
 background:linear-gradient(160deg,#fff0f6 0%,#fff6d6 55%,#e3f6ff 100%);overflow:hidden;user-select:none;-webkit-user-select:none}
.vel-top{display:flex;align-items:center;justify-content:center;gap:10px;width:min(100%,560px)}
.vel-pl{display:flex;align-items:center;gap:8px;background:#fff;border:2px solid var(--line);border-radius:18px;padding:6px 12px;font:400 18px var(--display);color:var(--ink);box-shadow:0 4px 0 #1d235014;min-width:0}
.vel-pl i{font-style:normal;font-size:30px;line-height:1}
.vel-pl b{font-size:26px;margin-left:4px}
.vel-pl span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:22vw}
.vel-pl.on{outline:3px solid var(--sun)}
.vel-vs{font:400 20px var(--display);color:var(--mut)}
.vel-mid{display:flex;align-items:center;justify-content:center;gap:14px;width:100%;flex:1;min-height:0}
.vel-par{display:flex;flex-direction:column;align-items:center;gap:6px;max-width:180px}
.vel-av{font-size:64px;line-height:1;filter:drop-shadow(0 4px 0 #1d235022);transition:transform .25s}
.vel-av.pula{animation:vel-pula .5s}
@keyframes vel-pula{30%{transform:translateY(-14px) rotate(-6deg)}60%{transform:translateY(0) rotate(5deg)}}
.vel-bal{position:relative;background:#fff;border:2.5px solid var(--ink);border-radius:16px;padding:8px 12px;font-weight:800;font-size:16px;color:var(--ink);text-align:center;min-height:44px;box-shadow:0 4px 0 #1d235018;transition:transform .2s}
.vel-bal.novo{animation:vel-bal .35s}
@keyframes vel-bal{0%{transform:scale(.7)}70%{transform:scale(1.06)}}
.vel-bd{--s:min(82vw,52vh,420px);width:var(--s);height:var(--s);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:10px;padding:10px;background:#1d2350;border-radius:24px;box-shadow:0 8px 0 #0e1230;flex:none}
.vel-c{width:100%;height:100%;overflow:hidden;border:0;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center;font:400 calc(var(--s)/4.6) var(--display);cursor:pointer;min-width:56px;min-height:56px;padding:0;line-height:1;transition:background .15s,transform .1s;color:var(--ink)}
.vel-c:active{transform:scale(.95)}
.vel-c.x{color:#ff3d7f}.vel-c.o{color:#2e8bff}
.vel-c.pop{animation:vel-pop .3s}
@keyframes vel-pop{0%{transform:scale(.3)}70%{transform:scale(1.12)}100%{transform:scale(1)}}
.vel-c.win{background:#ffe27a;animation:vel-brilha .6s infinite alternate}
@keyframes vel-brilha{to{background:#fff3b8;transform:scale(1.04)}}
.vel-c.dica{background:#d7ffe9;box-shadow:inset 0 0 0 4px #16c79a}
.vel-c.perigo{background:#ffe1e8}
.vel-shake{animation:vel-sh .35s}
@keyframes vel-sh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.vel-conf{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}
.vel-conf i{position:absolute;top:-30px;font-style:normal;font-size:26px;animation:vel-cai 1.6s ease-in forwards}
@keyframes vel-cai{to{transform:translateY(110vh) rotate(540deg)}}
@media (orientation:landscape) and (max-height:560px){.vel-bd{--s:min(56vh,420px)}.vel-av{font-size:46px}.vel-top{display:none}}
@media (orientation:portrait){.vel-mid{flex-direction:column}.vel-par{flex-direction:row;max-width:94%}.vel-av{font-size:48px}}
`;

function falar(t) {
  try { const u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; u.rate = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {}
}

function avatar(q = '') {
  const s = q.toLowerCase();
  if (/vovó|avó/.test(s)) return '👵';
  if (/vovô|avô|vovo/.test(s)) return '👴';
  if (/m[ãa]e|mam|tia|madrinha|irm[ãa]$/.test(s)) return '👩';
  if (/pai|papai|tio|padrinho|irm[ãa]o/.test(s)) return '👨';
  return '🧑';
}

export function vencedor(b) {
  for (const l of LINHAS) { const [a, c, d] = l; if (b[a] && b[a] === b[c] && b[a] === b[d]) return { quem: b[a], linha: l }; }
  return b.every(Boolean) ? { quem: 'empate', linha: [] } : null;
}

// minimax completo (o tabuleiro é pequeno): devolve nota para quem joga `eu`
function minimax(b, vez, eu, prof) {
  const v = vencedor(b);
  if (v) return v.quem === 'empate' ? 0 : v.quem === eu ? 10 - prof : prof - 10;
  let best = vez === eu ? -99 : 99;
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = vez;
    const s = minimax(b, vez === 'X' ? 'O' : 'X', eu, prof + 1);
    b[i] = '';
    best = vez === eu ? Math.max(best, s) : Math.min(best, s);
  }
  return best;
}
export function melhores(b, eu) {
  let best = -99, lista = [];
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = eu; const s = minimax(b, eu === 'X' ? 'O' : 'X', eu, 1); b[i] = '';
    if (s > best) { best = s; lista = [i]; } else if (s === best) lista.push(i);
  }
  return lista;
}
function ameaca(b, quem) { // casa que completa uma linha de `quem`
  for (const l of LINHAS) {
    const vals = l.map((i) => b[i]);
    if (vals.filter((v) => v === quem).length === 2 && vals.includes('')) return l[vals.indexOf('')];
  }
  return -1;
}

export function start(ui, n) {
  const idade = Number(globalThis.MJ_IDADE) || 6;
  const C = globalThis.MJ_CRIANCA || {};
  const nome = C.crianca || 'Você';
  const fam = (C.familia && C.familia.length ? C.familia : [{ quem: 'Vovó', nome: '' }]);
  const par = fam[(n - 1) % fam.length];
  const pnome = `${par.quem || ''} ${par.nome || ''}`.trim() || 'Vovó';
  const pcurto = par.nome || par.quem || 'Vovó';
  // chance de o parente errar: depende da idade e cai devagar com a fase
  const base = idade <= 6 ? 0.55 : idade <= 8 ? 0.32 : idade <= 10 ? 0.1 : 0.05;
  const piso = idade <= 6 ? 0.3 : idade <= 8 ? 0.15 : 0.03;
  const erro = Math.max(piso, base - (n - 1) * 0.04);
  const dicasMax = idade <= 6 ? 3 : idade <= 8 ? 2 : 1;
  const avisaPerigo = idade <= 8; // os menores ganham aviso visual das ameaças

  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const root = document.createElement('div'); root.className = 'vel-root';
  root.innerHTML = `
    <div class="vel-top"><div class="vel-pl" data-p="X"><i>❌</i><span></span><b>0</b></div><div class="vel-vs">x</div><div class="vel-pl" data-p="O"><i>⭕</i><span></span><b>0</b></div></div>
    <div class="vel-mid"><div class="vel-par"><div class="vel-av">${avatar(par.quem)}</div><div class="vel-bal"></div></div><div class="vel-bd"></div></div>
    <div class="vel-conf"></div>`;
  ui.stage.appendChild(root);
  const [plX, plO] = root.querySelectorAll('.vel-pl');
  plX.querySelector('span').textContent = nome; plO.querySelector('span').textContent = pcurto;
  const bd = root.querySelector('.vel-bd'), bal = root.querySelector('.vel-bal'), av = root.querySelector('.vel-av'), conf = root.querySelector('.vel-conf');
  const cells = [...Array(9)].map((_, i) => {
    const b = document.createElement('button'); b.className = 'vel-c'; b.type = 'button'; b.setAttribute('aria-label', `Casa ${i + 1}`);
    b.addEventListener('click', () => jogaCrianca(i)); bd.appendChild(b); return b;
  });
  const btDica = document.createElement('button'); btDica.className = 'btn sm'; btDica.type = 'button';
  ui.tools.appendChild(btDica);
  btDica.addEventListener('click', dica);

  let board = Array(9).fill(''), vez = 'X', partida = 1, placar = { X: 0, O: 0, E: 0 }, fim = false, trava = false, dicas = dicasMax, timers = [], acabou = false;
  const T = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  const FALAS = {
    inicio: [`Duvido você ganhar de mim, ${nome}!`, `Vamos lá, ${nome}! Eu sou o ${'⭕'}.`, `Preparado? Hoje eu tô inspirado!`],
    vez: ['Hmm... deixa eu pensar...', 'Minha vez! 🤔', 'Já sei onde vou jogar!'],
    suaVez: [`Pronto! Sua vez, ${nome}!`, 'Joguei! E agora? 😄', 'Quero ver você sair dessa!', 'Sua vez! Tô de olho... 👀'],
    bloqueou: [`Ei! Você me bloqueou, ${nome}! 😮`, 'Ah não, você viu meu plano!', 'Que esperto! Fechou meu caminho!'],
    ameaco: ['Hehe, olha minha linha... 👀', 'Cuidado, hein! 😏', 'Tô quase fazendo três!'],
    ganhei: ['Ganhei essa! Mas foi por pouco! 😄', 'Uhuu! Ponto pra mim!', 'Essa foi minha! Tenta de novo!'],
    perdi: [`Nãããão! Você ganhou, ${nome}! 🏆`, 'Você é bom demais nisso!', 'Eu me rendo! Que jogada!'],
    empate: ['Deu velha! Empatamos! 🤝', 'Empate! Ninguém passa de ninguém!', 'Velha! Você jogou muito bem!'],
  };
  function diz(t, voz = idade <= 6) {
    bal.textContent = `${pcurto}: ${t}`; bal.classList.remove('novo'); void bal.offsetWidth; bal.classList.add('novo');
    if (voz) falar(t);
  }
  function hud() {
    plX.querySelector('b').textContent = placar.X; plO.querySelector('b').textContent = placar.O;
    plX.classList.toggle('on', vez === 'X' && !fim); plO.classList.toggle('on', vez === 'O' && !fim);
    ui.info(`Partida <b>${partida}</b>/3 · ${nome} <b>${placar.X}</b> × <b>${placar.O}</b> ${pcurto}${placar.E ? ` · velhas <b>${placar.E}</b>` : ''}`);
    btDica.textContent = `💡 Dica (${dicas})`; btDica.disabled = !dicas || vez !== 'X' || fim;
  }
  function pinta() {
    cells.forEach((c, i) => {
      c.textContent = board[i] === 'X' ? '✕' : board[i] === 'O' ? '○' : '';
      c.className = 'vel-c' + (board[i] ? ' ' + board[i].toLowerCase() : '');
      c.disabled = !!board[i] || fim || vez !== 'X';
    });
    if (avisaPerigo && vez === 'X' && !fim) { const p = ameaca(board, 'O'); if (p >= 0) cells[p].classList.add('perigo'); }
  }
  function marca(i, p) { board[i] = p; pinta(); cells[i].classList.add('pop'); msfx.tap(); }

  function jogaCrianca(i) {
    if (fim || trava || vez !== 'X') return;
    if (board[i]) { bd.classList.remove('vel-shake'); void bd.offsetWidth; bd.classList.add('vel-shake'); msfx.no(); return; }
    const bloqueio = ameaca(board, 'O') === i;
    marca(i, 'X');
    if (checa()) return;
    vez = 'O'; hud(); pinta();
    if (bloqueio) diz(pick(FALAS.bloqueou), false); else diz(pick(FALAS.vez), false);
    trava = true;
    T(jogaParente, 650 + Math.random() * 400);
  }
  function escolhaParente() {
    const vazias = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    if (Math.random() < erro) {
      // erro "humano": às vezes perde a chance de ganhar ou de bloquear
      return pick(vazias);
    }
    if (vazias.length === 9) return pick([0, 2, 4, 6, 8]);
    return pick(melhores(board, 'O'));
  }
  function jogaParente() {
    trava = false;
    if (fim) return;
    const i = escolhaParente();
    marca(i, 'O'); av.classList.remove('pula'); void av.offsetWidth; av.classList.add('pula');
    if (checa()) return;
    vez = 'X'; hud(); pinta();
    if (ameaca(board, 'O') >= 0) {
      diz(pick(FALAS.ameaco));
      if (idade <= 8) ui.hint('Atenção! Ele tem 2 em linha: bloqueie a casa vermelha!');
    } else if (ameaca(board, 'X') >= 0) {
      diz(pick(FALAS.suaVez), false);
      ui.hint('Você tem 2 em linha! Complete a terceira casa para ganhar!');
    } else if (diz(pick(FALAS.suaVez), false), true) ui.hint('Sua vez! Tente fazer 3 em linha e fique de olho nas linhas do adversário.');
  }
  function checa() {
    const v = vencedor(board);
    if (!v) return false;
    fim = true; hud();
    v.linha.forEach((i) => cells[i].classList.add('win'));
    cells.forEach((c) => (c.disabled = true));
    if (v.quem === 'X') { placar.X++; diz(pick(FALAS.perdi), true); festa(); msfx.win(); T(() => acaba(true, 'ganhou'), 1500); }
    else if (v.quem === 'empate') { placar.E++; diz(pick(FALAS.empate), true); festa(true); msfx.full(); T(() => acaba(true, 'empate'), 1500); }
    else {
      placar.O++; diz(pick(FALAS.ganhei), true); msfx.lose();
      if (placar.O >= 2) T(() => acaba(false), 1700);
      else T(novaPartida, 1900);
    }
    hud();
    return true;
  }
  function novaPartida() {
    partida++; board = Array(9).fill(''); fim = false;
    vez = partida % 2 === 0 ? 'O' : 'X'; // alterna quem começa
    pinta(); hud();
    if (vez === 'O') { diz(`Agora eu começo! Partida ${partida}!`); trava = true; T(jogaParente, 900); }
    else { diz(`Partida ${partida}! Sua vez de começar, ${nome}!`); ui.hint('Dica: começar pelo meio ou por um canto ajuda muito!'); }
  }
  function acaba(ok, como) {
    if (acabou) return; acabou = true;
    if (ok) {
      const stars = como === 'ganhou' ? (placar.O === 0 ? 3 : 2) : (placar.O === 0 ? 2 : 1);
      ui.win({ stars });
    } else ui.lose(`${pnome} ganhou 2 partidas. Bloqueie as linhas dele!`);
  }
  function dica() {
    if (!dicas || vez !== 'X' || fim) return;
    dicas--;
    let i = ameaca(board, 'X');
    if (i < 0) i = ameaca(board, 'O');
    if (i < 0) i = pick(melhores(board, 'X'));
    cells[i].classList.add('dica'); msfx.special();
    const txt = ameaca(board, 'X') === i ? 'Aqui você completa 3 em linha!' : ameaca(board, 'O') === i ? `Aqui você bloqueia ${pcurto}!` : 'Essa casa prepara duas linhas ao mesmo tempo!';
    ui.hint('💡 ' + txt); hud();
  }
  function festa(menos) {
    const em = menos ? ['🤝', '⭐', '✨'] : ['🎉', '⭐', '🏆', '✨', '🎈'];
    for (let k = 0; k < (menos ? 12 : 26); k++) {
      const e = document.createElement('i'); e.textContent = pick(em);
      e.style.left = Math.random() * 100 + '%'; e.style.animationDelay = Math.random() * 0.5 + 's'; conf.appendChild(e);
      T(() => e.remove(), 2300);
    }
  }

  ui.hint(idade <= 6 ? `Toque numa casa para pôr seu ✕. Faça 3 em linha para ganhar de ${pcurto}!` : `Melhor de 3 contra ${pnome}: ganhe ou empate uma partida. Pense na jogada dele!`);
  diz(pick(FALAS.inicio), false);
  pinta(); hud();

  if (new URLSearchParams(location.search).get('teste') === '1') {
    globalThis.__velha = { get board() { return board.slice(); }, get vez() { return vez; }, get fim() { return fim; }, melhores: (b) => melhores(b.slice(), 'X') };
  }

  return {
    destroy() {
      timers.forEach(clearTimeout); fim = true; acabou = true;
      try { speechSynthesis.cancel(); } catch {}
      root.remove(); st.remove(); btDica.remove();
      delete globalThis.__velha;
    },
  };
}
