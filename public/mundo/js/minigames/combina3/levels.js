import { rng, hash } from '../common.js';
import { SIZE } from './engine.js';
export const TOTAL = 80;
export const KIND_NAMES = ['moranguinho', 'laranjinha', 'estrelinha', 'folhinha', 'gotinha', 'uvinha'];
const SHAPES = [
null,
[' ......', '........', '........', '........', '........', '........', '........', '...... '].map((s) => s.padEnd(8, '.')),
['  ....  ', ' ...... ', '........', '........', '........', '........', ' ...... ', '  ....  '],
['........', '........', '........', '...  ...', '...  ...', '........', '........', '........'],
['.. .. ..', '........', '........', '........', '........', '........', '........', '........'],
['........', '.  ..  .', '........', '........', '........', '........', '.  ..  .', '........'],
[' ...... ', '........', '........', '... .. .', '. .. ...', '........', '........', ' ...... '],
];
const ICE = [
['........', '........', '..xxxx..', '..xxxx..', '..xxxx..', '..xxxx..', '........', '........'],
['........', '........', '.xxxxxx.', '........', '........', '.xxxxxx.', '........', '........'],
['........', '...xx...', '..xxxx..', '.xxxxxx.', '.xxxxxx.', '..xxxx..', '...xx...', '........'],
['........', '.xx..xx.', '.xx..xx.', '........', '........', '.xx..xx.', '.xx..xx.', '........'],
['xxxxxxxx', '........', 'xxxxxxxx', '........', '........', 'xxxxxxxx', '........', 'xxxxxxxx'],
['...xx...', '...xx...', '...xx...', 'xxxxxxxx', 'xxxxxxxx', '...xx...', '...xx...', '...xx...'],
['........', '.xx..xx.', '.xxxxxx.', '.xxxxxx.', '..xxxx..', '...xx...', '........', '........'],
];
const cache = new Map();
export function makeLevel(n) {
if (cache.has(n)) return cache.get(n);
const r = rng(hash(n, 4243));
const tier = Math.min(1, (n - 1) / (TOTAL - 1)); // 0 -> 1 ao longo das fases
const colors = n <= 15 ? 5 : 6;
const shapeIx = n < 8 ? 0 : (n % 4 === 0 ? 0 : 1 + (Math.floor(n / 4) % (SHAPES.length - 1)));
const shape = SHAPES[shapeIx];
const mask = Array.from({ length: SIZE }, (_, rr) => Array.from({ length: SIZE }, (_, c) => !shape || shape[rr][c] === '.'));
const ice = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
const kind = ['score', 'collect', 'ice'][(n - 1) % 3];
let goal, moves, iceTotal = 0;
if (kind === 'score') {
moves = Math.round(22 - tier * 4);
goal = { type: 'score', score: Math.round((1600 + n * 45 + tier * tier * 700) / 100) * 100 };
} else if (kind === 'collect') {
moves = Math.round(22 - tier * 3);
const two = n >= 20, k1 = Math.floor(r() * colors); let k2 = Math.floor(r() * colors); if (k2 === k1) k2 = (k1 + 1) % colors;
const need = Math.round((two ? 10 : 14) + tier * (two ? 8 : 12));
goal = { type: 'collect', items: two ? { [k1]: need, [k2]: need } : { [k1]: need } };
} else {
const pat = ICE[Math.floor(n / 3) % ICE.length];
const thick = n >= 45;
for (let rr = 0; rr < SIZE; rr++) for (let c = 0; c < SIZE; c++) if (pat[rr][c] === 'x' && mask[rr][c]) {
ice[rr][c] = thick && (rr + c + n) % 4 === 0 ? 2 : 1; iceTotal += ice[rr][c];
}
if (n === 3) { // primeira fase de gelo: so um pouquinho
for (let rr = 0; rr < SIZE; rr++) for (let c = 0; c < SIZE; c++) if (rr < 3 || rr > 4) { iceTotal -= ice[rr][c]; ice[rr][c] = 0; }
}
moves = Math.max(20, Math.min(36, Math.round(16 + iceTotal * 0.6 - tier * 2)));
goal = { type: 'ice' };
}
const lv = { n, colors, mask, ice, iceTotal, moves, goal, seed: hash(n, 99) };
cache.set(n, lv);
return lv;
}
export function goalText(lv) {
const g = lv.goal;
if (g.type === 'score') return `Faça ${g.score.toLocaleString('pt-BR')} pontos`;
if (g.type === 'collect') return 'Colete ' + Object.entries(g.items).map(([k, v]) => `${v} ${KIND_NAMES[k]}s`).join(' e ');
return `Quebre todo o gelo (${lv.iceTotal})`;
}
