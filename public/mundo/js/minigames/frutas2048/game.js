// 2048 de Frutas — deslize para juntar frutas iguais; cada junção DOBRA o número.
// Ensina dobro e potências de 2 (2, 4, 8, 16…), planejamento e estratégia de canto.
import { msfx } from '../common.js';

export const FR = ['🍒', '🍓', '🍇', '🍊', '🍎', '🍉', '🍍', '⭐', '🥥', '🌈', '👑'];
const COR = ['#ffe0e6', '#ffd3dc', '#e6dcff', '#ffe2c2', '#ffd6d0', '#d9f7d0', '#fff1b3', '#fff09a', '#f1e4d4', '#dff1ff', '#ffe98a'];
const fruta = (v) => FR[Math.max(0, Math.log2(v) - 1)] || '👑';
const CSS = `
.f48-root{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:10px;
 background:linear-gradient(165deg,#fff4d6,#ffe1ec 50%,#dff5ff);user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}
.f48-meta{display:flex;align-items:center;gap:10px;background:#fff;border:2px solid var(--line);border-radius:18px;padding:6px 14px;font-weight:800;color:var(--ink);box-shadow:0 4px 0 #1d235014;max-width:96%;text-align:center}
.f48-meta i{font-style:normal;font-size:34px}
.f48-bd{width:300px;height:300px;position:relative;background:#c9a27a;border-radius:22px;box-shadow:0 8px 0 #8d6b4a;flex:none;touch-action:none}
.f48-cell{position:absolute;border-radius:14px;background:#e9cfae}
.f48-t{position:absolute;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .11s ease-out;will-change:transform;box-shadow:0 4px 0 #0000001f}
.f48-t i{font-style:normal;line-height:1}
.f48-t b{font:400 1em var(--display);text-shadow:0 1px 0 #fff;color:var(--ink);line-height:1;margin-top:2px}
.f48-t.novo{animation:f48-novo .18s ease-out}
.f48-t.junta i{animation:f48-junta .22s ease-out}
@keyframes f48-novo{from{opacity:0;scale:.3}}
@keyframes f48-junta{50%{scale:1.3}}
.f48-pop{position:absolute;font:400 20px var(--display);color:#ff3d7f;pointer-events:none;white-space:nowrap;animation:f48-sobe .9s ease-out forwards;text-shadow:0 2px 0 #fff;z-index:2}
@keyframes f48-sobe{to{transform:translateY(-46px);opacity:0}}
.f48-leg{display:flex;flex-wrap:wrap;gap:4px 10px;justify-content:center;font-weight:800;color:var(--mut);font-size:14px;max-width:min(96vw,520px)}
.f48-leg span.ok{color:#16a37f}
.f48-shake{animation:f48-sh .3s}
@keyframes f48-sh{25%{translate:-6px 0}75%{translate:6px 0}}
.f48-root.lado{flex-direction:row;gap:18px}.f48-root.lado .f48-side{display:flex;flex-direction:column;gap:8px;max-width:38%}
.f48-side{display:flex;flex-direction:column;align-items:center;gap:6px}
`;

// move puro (para testar e para o jogo): devolve {grid, moved, merges:[valor]}
export function mover(grid, d) {
  const N = 4, g = grid.map((r) => r.slice()), merges = [];
  let moved = false;
  for (let k = 0; k < N; k++) {
    const pos = [...Array(N)].map((_, i) => (d === 'l' ? [k, i] : d === 'r' ? [k, N - 1 - i] : d === 'u' ? [i, k] : [N - 1 - i, k]));
    const vals = pos.map(([r, c]) => g[r][c]).filter(Boolean), out = [];
    for (let i = 0; i < vals.length; i++) {
      if (vals[i] === vals[i + 1]) { out.push(vals[i] * 2); merges.push(vals[i] * 2); i++; } else out.push(vals[i]);
    }
    pos.forEach(([r, c], i) => { const v = out[i] || 0; if (g[r][c] !== v) moved = true; g[r][c] = v; });
  }
  return { grid: g, moved, merges };
}

