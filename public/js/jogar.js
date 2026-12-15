// Meu Jogo Favorito — tela da criança: abre pelo link /j/codigo (ou /testar/jogo para a demonstração)
import './catalogo.js';
const M = (id) => `/mundo/js/minigames/${id}/game.js`;
const JOGO = {
  garrafinhas: { nome: 'Garrafinhas', mod: M('garrafinhas'), idadePropria: true },
  memoria: { nome: 'Memória', mod: M('memoria') },
  prateleiras: { nome: 'Prateleiras de Doces', mod: M('prateleiras') },
  combina3: { nome: 'Combina 3', mod: M('combina3') },
  pintamundo: { nome: 'Pinta Mundo', mod: M('pintamundo') },
  kpop: { nome: 'Palco Estrela', mod: M('kpop') },
  oeste: { nome: 'Velho Oeste', mod: M('oeste') },
  cacapalavras: { nome: 'Caça-palavras', mod: M('cacapalavras') },
  engarrafamento: { nome: 'Engarrafamento', mod: M('engarrafamento') },
  baloes: { nome: 'Estoura Balões', mod: M('baloes'), idadePropria: true },
  contar: { nome: 'Contar 1, 2, 3', mod: M('contar'), idadePropria: true },
  formas: { nome: 'Cores e Formas', mod: M('formas'), idadePropria: true },
  vestir: { nome: 'Vestir', mod: M('vestir'), idadePropria: true },
  letras: { nome: 'Primeiras Letras', mod: M('letras'), idadePropria: true },
  ingles: { nome: 'Inglês Divertido', mod: M('ingles'), idadePropria: true },
  quebracabeca: { nome: 'Quebra-cabeça', mod: M('quebracabeca'), idadePropria: true },
  labirinto: { nome: 'Labirinto', mod: M('labirinto'), idadePropria: true },
  velha: { nome: 'Jogo da Velha', mod: M('velha'), idadePropria: true },
  cobrinha: { nome: 'Cobrinha', mod: M('cobrinha'), idadePropria: true },
  frutas2048: { nome: '2048 de Frutas', mod: M('frutas2048'), idadePropria: true },
  corrida: { nome: 'Corrida Infinita', mod: M('corrida'), idadePropria: true },
};
// fase interna pela idade (jogos sem dificuldade própria): os maiores começam mais à frente
const pula = (idade) => (idade >= 11 ? 10 : idade >= 9 ? 5 : 0);
const app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const [, rota, chave] = location.pathname.split('/');
const demo = rota === 'testar';
let C = null; // configuração da criança

const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const ler = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

function quem(f) { return `${f.quem ? f.quem + ' ' : ''}${f.nome}`.trim(); }
function alguem(i) { const f = C.familia; return f.length ? f[i % f.length] : { quem: '', nome: 'Sua família' }; }
const RECADOS = [
  (p, c) => `${quem(p)} quer ver você passar dessa fase, ${c}!`,
  (p, c) => `${quem(p)} disse: vai lá, ${c}, você consegue!`,
  (p, c) => `${c}, ${quem(p)} está torcendo por você!`,
  (p, c) => `Desafio de ${quem(p)}: termine com 3 estrelas!`,
];
const PARABENS = [
  (p, c) => `${quem(p)} ficou muito orgulhoso de você, ${c}!`,
  (p, c) => `Uhuul! ${quem(p)} bateu palmas pra você!`,
  (p, c) => `Mandou bem, ${c}! ${quem(p)} adorou!`,
];

