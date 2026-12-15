// Lista de jogos: os de sempre (registry-base.js) + os novos.
import { GAMES as BASE, PER_CHAPTER as PC } from './registry-base.js';
import { roundRect } from './common.js';
const NOVOS = [
{
id: 'kpop', name: 'Palco Estrela', tag: 'Ritmo', total: 40, challenge: true,
desc: 'Seja a estrela do grupo LUMI! Toque nas notas no ritmo da música, faça combos e ganhe o bis da plateia.', colors: ['#ff4f9a', '#7c5cff'], art: artKpop,
load: () => import('./kpop/game.js'),
chapters: ['Ensaio no Estúdio', 'Turnê Mundial'],
chapterColors: [['#ff4f9a', '#a764ff'], ['#2b1f6a', '#ff70c8']],
},
{
id: 'oeste', name: 'Velho Oeste', tag: 'Aventura', total: 40, challenge: true,
desc: 'Cavalgue pela pradaria, pule cercas, lace os bezerros fujões e mostre pontaria no tiro ao alvo!', colors: ['#c97b4a', '#ff9a2e'], art: artOeste,
load: () => import('./oeste/game.js'),
chapters: ['Pradaria', 'Cânion Vermelho'],
chapterColors: [['#d9a066', '#7cc8ff'], ['#b8462e', '#ffb35a']],
},
];
export const GAMES = [...BASE.slice(0, 3), ...NOVOS, ...BASE.slice(3)];
export const PER_CHAPTER = PC;
export const byId = (id) => GAMES.find((g) => g.id === id);
function artKpop(g, w, h) {
const k = Math.min(w, h) / 120, cols = ['#ff4f9a', '#a764ff', '#3fa7ff', '#ffc531'];
cols.forEach((c, i) => { const x = w / 2 + (i - 1.5) * 22 * k; g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 9 * k, h * 0.1, 18 * k, h * 0.8);
g.fillStyle = c; g.beginPath(); g.arc(x, h * (0.25 + ((i * 0.23) % 0.5)), 8 * k, 0, 7); g.fill(); });
g.fillStyle = '#fff'; g.fillRect(w / 2 - 46 * k, h * 0.78, 92 * k, 3 * k);
g.fillStyle = '#fff'; g.font = `900 ${14 * k}px sans-serif`; g.textAlign = 'center'; g.fillText('♪ LUMI ♪', w / 2, h * 0.16);
}
function artOeste(g, w, h) {
const k = Math.min(w, h) / 120;
g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(w * 0.78, h * 0.25, 12 * k, 0, 7); g.fill();
g.fillStyle = 'rgba(120,40,20,.45)'; g.beginPath(); g.moveTo(w * 0.05, h * 0.75); g.lineTo(w * 0.15, h * 0.45); g.lineTo(w * 0.42, h * 0.45); g.lineTo(w * 0.5, h * 0.75); g.fill();
g.fillStyle = '#3a9d5d'; roundRect(g, w * 0.72, h * 0.5, 9 * k, 30 * k, 4 * k); g.fill(); roundRect(g, w * 0.72 - 10 * k, h * 0.56, 7 * k, 14 * k, 3 * k); g.fill();
g.fillStyle = '#c98a3c'; g.beginPath(); g.ellipse(w * 0.4, h * 0.62, 30 * k, 8 * k, 0, 0, 7); g.fill(); roundRect(g, w * 0.4 - 16 * k, h * 0.62 - 26 * k, 32 * k, 24 * k, 10 * k); g.fill();
g.fillStyle = '#ff6f61'; g.fillRect(w * 0.4 - 16 * k, h * 0.62 - 10 * k, 32 * k, 5 * k);
}
