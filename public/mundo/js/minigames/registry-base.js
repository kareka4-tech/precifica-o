import { roundRect } from './common.js';
import { artTinta } from './tinta/art.js';
export const GAMES = [
{
id: 'aventura', kind: 'adventure', name: 'Aventura em Itabirinha', tag: 'Aventura',
desc: 'Explore a cidade, entre nas fases e resolva o mistério do sino.', colors: ['#ff8a5c', '#ff5d8f'], art: artAdventure,
},
{
id: 'corrida', kind: 'platformer', name: 'Super Corrida da Ariella', tag: 'Plataforma', total: 15,
desc: 'Corra, pule e voe por 3 mundos, faça os robôs ficarem fofinhos e ache o sino!', colors: ['#3fa7ff', '#7c5cff'], art: artRun,
},
{
id: 'tinta', kind: 'tinta', name: 'Guerra de Tinta', tag: 'Ação', total: 30,
desc: 'Solte balões de tinta, estoure caixas e pinte os bichinhos e os robôs! História, batalha e 2 jogadores.', colors: ['#ff4f9a', '#2f8fff'], art: artTinta,
},
{
id: 'pintamundo', name: 'Pinta Mundo', tag: 'Ação', total: 60,
desc: 'Saia do seu cantinho, faça um caminho e volte para pintar o mapa! Cuidado com os robôs.', colors: ['#ff4f9a', '#58c75a'], art: artPinta,
load: () => import('./pintamundo/game.js'),
chapters: ['Campinho', 'Praia do Sol', 'Itabirinha'],
chapterColors: [['#58c75a', '#ff4f9a'], ['#ffb933', '#3fa7ff'], ['#7c5cff', '#ff8a5c']],
},
{
id: 'prateleiras', name: 'Prateleiras', tag: 'Puzzle', total: 200, challenge: true,
desc: 'Arrume sorvetes, doces, lanches e brinquedos: 3 iguais na mesma prateleira somem. Corra contra o tempo!', colors: ['#c98447', '#ff8a5c'], art: artShelves,
load: () => import('./prateleiras/game.js'),
chapters: ['Vendinha da Esquina', 'Doceria', 'Sorveteria', 'Mercadinho', 'Lanchonete', 'Quitanda', 'Loja de Brinquedos', 'Empório', 'Confeitaria Real', 'Armazém Gigante'],
chapterColors: [['#c98447', '#ffb35a'], ['#ff70c8', '#ffb35a'], ['#3fc1e0', '#ff9ec4'], ['#2fb67c', '#c98447'], ['#ff6b3d', '#ffc531'], ['#3fae4a', '#ffd23f'], ['#3a8bff', '#a764ff'], ['#a0663f', '#ffc531'], ['#b5179e', '#ff70c8'], ['#7a3a10', '#ff6f61']],
},
{
id: 'garrafinhas', name: 'Garrafinhas', tag: 'Puzzle', total: 200, challenge: true,
desc: 'Despeje os líquidos até cada tubo ficar com uma cor só.', colors: ['#4cc9f0', '#7c5cff'], art: artTubes,
load: () => import('./garrafinhas/game.js'),
chapters: ['Laboratório Doce', 'Jardim das Bolhas', 'Cachoeira de Suco', 'Fábrica de Xarope', 'Noite Estrelada', 'Lagoa de Limonada', 'Ilha Arco-íris', 'Caverna de Cristal', 'Vulcão de Groselha', 'Torre do Mestre'],
chapterColors: [['#7c5cff', '#4cc9f0'], ['#2fb67c', '#8ac926'], ['#3a6ff7', '#2ec4b6'], ['#ff70c8', '#7c5cff'], ['#2b1f6a', '#8e5cf7'], ['#c9b800', '#8ac926'], ['#ff5d8f', '#ffb933'], ['#2ec4b6', '#3a6ff7'], ['#d7263d', '#ff9f1c'], ['#3b2a4a', '#d7263d']],
},
{
id: 'engarrafamento', name: 'Engarrafamento', tag: 'Puzzle', total: 160, challenge: true,
desc: 'Tire os veículos do estacionamento na ordem certa e leve os passageiros da rodoviária.', colors: ['#3a8bff', '#2fb67c'], art: artJam,
load: () => import('./engarrafamento/game.js'),
chapters: ['Rodoviária de Itabirinha', 'Hora do Rush', 'Feriado na Estrada', 'Aeroporto da Serra', 'Porto de Vitória', 'Trem da Serra', 'Festa da Cidade', 'Grande Engarrafamento'],
chapterColors: [['#3a8bff', '#2ec4c6'], ['#ff8a2a', '#ff4d6d'], ['#2fb67c', '#ffc531'], ['#5b4bd6', '#3a8bff'], ['#2ec4c6', '#2b6cb0'], ['#a0663f', '#ffc531'], ['#ff70c8', '#ff8a2a'], ['#3b2a4a', '#ff4d6d']],
},
{
id: 'combina3', name: 'Combina 3', tag: 'Puzzle', total: 80,
desc: 'Junte 3 frutinhas iguais, faça combos e cumpra o objetivo.', colors: ['#ff5d73', '#ffb933'], art: artMatch,
load: () => import('./combina3/game.js'),
chapters: ['Pomar Feliz', 'Feira da Praça', 'Confeitaria', 'Lago Congelado'],
chapterColors: [['#2fb67c', '#ffd23f'], ['#ff9a2e', '#ff4f6d'], ['#ff70c8', '#a764ff'], ['#3fa7ff', '#9be7ff']],
},
{
id: 'memoria', name: 'Memória', tag: 'Puzzle', total: 160, challenge: true,
desc: 'Vire as cartas e ache os pares (e depois os trios!) antes do tempo acabar.', colors: ['#7c5cff', '#ff70c8'], art: artMemory,
load: () => import('./memoria/game.js'),
chapters: ['Jardim', 'Pomar', 'Fazendinha', 'Praia', 'Espaço', 'Fundo do Mar', 'Circo', 'Castelo'],
chapterColors: [['#2fb67c', '#8ac926'], ['#ff9f1c', '#ff4d6d'], ['#a0663f', '#ffc531'], ['#2ec4b6', '#ffd93d'], ['#2b1f6a', '#7c5cff'], ['#3a6ff7', '#2ec4b6'], ['#ff4d6d', '#ffc531'], ['#8e5cf7', '#ff70c8']],
},
{
id: 'cacapalavras', name: 'Caça-palavras', tag: 'Palavras', total: 160, challenge: true,
desc: 'Arraste o dedo sobre as letras e ache todas as palavras do tema.', colors: ['#2ec4b6', '#3a6ff7'], art: artWords,
load: () => import('./cacapalavras/game.js'),
chapters: ['Primeiras Letras', 'Quintal', 'Feira', 'Minas Gerais', 'Escola', 'Viagem', 'Biblioteca', 'Mestre das Palavras'],
chapterColors: [['#2ec4b6', '#8ac926'], ['#ff9f1c', '#2fb67c'], ['#ff4d6d', '#ffc531'], ['#a0663f', '#ff8a2a'], ['#3a6ff7', '#ffd93d'], ['#2b6cb0', '#2ec4b6'], ['#7c5cff', '#a0663f'], ['#3b2a4a', '#3a6ff7']],
},
];
export const PER_CHAPTER = 20;
export const byId = (id) => GAMES.find((g) => g.id === id);
function artPinta(g, w, h) {
const cs = Math.min(w / 12, h / 7.5), ox = w / 2 - cs * 5, oy = h / 2 - cs * 3;
g.fillStyle = 'rgba(255,255,255,.28)'; roundRect(g, ox - 4, oy - 4, cs * 10 + 8, cs * 6 + 8, 10); g.fill();
const blocks = [[0, 0, 4, 3, '#ff4f9a'], [6, 0, 4, 2, '#3fa7ff'], [5, 3, 5, 3, '#58c75a']];
blocks.forEach(([x, y, bw, bh, c]) => { g.fillStyle = c; g.fillRect(ox + x * cs, oy + y * cs, bw * cs, bh * cs); });
g.fillStyle = 'rgba(255,190,220,.95)'; for (let k = 0; k < 4; k++) { roundRect(g, ox + (4 + (k > 1 ? 1 : 0)) * cs + cs * 0.15, oy + (2 + Math.min(k, 1) + (k > 2 ? 1 : 0)) * cs + cs * 0.15, cs * 0.7, cs * 0.7, cs * 0.2); g.fill(); }
const fx = ox + 5.5 * cs, fy = oy + 4.5 * cs, s = cs * 1.3;
g.fillStyle = '#ff4f9a'; roundRect(g, fx - s / 2, fy - s / 2, s, s, s * 0.3); g.fill();
g.fillStyle = '#fff'; for (const d of [-0.18, 0.18]) { g.beginPath(); g.arc(fx + d * s, fy - s * 0.1, s * 0.13, 0, 7); g.fill(); }
g.fillStyle = '#2b2140'; for (const d of [-0.18, 0.18]) { g.beginPath(); g.arc(fx + d * s, fy - s * 0.1, s * 0.06, 0, 7); g.fill(); }
}
function artShelves(g, w, h) {
const sw = Math.min(w * 0.7, h * 1.3), sh = sw * 0.32, x = (w - sw) / 2;
const items = [['#ff4f8b', '#ffb21e', '#ff4f8b'], ['#3fa7ff', '#ffd93d', '#58c75a']];
items.forEach((row, r) => {
const y = h * 0.14 + r * (sh + 8);
g.fillStyle = '#7a4320'; roundRect(g, x, y, sw, sh, 8); g.fill();
g.fillStyle = '#e0a468'; g.fillRect(x - 3, y + sh - 7, sw + 6, 7);
row.forEach((c, k) => { const cx = x + sw * (k + 0.5) / 3, cy = y + sh * 0.5; g.fillStyle = c; roundRect(g, cx - sh * 0.26, cy - sh * 0.3, sh * 0.52, sh * 0.6, 8); g.fill();
g.fillStyle = '#3b2440'; for (const d of [-0.08, 0.08]) { g.beginPath(); g.arc(cx + d * sh, cy - sh * 0.04, 2.2, 0, 7); g.fill(); } });
});
}
function artJam(g, w, h) {
const cs = Math.min(w / 7, h / 4.2), ox = w / 2 - cs * 2.5, oy = h / 2 - cs * 1.6;
g.fillStyle = 'rgba(40,40,60,.45)'; roundRect(g, ox - 6, oy - 6, cs * 5 + 12, cs * 3.4 + 12, 10); g.fill();
const cars = [[0, 0, 2, 1, '#ff4d6d'], [2, 0, 1, 3, '#ffc531'], [3, 0, 2, 1, '#2fb67c'], [0, 1, 1, 2, '#a764ff'], [3, 1, 2, 1, '#ff8a2a'], [1, 2, 1, 1.4, '#fff']];
cars.slice(0, 5).forEach(([x, y, cw, ch, c]) => { g.fillStyle = c; roundRect(g, ox + x * cs + 3, oy + y * cs * 1.1 + 3, cw * cs - 6, ch * cs * 1.1 - 6, 7); g.fill();
g.fillStyle = '#fff'; g.beginPath(); const cx = ox + (x + cw / 2) * cs, cy = oy + (y + ch / 2) * cs * 1.1; if (cw > ch) { g.moveTo(cx + 8, cy); g.lineTo(cx - 4, cy - 6); g.lineTo(cx - 4, cy + 6); } else { g.moveTo(cx, cy - 8); g.lineTo(cx - 6, cy + 4); g.lineTo(cx + 6, cy + 4); } g.fill(); });
}
function artTubes(g, w, h, t = 0) {
const cols = [['#ff4d6d', '#ffd93d', '#4cc9f0', '#ff4d6d'], ['#4cc9f0', '#8e5cf7', '#ffd93d', '#8e5cf7'], ['#ffd93d', '#ff4d6d', '#8e5cf7', '#4cc9f0']];
const tw = Math.min(w / 6, h / 3.6), th = tw * 3;
cols.forEach((col, i) => {
const x = w / 2 + (i - 1) * tw * 1.6 - tw / 2, y = (h - th) / 2 + (i === 1 ? -tw * 0.3 : 0);
g.save(); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + th - tw / 2); g.arc(x + tw / 2, y + th - tw / 2, tw / 2, Math.PI, 0, true); g.lineTo(x + tw, y); g.closePath();
g.fillStyle = 'rgba(255,255,255,.35)'; g.fill(); g.save(); g.clip();
const lh = (th - tw * 0.4) / 4;
col.forEach((c, k) => { g.fillStyle = c; g.fillRect(x, y + th - (k + 1) * lh, tw, lh + 0.5); });
g.restore(); g.lineWidth = 2.5; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke(); g.restore();
});
}
function artMatch(g, w, h) {
const cs = Math.min(w, h) / 4.2, cols = ['#ff4f6d', '#ff9a2e', '#ffd23f', '#58c75a', '#3fa7ff', '#a764ff'];
const grid = [[0, 1, 2, 3], [4, 0, 0, 0], [2, 5, 1, 4]];
grid.forEach((row, r) => row.forEach((k, c) => {
const x = w / 2 + (c - 1.5) * cs, y = h / 2 + (r - 1) * cs;
g.fillStyle = cols[k]; g.beginPath(); g.arc(x, y, cs * 0.38, 0, 7); g.fill();
g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x - cs * 0.12, y - cs * 0.12, cs * 0.1, 0, 7); g.fill();
g.fillStyle = '#3b2440'; for (const d of [-0.1, 0.1]) { g.beginPath(); g.arc(x + d * cs, y + cs * 0.02, cs * 0.04, 0, 7); g.fill(); }
}));
g.strokeStyle = '#fff'; g.lineWidth = 3; roundRect(g, w / 2 - cs * 1.05, h / 2 - cs * 0.48, cs * 3.1, cs * 0.96, cs * 0.4); g.stroke();
}
function artAdventure(g, w, h) {
g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(w / 2, h * 0.86, w * 0.42, h * 0.08, 0, 0, 7); g.fill();
const hs = Math.min(w, h) / 5;
[[-1.6, '#ffd93d'], [1.6, '#4cc9f0']].forEach(([dx, c]) => {
const x = w / 2 + dx * hs, y = h * 0.84;
g.fillStyle = c; g.fillRect(x - hs / 2, y - hs, hs, hs);
g.fillStyle = '#c0587e'; g.beginPath(); g.moveTo(x - hs * 0.65, y - hs); g.lineTo(x, y - hs * 1.6); g.lineTo(x + hs * 0.65, y - hs); g.fill();
g.fillStyle = '#7a4a2a'; g.fillRect(x - hs * 0.15, y - hs * 0.5, hs * 0.3, hs * 0.5);
});
const x = w / 2, y = h * 0.84;
g.fillStyle = '#fff4e6'; g.fillRect(x - hs * 0.4, y - hs * 2.4, hs * 0.8, hs * 2.4);
g.fillStyle = '#ff6f61'; g.beginPath(); g.moveTo(x - hs * 0.55, y - hs * 2.4); g.lineTo(x, y - hs * 3.1); g.lineTo(x + hs * 0.55, y - hs * 2.4); g.fill();
g.fillStyle = '#ffb933'; g.beginPath(); g.arc(x, y - hs * 1.9, hs * 0.22, Math.PI, 0); g.lineTo(x + hs * 0.26, y - hs * 1.7); g.lineTo(x - hs * 0.26, y - hs * 1.7); g.fill();
}
function artRun(g, w, h) {
const k = Math.min(w, h) / 120;
g.fillStyle = 'rgba(255,255,255,.3)'; for (const [x, y, r] of [[0.2, 0.25, 14], [0.75, 0.2, 18]]) { g.beginPath(); g.arc(w * x, h * y, r * k, 0, 7); g.arc(w * x + r * k, h * y + 4 * k, r * k * 0.7, 0, 7); g.fill(); }
g.fillStyle = '#9ff07a'; roundRect(g, w * 0.06, h * 0.74, w * 0.36, h * 0.3, 8); g.fill();
g.fillStyle = '#ffd27a'; roundRect(g, w * 0.55, h * 0.6, w * 0.4, h * 0.5, 8); g.fill();
const cols = ['#ff6b6b', '#ffb84d', '#ffe14d', '#6bd66b', '#4dabff'];
cols.forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 4 * k; g.beginPath(); g.arc(w * 0.5, h * 0.95, (62 - i * 6) * k, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); });
const x = w * 0.46, y = h * 0.46;
g.fillStyle = '#ff5d8f'; g.strokeStyle = '#3b2a4a'; g.lineWidth = 2.5;
roundRect(g, x - 10 * k, y - 12 * k, 20 * k, 20 * k, 6 * k); g.fill(); g.stroke();
g.fillStyle = '#f2c39b'; g.beginPath(); g.arc(x, y - 22 * k, 11 * k, 0, 7); g.fill(); g.stroke();
g.fillStyle = '#d9b26f'; g.beginPath(); g.ellipse(x + 1 * k, y - 30 * k, 17 * k, 4 * k, 0, 0, 7); g.fill(); g.stroke();
g.fillStyle = '#3b2a4a'; g.beginPath(); g.arc(x + 4 * k, y - 22 * k, 2 * k, 0, 7); g.fill();
g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x - (20 + i * 4) * k, y - (16 - i * 10) * k); g.lineTo(x - (44 + i * 8) * k, y - (16 - i * 10) * k); g.stroke(); }
g.fillStyle = '#ffc93c'; g.strokeStyle = '#a8611a'; for (const [cx, cy] of [[0.7, 0.42], [0.8, 0.36], [0.9, 0.42]]) { g.beginPath(); g.arc(w * cx, h * cy, 6 * k, 0, 7); g.fill(); g.stroke(); }
}
function artMemory(g, w, h) {
const cw = Math.min(w / 5, h / 2.4), ch = cw * 1.3;
[-1.6, -0.5, 0.6].forEach((d, i) => {
const x = w / 2 + d * cw * 1.1, y = h / 2 - ch / 2 + (i % 2 ? 6 : -6);
g.fillStyle = i === 1 ? '#fff' : 'rgba(255,255,255,.4)'; roundRect(g, x, y, cw, ch, 8); g.fill();
g.fillStyle = 'rgba(80,60,120,.5)'; g.font = `800 ${cw * 0.6}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i === 1 ? '★' : '?', x + cw / 2, y + ch / 2);
});
}
function artWords(g, w, h) {
const L = ['S', 'O', 'L', 'A', 'M', 'I', 'G', 'O', 'P', 'E', 'T', 'X'], cs = Math.min(w / 5, h / 3.6);
g.font = `800 ${cs * 0.6}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
L.forEach((l, i) => { const c = i % 4, r = (i / 4) | 0; g.fillStyle = r === 1 ? '#fff' : 'rgba(255,255,255,.55)'; g.fillText(l, w / 2 + (c - 1.5) * cs, h / 2 + (r - 1) * cs); });
}