async function inicia() {
  if (demo) {
    const idade = Number(new URLSearchParams(location.search).get('idade')) || 6;
    C = { codigo: 'demo', crianca: 'Bia', idade, sexo: new URLSearchParams(location.search).get('sexo') || 'menina', familia: [{ quem: 'Mamãe', nome: 'Ana' }, { quem: 'Papai', nome: 'João' }], jogos: [chave].filter((j) => JOGO[j]), progresso: {} };
    if (!C.jogos.length) C.jogos = ['garrafinhas'];
    // trava do teste: no máximo 3 jogos diferentes por aparelho; depois, só criando o grátis
    const vistos = ler('mj:testes', []), livre = new URLSearchParams(location.search).get('de');
    if (!livre && !vistos.includes(C.jogos[0]) && vistos.length >= 3) return parede();
    if (!vistos.includes(C.jogos[0])) guardar('mj:testes', [...vistos, C.jogos[0]]);
  } else {
    const r = await fetch(`/api/jogo?c=${encodeURIComponent(chave || '')}`);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return fim(d);
    C = d;
  }
  document.title = `Jogos ${demo ? 'de teste' : 'da ' + C.crianca} — Meu Jogo Favorito`;
  if (!demo) try { // "Adicionar à tela inicial" abre direto o jogo desta criança
    const o = location.origin, m = { name: `Jogos da ${C.crianca}`, short_name: C.crianca, start_url: o + location.pathname, display: 'standalone', background_color: '#eef8ff', theme_color: '#2ea8ff',
      icons: [{ src: o + '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: o + '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }] };
    document.querySelector('link[rel=manifest]').href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(m));
  } catch {}
  hub();
}

function parede() {
  app.innerHTML = `<main class="wrap fim"><a class="logo" href="/"><i>🎮</i>Meu Jogo Favorito</a>
    <h1 style="font-size:36px">Gostou dos testes? 🎉</h1>
    <p style="font-size:19px;max-width:520px">Você já testou 3 jogos. Agora crie o <b>jogo grátis com o nome do seu filho</b>: leva 2 minutos e ele joga sem limite de fases.</p>
    <a class="btn cor" href="/criar">Criar o jogo grátis</a><a class="btn sm" href="/meus">Já tenho conta</a></main>`;
}
function fim(d) {
  const venc = d.status === 'vencido';
  app.innerHTML = `<main class="wrap fim"><a class="logo" href="/"><i>🎮</i>Meu Jogo Favorito</a>
    <h1 style="font-size:34px">${venc ? `O jogo ${d.crianca ? 'de ' + esc(d.crianca) + ' ' : ''}venceu` : 'Ops!'}</h1>
    <p>${esc(d.erro || 'Não consegui abrir este jogo.')}</p>
    ${venc ? '<button class="btn cor" id="ren">Renovar por mais 6 meses</button>' : '<a class="btn" href="/">Ir para o site</a>'}</main>`;
  const r = document.getElementById('ren');
  if (r) r.onclick = async () => (await import('/js/pix.js')).pagarPix({ codigo: chave, renovar: true, titulo: 'Renovar o jogo', onPago: () => location.reload() });
}

