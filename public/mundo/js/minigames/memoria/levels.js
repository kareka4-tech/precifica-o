import { rng, hash, shuffle } from '../rand.js';
export const TOTAL = 160;
const PAIRS = [[4, 3], [4, 4], [5, 4], [6, 4], [6, 5], [6, 6], [7, 6], [8, 6], [8, 7], [8, 8]];
const TRIOS = [[4, 3], [6, 3], [6, 4], [6, 5], [6, 6], [7, 6], [8, 6], [9, 6], [9, 7], [9, 7]];
export function params(n) {
const tier = Math.min(9, Math.floor((n - 1) / 16)), step = (n - 1) % 16;
const group = n >= 56 && step % 4 === 3 ? 3 : 2; // trios a partir da fase 56 (uma fase em cada 4)
const [cols, rows] = (group === 3 ? TRIOS : PAIRS)[Math.min(9, tier + (step >= 12 ? 1 : 0))];
const kinds = (cols * rows) / group;
const similar = n >= 40 ? Math.min(0.85, 0.3 + (n - 40) * 0.006) : 0; // fracao das figuras que vem em varias cores
const swapEvery = n >= 72 ? Math.max(3, 8 - Math.floor((n - 72) / 22)) : 0; // a cada X jogadas duas cartas trocam
const mode = n < 4 ? 'jogadas' : ['tempo', 'jogadas', 'ambos'][n % 3];
const ideal = Math.ceil(kinds * (group === 3 ? 2.3 : 1.6)); // jogadas de quem tem memoria perfeita (aprox.)
const moves = mode === 'tempo' ? 0 : Math.ceil(ideal * Math.max(1.22, 1.75 - n * 0.0035) + (swapEvery ? kinds * 0.25 : 0));
const time = mode === 'jogadas' ? 0 : Math.round(cols * rows * Math.max(2.3, 4.2 - n * 0.012) * (group === 3 ? 1.25 : 1) + (swapEvery ? 10 : 0) + 8);
return { n, cols, rows, group, kinds, similar, swapEvery, mode, moves, time, ideal };
}
export function deal(n, shapes, palette) {
const P = params(n), r = rng(hash(n, 515));
const sh = shuffle(shapes.slice(), r);
const kinds = [];
const simCount = Math.round(P.kinds * P.similar);
let si = 0;
while (simCount - kinds.length >= 2) {
const name = sh[si++], cols = shuffle([...palette.keys()], r).slice(0, Math.min(simCount - kinds.length, 2 + Math.floor(r() * 3)));
cols.forEach((c) => kinds.push({ shape: name, color: c }));
}
while (kinds.length < P.kinds) kinds.push({ shape: sh[si++ % sh.length], color: -1 });
const cards = [];
kinds.forEach((k, i) => { for (let j = 0; j < P.group; j++) cards.push({ kind: i, shape: k.shape, color: k.color }); });
shuffle(cards, r);
return { ...P, cards, kindList: kinds };
}
export function starsFor(turns, P, maxCombo = 0) {
const k = turns / P.ideal - Math.min(0.15, maxCombo * 0.03);
return k <= 1.15 ? 3 : k <= 1.5 ? 2 : 1;
}
