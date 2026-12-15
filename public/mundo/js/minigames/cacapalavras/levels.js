import { rng, hash, shuffle } from '../rand.js';
import { THEMES, norm, BLOCK } from './words.js';
export const TOTAL = 160;
const DIRS = { R: [1, 0], D: [0, 1], DR: [1, 1], UR: [1, -1], L: [-1, 0], U: [0, -1], UL: [-1, -1], DL: [-1, 1] };
const FILL = 'AAAAAAAAAAAAAEEEEEEEEEEEOOOOOOOOOOSSSSSSRRRRRRIIIIIINNNNNDDDDDMMMMMUUUUUTTTTCCCCLLLPPVVGGHQBFZJXK';
export function params(n) {
const size = Math.min(15, 8 + Math.floor(((n - 1) * 8) / TOTAL));
const count = Math.min(16, 5 + Math.floor(n / 13));
const dirs = n <= 10 ? ['R', 'D'] : n <= 35 ? ['R', 'D', 'DR'] : n <= 70 ? ['R', 'D', 'DR', 'UR'] : n <= 100 ? ['R', 'D', 'DR', 'UR', 'L', 'U'] : Object.keys(DIRS);
const back = n > 70; // de tras para frente
const hints = n <= 40 ? 3 : n <= 100 ? 2 : 1;
const par = Math.round(count * (14 + size * 1.2)); // segundos para 3 estrelas
return { n, size, count, dirs, back, hints, par };
}
export function themeOf(n) {
const ch = Math.floor((n - 1) / THEMES.length), order = shuffle([...THEMES.keys()], rng(hash(ch, 77)));
return THEMES[order[(n - 1) % THEMES.length]];
}
function count(grid, S, w) {
let c = 0;
for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) for (const [dx, dy] of Object.values(DIRS)) {
let k = 0; while (k < w.length) { const xx = x + dx * k, yy = y + dy * k; if (xx < 0 || yy < 0 || xx >= S || yy >= S || grid[yy * S + xx] !== w[k]) break; k++; }
if (k === w.length) c++;
}
return w.length > 1 && w === [...w].reverse().join('') ? c / 2 : c;
}
const cache = new Map();
export function makeLevel(n) {
if (cache.has(n)) return cache.get(n);
const P = params(n), theme = themeOf(n), S = P.size;
for (let attempt = 0; attempt < 300; attempt++) {
const r = rng(hash(n, attempt, 1337));
const pool = shuffle(theme.words.slice(), r).filter((w) => norm(w).length >= 3 && norm(w).length <= S);
const chosen = [];
for (const w of pool) {
if (chosen.length >= P.count) break;
const a = norm(w);
if (chosen.some((c) => c.key.includes(a) || a.includes(c.key))) continue;
chosen.push({ word: w, key: a });
}
chosen.sort((a, b) => b.key.length - a.key.length);
const grid = Array(S * S).fill(''), placed = [];
let ok = true;
for (const c of chosen) {
let done = false;
for (let t = 0; t < 200 && !done; t++) {
let dir = P.dirs[Math.floor(r() * P.dirs.length)];
let key = c.key;
if (P.back && r() < 0.35 && !['L', 'U', 'UL', 'DL'].includes(dir)) key = [...key].reverse().join(''); // escrita ao contrario
const [dx, dy] = DIRS[dir], L = key.length;
const x0 = Math.floor(r() * S), y0 = Math.floor(r() * S), x1 = x0 + dx * (L - 1), y1 = y0 + dy * (L - 1);
if (x1 < 0 || y1 < 0 || x1 >= S || y1 >= S) continue;
let fits = true;
for (let k = 0; k < L; k++) { const v = grid[(y0 + dy * k) * S + x0 + dx * k]; if (v && v !== key[k]) { fits = false; break; } }
if (!fits) continue;
const cells = [];
for (let k = 0; k < L; k++) { const i = (y0 + dy * k) * S + x0 + dx * k; grid[i] = key[k]; cells.push(i); }
placed.push({ word: c.word, key: c.key, cells: key === c.key ? cells : cells.slice().reverse() });
done = true;
}
if (!done) { ok = false; break; }
}
if (!ok || placed.length < Math.min(P.count, 4)) continue;
for (let i = 0; i < grid.length; i++) if (!grid[i]) grid[i] = FILL[Math.floor(r() * FILL.length)];
if (placed.some((p) => count(grid, S, p.key) !== 1)) continue;
if (BLOCK.some((b) => count(grid, S, b) > 0)) continue;
const lv = { ...P, theme: theme.name, grid, words: placed.sort((a, b) => a.key.localeCompare(b.key)) };
cache.set(n, lv);
return lv;
}
throw new Error('caca-palavras sem fase ' + n);
}
export function starsFor(sec, hintsUsed, P) {
if (sec <= P.par && !hintsUsed) return 3;
return sec <= P.par * 2 ? 2 : 1;
}