function hub() {
  const p = alguem(Math.floor(Math.random() * 10));
  app.innerHTML = `<main class="wrap hub">
    <div class="hub-top"><a class="logo" href="/"><i>🎮</i>Meu Jogo Favorito</a>${!demo ? `<a class="btn sm" href="/meus?c=${encodeURIComponent(C.codigo)}">✏️ Editar</a>` : ''}${demo ? `<span class="teste">Versão de teste · <label>idade <select id="id">${[...Array(13)].map((_, i) => `<option ${i + 2 === C.idade ? 'selected' : ''}>${i + 2}</option>`).join('')}</select></label></span>` : ''}</div>
    <h1 style="margin-top:16px">Oi, <span>${esc(C.crianca)}</span>! 👋</h1>
    <div class="recado">${esc(RECADOS[0](p, C.crianca))}</div>
    ${!demo && /^p\d/.test(C.pacote || '') ? `<div class="troca"><span>${C.trocaEm && new Date(C.trocaEm) > new Date() ? `🔄 Próxima troca de jogos liberada em ${new Date(C.trocaEm).toLocaleDateString('pt-BR')}` : '🔄 Você pode trocar seus jogos 1 vez por mês.'}</span>${C.trocaEm && new Date(C.trocaEm) > new Date() ? '' : '<button class="btn sm" id="trocar">Trocar jogos</button>'}</div>` : ''}
    <div class="cards">${C.jogos.filter((j) => JOGO[j]).map((j) => `<button class="card" data-j="${j}"><div class="cap" style="background:${CAPA[j]?.c}">${CAPA[j]?.e}<img src="/capas/${j}.webp" alt="" loading="lazy" onerror="this.remove()"></div><b>${JOGO[j].nome} ${demo ? '' : 'da ' + esc(C.crianca)}</b><small>Fase ${fase(j)}</small></button>`).join('')}</div>
    ${!demo && trancados().length ? `<div class="mais" id="ofertas"><div><h2>Mais ${trancados().length} jogos esperando por ${esc(C.crianca)} 🔒</h2><p>Escolha um pacote. Libera na hora, no mesmo link, por 6 meses.</p></div>
      <div class="ofs" id="ofs"><small>Carregando preços…</small></div>
      <a class="btn sm ver" href="#outros">👀 Ver os outros jogos</a></div>
    <div class="esc" id="esc" hidden><span id="esc-t"></span><button class="btn sm" id="esc-x">Cancelar</button><button class="btn cor" id="esc-p" disabled>Pagar</button></div>
    <h2 id="outros" style="margin-top:22px">Outros jogos</h2>
    <div class="cards">${trancados().map((j) => `<button class="card tranca" data-t="${j}"><div class="cap" style="background:${CAPA[j]?.c}">${CAPA[j]?.e}<img src="/capas/${j}.webp" alt="" loading="lazy" onerror="this.remove()"></div><b>${JOGO[j].nome}</b><small>🔒 Toque para liberar</small><a class="tst" href="/testar/${j}?de=${encodeURIComponent(C.codigo)}&idade=${C.idade}&sexo=${C.sexo || 'menina'}">▶ Testar</a></button>`).join('')}</div>` : ''}
    ${demo ? '<p style="margin-top:24px"><a class="btn cor" href="/criar?jogo=' + esc(C.jogos[0]) + '">Criar com o nome do meu filho</a></p>' : ''}
  </main>`;
  app.querySelectorAll('.card[data-j]').forEach((b) => (b.onclick = () => (troca ? marcaTroca(b, 'sai') : jogar(b.dataset.j))));
  app.querySelectorAll('.tst').forEach((a) => a.addEventListener('click', (e) => e.stopPropagation()));
  document.getElementById('trocar')?.addEventListener('click', iniciaTroca);
  if (!demo && trancados().length) ofertas();
  const s = document.getElementById('id'); if (s) s.onchange = () => { location.search = `?idade=${s.value}`; };
}