export function start(ui, n) {
  const idade = Number(globalThis.MJ_IDADE) || 8;
  const C = globalThis.MJ_CRIANCA || {};
  const nome = C.crianca || 'Você';
  const fam = C.familia && C.familia.length ? C.familia : [{ quem: 'Vovó', nome: '' }];
  const par = fam[(n + 1) % fam.length];
  const pnome = `${par.quem || ''} ${par.nome || ''}`.trim();
  const exp = Math.min(11, 5 + Math.ceil(n / 2) + (idade >= 11 ? 1 : 0) - (idade <= 7 && n <= 2 ? 1 : 0));
  const meta = 2 ** exp; // fase 1: 64 (🍉) · fase 3: 128 · fase 5: 256…
  const chance4 = idade <= 8 ? 0.05 : 0.1;

  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const root = document.createElement('div'); root.className = 'f48-root';
  root.innerHTML = `<div class="f48-side"><div class="f48-meta"><i>${fruta(meta)}</i><span>${pnome} pediu: faça ${fruta(meta)} <b>${meta}</b>!</span></div><div class="f48-leg"></div></div><div class="f48-bd"></div>`;
  ui.stage.appendChild(root);
  const bd = root.querySelector('.f48-bd'), leg = root.querySelector('.f48-leg');
  const btUndo = document.createElement('button'); btUndo.className = 'btn sm'; btUndo.type = 'button'; btUndo.textContent = '↩️ Desfazer (1)';
  ui.tools.appendChild(btUndo);

  let grid = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], tiles = [], nid = 1, jogadas = 0, maior = 2, fim = false, desfaz = 1, salvo = null, timers = [], cell = 0, gap = 0, anim = false;
  const T = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const cells = [];
  for (let i = 0; i < 16; i++) { const c = document.createElement('div'); c.className = 'f48-cell'; bd.appendChild(c); cells.push(c); }

  function medidas() {
    const s = bd.clientWidth; gap = Math.max(6, s * 0.025); cell = (s - gap * 5) / 4;
    cells.forEach((c, i) => { const r = Math.floor(i / 4), k = i % 4; Object.assign(c.style, { left: gap + k * (cell + gap) + 'px', top: gap + r * (cell + gap) + 'px', width: cell + 'px', height: cell + 'px' }); });
    tiles.forEach(posiciona);
  }
  function posiciona(t) {
    Object.assign(t.el.style, { width: cell + 'px', height: cell + 'px', fontSize: cell * 0.25 + 'px', transform: `translate(${gap + t.c * (cell + gap)}px,${gap + t.r * (cell + gap)}px)` });
    t.el.querySelector('i').style.fontSize = cell * 0.5 + 'px';
  }
  function criaTile(r, c, v, cls) {
    const el = document.createElement('div'); el.className = 'f48-t' + (cls ? ' ' + cls : '');
    el.innerHTML = `<i>${fruta(v)}</i><b>${v}</b>`; el.style.background = COR[Math.log2(v) - 1] || '#fff';
    const t = { id: nid++, r, c, v, el }; bd.appendChild(el); posiciona(t); tiles.push(t); return t;
  }
  function vazias() { const out = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!grid[r][c]) out.push([r, c]); return out; }
  function nasce() {
    const v = vazias(); if (!v.length) return;
    const [r, c] = v[Math.floor(Math.random() * v.length)], val = Math.random() < chance4 ? 4 : 2;
    grid[r][c] = val; criaTile(r, c, val, 'novo');
  }
  function legenda() {
    const itens = [];
    for (let e = 1; e <= Math.max(exp, Math.log2(maior)); e++) itens.push(`<span class="${2 ** e <= maior ? 'ok' : ''}">${fruta(2 ** e)} ${2 ** e}</span>`);
    leg.innerHTML = itens.join('');
  }
  function hud() {
    ui.info(`Meta ${fruta(meta)} <b>${meta}</b> · maior ${fruta(maior)} <b>${maior}</b> · jogadas <b>${jogadas}</b>`);
    btUndo.disabled = !desfaz || !salvo || fim; btUndo.textContent = `↩️ Desfazer (${desfaz})`;
  }
  // reconstrói todos os tiles a partir da grade (usado no desfazer e ao girar)
  function redesenha() {
    tiles.forEach((t) => t.el.remove()); tiles = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (grid[r][c]) criaTile(r, c, grid[r][c]);
  }

  function joga(d) {
    if (fim || anim) return;
    const res = mover(grid, d);
    if (!res.moved) { bd.classList.remove('f48-shake'); void bd.offsetWidth; bd.classList.add('f48-shake'); return; }
    salvo = { grid: grid.map((r) => r.slice()), maior, jogadas };
    // anima: calcula para onde cada tile vai, linha por linha
    const N = 4, mortos = [], novos = [];
    for (let k = 0; k < N; k++) {
      const pos = [...Array(N)].map((_, i) => (d === 'l' ? [k, i] : d === 'r' ? [k, N - 1 - i] : d === 'u' ? [i, k] : [N - 1 - i, k]));
      const linha = pos.map(([r, c]) => tiles.find((t) => t.r === r && t.c === c)).filter(Boolean);
      let o = 0;
      for (let i = 0; i < linha.length; i++) {
        const a = linha[i], b = linha[i + 1], [r, c] = pos[o];
        if (b && a.v === b.v) { a.r = b.r = r; a.c = b.c = c; mortos.push(a, b); novos.push([r, c, a.v * 2]); i++; }
        else { a.r = r; a.c = c; }
        o++;
      }
    }
    tiles.forEach(posiciona);
    grid = res.grid; jogadas++; anim = true;
    msfx.swap();
    T(() => {
      anim = false;
      mortos.forEach((t) => t.el.remove()); tiles = tiles.filter((t) => !mortos.includes(t));
      novos.forEach(([r, c, v]) => {
        const t = criaTile(r, c, v, 'junta');
        const p = document.createElement('div'); p.className = 'f48-pop';
        p.textContent = idade <= 9 ? `${v / 2}+${v / 2}=${v}` : `2×${v / 2}=${v}`;
        p.style.left = gap + c * (cell + gap) + cell * 0.1 + 'px'; p.style.top = gap + r * (cell + gap) + 'px';
        bd.appendChild(p); T(() => p.remove(), 950);
        if (v > maior) { maior = v; legenda(); msfx.star(Math.min(5, Math.log2(v) - 2)); ui.hint(`Nova fruta! ${fruta(v)} vale ${v}: é o dobro de ${v / 2}.`); }
        void t;
      });
      if (res.merges.length) msfx.pop(res.merges.length);
      nasce(); hud();
      if (maior >= meta) return vence();
      if (!temJogada()) { fim = true; hud(); T(() => ui.lose(`Acabou o espaço! Junte as frutas num canto, ${nome}.`), 700); }
    }, 120);
    hud();
  }
  function temJogada() { return ['l', 'r', 'u', 'd'].some((d) => mover(grid, d).moved); }
  function vence() {
    fim = true; hud(); msfx.win();
    ui.hint(`Isso, ${nome}! ${pnome} ganhou ${fruta(meta)} ${meta}!`);
    for (let k = 0; k < 20; k++) {
      const p = document.createElement('div'); p.className = 'f48-pop'; p.textContent = ['🎉', '⭐', fruta(meta), '✨'][k % 4];
      p.style.left = Math.random() * 90 + '%'; p.style.top = 30 + Math.random() * 60 + '%'; p.style.fontSize = '30px'; p.style.animationDelay = Math.random() * 0.4 + 's';
      bd.appendChild(p); T(() => p.remove(), 1500);
    }
    const ideal = meta / 2 * 1.1; // jogadas aproximadas de quem joga bem
    const stars = jogadas <= ideal ? 3 : jogadas <= ideal * 1.5 ? 2 : 1;
    T(() => ui.win({ stars }), 1100);
  }
  btUndo.addEventListener('click', () => {
    if (!desfaz || !salvo || fim) return;
    desfaz--; anim = false; grid = salvo.grid; maior = salvo.maior; jogadas = salvo.jogadas; salvo = null;
    timers.forEach(clearTimeout); timers = []; bd.querySelectorAll('.f48-pop').forEach((p) => p.remove());
    redesenha(); legenda(); hud(); msfx.undo();
  });

  // ---------- controles ----------
  const tecla = (e) => {
    const k = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r' }[e.key];
    if (k) { e.preventDefault(); joga(k); }
  };
  window.addEventListener('keydown', tecla);
  let p0 = null;
  root.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; p0 = [e.clientX, e.clientY]; });
  root.addEventListener('pointerup', (e) => {
    if (!p0) return;
    const dx = e.clientX - p0[0], dy = e.clientY - p0[1]; p0 = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
    joga(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'd' : 'u');
  });
  root.addEventListener('pointercancel', () => { p0 = null; });

  const side = root.querySelector('.f48-side');
  function tamanho() {
    const rw = root.clientWidth, rh = root.clientHeight;
    const lado = rw > rh * 1.25; root.classList.toggle('lado', lado);
    const s = Math.floor(lado ? Math.min(rh - 20, rw * 0.58, 520) : Math.min(rw - 20, rh - side.offsetHeight - 30, 520));
    const v = Math.max(200, s) + 'px';
    if (bd.style.width !== v) { bd.style.width = v; bd.style.height = v; }
    medidas();
  }
  const ro = new ResizeObserver(tamanho); ro.observe(root);
  tamanho(); nasce(); nasce(); legenda(); hud();
  ui.hint(idade <= 8 ? `Deslize o dedo: frutas iguais se juntam e o número dobra! ${fruta(2)}2 + ${fruta(2)}2 = ${fruta(4)}4` : `Junte frutas iguais: cada junção dobra o valor. Dica: guarde a maior fruta num canto!`);

  if (new URLSearchParams(location.search).get('teste') === '1') globalThis.__f48 = { get grid() { return grid.map((r) => r.slice()); }, get fim() { return fim; }, meta, joga, mover };

  return {
    destroy() {
      timers.forEach(clearTimeout); fim = true; ro.disconnect();
      window.removeEventListener('keydown', tecla);
      root.remove(); st.remove(); btUndo.remove(); delete globalThis.__f48;
    },
  };
}
