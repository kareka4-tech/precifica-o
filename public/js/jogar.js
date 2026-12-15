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
    const vistos = ler('mj:testes', []);
    if (!vistos.includes(C.jogos[0]) && vistos.length >= 3) return parede();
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
    <div class="cards">${C.jogos.filter((j) => JOGO[j]).map((j) => `<button class="card" data-j="${j}"><div class="cap" style="background:${CAPA[j]?.c}">${CAPA[j]?.e}</div><b>${JOGO[j].nome} ${demo ? '' : 'da ' + esc(C.crianca)}</b><small>Fase ${fase(j)}</small></button>`).join('')}</div>
    ${!demo && trancados().length ? `<div class="mais"><div><h2>Mais ${trancados().length} jogos esperando por ${esc(C.crianca)} 🔒</h2><p>Libere todos os jogos, no mesmo link, por 6 meses.</p></div><button class="btn cor" id="libera">Liberar todos por R$ 9,90</button></div>
    <div class="cards">${trancados().map((j) => `<div class="card tranca"><div class="cap" style="background:${CAPA[j]?.c}">${CAPA[j]?.e}</div><b>${JOGO[j].nome}</b><small>🔒 Liberar</small></div>`).join('')}</div>` : ''}
    ${demo ? '<p style="margin-top:24px"><a class="btn cor" href="/criar?jogo=' + esc(C.jogos[0]) + '">Criar com o nome do meu filho</a></p>' : ''}
  </main>`;
  app.querySelectorAll('.card[data-j]').forEach((b) => (b.onclick = () => jogar(b.dataset.j)));
  const lb = () => import('/js/pix.js').then((m) => m.pagarPix({ codigo: C.codigo, pacote: 'todos', titulo: `Todos os jogos de ${C.crianca}`, onPago: () => location.reload() }));
  document.getElementById('libera')?.addEventListener('click', lb);
  app.querySelectorAll('.tranca').forEach((b) => (b.onclick = lb));
  const s = document.getElementById('id'); if (s) s.onchange = () => { location.search = `?idade=${s.value}`; };
}

function trancados() { return Object.keys(JOGO).filter((j) => !C.jogos.includes(j)); }
function fase(j) { return Math.max(Number(C.progresso?.[j]) || 1, ler(`mj:${C.codigo}:${j}`, 1)); }
function salvaFase(j, n) {
  guardar(`mj:${C.codigo}:${j}`, n);
  if (!demo) fetch(`/api/jogo?c=${encodeURIComponent(C.codigo)}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jogo: j, fase: n }) }).catch(() => {});
}

let atual = null;
async function jogar(j, n = fase(j)) {
  globalThis.MJ_IDADE = C.idade;
  globalThis.MJ_CRIANCA = { crianca: C.crianca, sexo: C.sexo || '', familia: C.familia || [] };
  if (demo && n > 3) n = 3; // demonstração: só as 3 primeiras fases
  const mod = await import(JOGO[j].mod);
  app.innerHTML = `<div class="play">
    <div class="play-top"><button class="btn sm" id="volta">← Jogos</button><h2>${JOGO[j].nome} · Fase ${n}</h2><div class="play-info" id="info"></div></div>
    <div class="play-hint" id="hint"></div><div class="play-side" id="side"></div>
    <div class="play-stage" id="stage"><div class="fala" id="fala">${esc(RECADOS[n % RECADOS.length](alguem(n), C.crianca))}</div></div>
    <div class="play-tools" id="tools"></div></div>`;
  const stage = document.getElementById('stage');
  setTimeout(() => { const f = document.getElementById('fala'); if (f) f.style.opacity = '0'; }, 3500);
  document.getElementById('volta').onclick = () => { atual?.destroy?.(); atual = null; hub(); };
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