// pacotes dentro do jogo: 5 ou 10 (a família escolhe quais) ou todos
async function ofertas() {
  const brl = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const pix = (o) => import('/js/pix.js').then((m) => m.pagarPix({ codigo: C.codigo, onPago: () => location.reload(), ...o }));
  let pk = [];
  try { const cat = await (await fetch('/api/catalogo')).json(); pk = cat.preco.pacotes; CAT_J = cat.jogos; } catch { pk = [{ id: 'todos', nome: 'Todos os jogos', preco: 9.9, dest: true }]; }
  const tem = C.jogos.length, total = tem + trancados().length;
  const uteis = pk.filter((x) => !x.jogos || (x.jogos > tem && x.jogos < total));
  const box = document.getElementById('ofs');
  box.innerHTML = uteis.map((x) => `<button class="of ${x.dest ? 'dest' : ''}" data-p="${x.id}">${x.dest ? '<i>Mais escolhido</i>' : ''}<span>${x.jogos ? x.jogos + ' jogos' : 'Todos os ' + total + ' jogos'}</span><b>${brl(x.preco)}</b></button>`).join('');
  let sel = null, marc = new Set();
  const esc = document.getElementById('esc'), t = document.getElementById('esc-t'), pg = document.getElementById('esc-p');
  const conta = () => { const falta = sel.jogos - tem; t.textContent = `Escolha mais ${falta} jogo${falta > 1 ? "s" : ""}: ${marc.size} de ${falta}`; pg.disabled = marc.size !== falta; pg.textContent = `Pagar ${brl(sel.preco)}`; };
  const sai = () => { sel = null; marc.clear(); esc.hidden = true; app.querySelectorAll('.tranca').forEach((b) => b.classList.remove('marc', 'pode')); };
  box.querySelectorAll('.of').forEach((b) => (b.onclick = () => {
    const x = uteis.find((y) => y.id === b.dataset.p);
    if (!x.jogos) return pix({ pacote: x.id, titulo: `Todos os jogos de ${C.crianca}` });
    sel = x; marc.clear(); esc.hidden = false;
    const sug = SUGERE(CAT_J, C.idade, x.jogos - tem, C.jogos); sug.forEach((j) => marc.add(j));
    app.querySelectorAll('.tranca').forEach((c) => { c.classList.add('pode'); c.classList.toggle('marc', marc.has(c.dataset.t)); }); conta();
    t.textContent = `Sugestão para ${C.idade} anos já marcada. Toque para trocar. ` + t.textContent;
    document.getElementById('outros').scrollIntoView({ behavior: 'smooth' });
  }));
  app.querySelectorAll('.tranca').forEach((b) => (b.onclick = () => {
    if (troca) return marcaTroca(b, 'entra');
    if (!sel) { document.getElementById('ofertas').scrollIntoView({ behavior: 'smooth', block: 'center' }); box.classList.remove('pisca'); void box.offsetWidth; box.classList.add('pisca'); return; }
    const j = b.dataset.t, falta = sel.jogos - tem;
    if (marc.has(j)) marc.delete(j); else if (marc.size < falta) marc.add(j);
    b.classList.toggle('marc', marc.has(j)); conta();
  }));
  document.getElementById('esc-x').onclick = sai;
  pg.onclick = () => pix({ pacote: sel.id, escolha: [...marc], titulo: `${sel.nome} de ${C.crianca}` });
}

// troca de jogos (pacote 5 ou 10): 1 vez por mês
let troca = null, CAT_J = [];
function iniciaTroca() {
  troca = { sai: new Set(), entra: new Set() };
  const esc = document.getElementById('esc'); esc.hidden = false;
  document.getElementById('esc-x').onclick = () => { troca = null; hub(); };
  document.getElementById('esc-p').onclick = confirmaTroca;
  app.querySelectorAll('.card[data-j], .tranca').forEach((c) => c.classList.add('pode'));
  contaTroca(); document.getElementById('esc').scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function marcaTroca(b, lado) {
  const j = b.dataset.j || b.dataset.t, s = troca[lado];
  if (s.has(j)) s.delete(j); else s.add(j);
  b.classList.toggle(lado === 'sai' ? 'sai' : 'marc', s.has(j)); contaTroca();
}
function contaTroca() {
  const a = troca.sai.size, b = troca.entra.size, pg = document.getElementById('esc-p');
  document.getElementById('esc-t').textContent = `Toque nos seus jogos que vão sair (${a}) e nos novos que vão entrar (${b}).`;
  pg.disabled = !a || a !== b; pg.textContent = 'Confirmar troca';
}
async function confirmaTroca() {
  const pg = document.getElementById('esc-p'); pg.disabled = true; pg.textContent = 'Trocando…';
  try {
    const r = await fetch(`/api/jogo?c=${encodeURIComponent(C.codigo)}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ a: 'trocar', tira: [...troca.sai], poe: [...troca.entra] }) });
    const d = await r.json(); if (!r.ok) throw new Error(d.erro || 'Não consegui trocar agora.');
    C.jogos = d.jogos; C.trocaEm = new Date(Date.now() + 30 * 864e5).toISOString(); troca = null; hub();
  } catch (e) { document.getElementById('esc-t').textContent = e.message; pg.disabled = false; pg.textContent = 'Confirmar troca'; }
}

function trancados() { return Object.keys(JOGO).filter((j) => !C.jogos.includes(j)); }
function fase(j) { return Math.max(Number(C.progresso?.[j]) || 1, ler(`mj:${C.codigo}:${j}`, 1)); }
function salvaFase(j, n) {
  guardar(`mj:${C.codigo}:${j}`, n);
  if (!demo) fetch(`/api/jogo?c=${encodeURIComponent(C.codigo)}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jogo: j, fase: n }) }).catch(() => {});
}

