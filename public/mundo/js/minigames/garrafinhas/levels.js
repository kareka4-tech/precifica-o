import { rng, hash, shuffle } from '../rand.js';
import { CAP, COLORS } from './rules.js';
import { SEEDS } from './seeds.js';
import { solve } from './solver.js';
export * from './rules.js';
export { solve };
export const TOTAL = 200;
const EARLY = [6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10];
export function params(n) {
if (n <= EARLY.length) { const k = EARLY[n - 1]; return { k, empties: 2, minPar: Math.ceil(k * 1.75 + (n % 3)), maxAdj: 2 }; }
const k = Math.min(COLORS.length, 9 + Math.floor((n - 15) / 30)), step = (n - 15) % 30;
return { k, empties: 1, minPar: 3 * k - 4 + Math.floor(step / 10), maxAdj: 99 };
}
export const colorsFor = (n) => params(n).k;
export const emptiesFor = (n) => params(n).empties;
export function deal(n, attempt, P = params(n)) {
const r = rng(hash(n, attempt, 7919)), k = P.k;
const pool = []; for (let c = 0; c < k; c++) for (let i = 0; i < CAP; i++) pool.push(c);
shuffle(pool, r);
const tubes = []; for (let i = 0; i < k; i++) tubes.push(pool.slice(i * CAP, i * CAP + CAP));
if (tubes.some((t) => new Set(t).size === 1)) return null; // nenhum tubo ja pronto
if (tubes.some((t) => t[2] === t[3] && t[1] === t[2])) return null; // topo com 3 iguais: facil demais
let adj = 0; for (const t of tubes) for (let i = 1; i < CAP; i++) if (t[i] === t[i - 1]) adj++;
if (adj > P.maxAdj) return null; // mistura bem embaralhada
for (let i = 0; i < P.empties; i++) tubes.push([]);
const pal = shuffle([...Array(COLORS.length).keys()], rng(hash(n, 31)));
return tubes.map((t) => t.map((c) => pal[c]));
}
const TABLE = SEEDS.split(',').map((s) => s.split(':').map((x) => parseInt(x, 36)));
const cache = new Map();
// Meu Jogo Favorito: dificuldade pela idade da criança (globalThis.MJ_IDADE).
// 2-3 anos: 3 cores e 2 tubos vazios; 4-5: 4 a 5 cores; 6-7: 5 a 7 cores; 8-9: o jogo normal; 10+: começa mais difícil.
function porIdade(n, idade) {
if (idade >= 10) return { off: 14 };
if (idade >= 8) return null;
const base = idade <= 3 ? 3 : idade <= 5 ? 4 : 5, teto = idade <= 3 ? 4 : idade <= 5 ? 5 : 7;
const k = Math.min(teto, base + Math.floor((n - 1) / 6));
return { k, empties: 2, minPar: 0, maxAdj: idade <= 5 ? 99 : 3 };
}
export function makeLevel(n) {
const idade = Number(globalThis.MJ_IDADE) || 0;
if (idade) {
const P = porIdade(n, idade);
if (P && P.off) return { ...makeLevel0(n + P.off), n };
if (P) {
const key = `i${idade}:${n}`;
if (cache.has(key)) return cache.get(key);
let lv = null;
for (let a = 0; a < 600 && !lv; a++) { const tubes = deal(n * 31 + idade, a, P); const sol = tubes && solve(tubes); if (sol && sol.length >= Math.max(2, P.k)) lv = { n, tubes, par: sol.length, colors: P.k, empties: P.empties }; }
if (lv) { cache.set(key, lv); return lv; }
}
}
return makeLevel0(n);
}
function makeLevel0(n) {
if (cache.has(n)) return cache.get(n);
const P = params(n), row = TABLE[n - 1];
let lv = null;
if (row) { const tubes = deal(n, row[0], P); if (tubes) lv = { n, tubes, par: row[1], colors: P.k, empties: P.empties }; }
if (!lv) { // reserva (nao deve acontecer): procura na hora uma mistura com 2 vazios
for (let a = 0; a < 400 && !lv; a++) { const tubes = deal(n, a, { ...P, empties: 2, maxAdj: 99 }); const sol = tubes && solve(tubes); if (sol) lv = { n, tubes, par: sol.length, colors: P.k, empties: 2 }; }
}
if (!lv) throw new Error('fase sem solucao: ' + n);
cache.set(n, lv);
return lv;
}
export function starsFor(moves, par) {
if (moves <= par) return 3;
if (moves <= par + Math.max(2, Math.ceil(par * 0.25))) return 2;
return 1;
}