let atual = null;
function sairCheia() { const d = document; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen)?.call(d)?.catch?.(() => {}); }
async function jogar(j, n = fase(j)) {
  globalThis.MJ_IDADE = C.idade;
  globalThis.MJ_CRIANCA = { crianca: C.crianca, sexo: C.sexo || '', familia: C.familia || [] };
  if (demo && n > 3) n = 3; // demonstração: só as 3 primeiras fases
  const mod = await import(JOGO[j].mod);
  app.innerHTML = `<div class="play">
    <div class="play-top"><button class="btn sm" id="volta">← Jogos</button><h2>${JOGO[j].nome} · Fase ${n}</h2><div class="play-info" id="info"></div>${document.fullscreenEnabled || document.webkitFullscreenEnabled ? '<button class="btn sm" id="cheia" aria-label="Tela cheia">⛶ Tela cheia</button>' : ''}</div>
    <div class="play-hint" id="hint"></div><div class="play-side" id="side"></div>
    <div class="play-stage" id="stage"><div class="fala" id="fala">${esc(RECADOS[n % RECADOS.length](alguem(n), C.crianca))}</div></div>
    <div class="play-tools" id="tools"></div></div>`;
  const stage = document.getElementById('stage');
  setTimeout(() => { const f = document.getElementById('fala'); if (f) f.style.opacity = '0'; }, 3500);
  document.getElementById('volta').onclick = () => { sairCheia(); atual?.destroy?.(); atual = null; hub(); };
  const ch = document.getElementById('cheia');
  if (ch) ch.onclick = () => { const d = document, el = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) sairCheia(); else (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el)?.catch?.(() => {}); };
  const ui = {
    stage, tools: document.getElementById('tools'), side: document.getElementById('side'),
    lose: (msg) => {
      const v = document.createElement('div'); v.className = 'venceu';
      v.innerHTML = `<div><h3>Quase!</h3><p><b>${esc(typeof msg === 'string' ? msg : 'Não foi dessa vez.')}</b></p><p>${esc(quem(alguem(n + 2)))} disse: tenta de novo, ${esc(C.crianca)}!</p>
        <button class="btn sol" id="de">Tentar de novo</button><button class="btn sm" id="sair">Voltar aos jogos</button></div>`;
      stage.appendChild(v);
      v.querySelector('#de').onclick = () => { atual?.destroy?.(); jogar(j, n); };
      v.querySelector('#sair').onclick = () => { atual?.destroy?.(); atual = null; hub(); };
    },
    info: (h) => { document.getElementById('info').innerHTML = h; },
    hint: (t) => { document.getElementById('hint').textContent = t; },
    win: ({ stars = 1 } = {}) => {
      salvaFase(j, n + 1);
      const fimDemo = demo && n >= 3;
      const v = document.createElement('div'); v.className = 'venceu';
      v.innerHTML = `<div><div class="est">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><h3>Fase ${n} completa!</h3>
        <p><b>${esc(PARABENS[n % PARABENS.length](alguem(n + 1), C.crianca))}</b></p>
        ${fimDemo ? `<p>Gostou? No jogo completo são 200 fases com o nome do seu filho.</p><a class="btn cor" href="/criar?jogo=${j}">Criar o jogo do meu filho</a>` : '<button class="btn sol" id="prox">Próxima fase →</button>'}
        <button class="btn sm" id="sair">Voltar aos jogos</button></div>`;
      stage.appendChild(v);
      v.querySelector('#prox')?.addEventListener('click', () => { atual?.destroy?.(); jogar(j, n + 1); });
      v.querySelector('#sair').onclick = () => { atual?.destroy?.(); atual = null; hub(); };
    },
  };
  atual = mod.start(ui, JOGO[j].idadePropria ? n : n + pula(C.idade));
}

inicia().catch((e) => { console.error(e); fim({ erro: 'Não consegui abrir agora. Tente de novo.' }); });
