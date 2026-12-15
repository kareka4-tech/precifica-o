export const CAP = 4;
export const COLORS = ['#ff4d6d', '#ff9f1c', '#ffd93d', '#8ac926', '#1fab5e', '#2ec4b6', '#4cc9f0', '#3a6ff7', '#8e5cf7', '#ff70c8', '#a0663f', '#8d99ae', '#9d0208', '#2b2d42'];
export const COLOR_NAMES = ['morango', 'laranja', 'limão-siciliano', 'kiwi', 'menta', 'piscina', 'céu', 'mar', 'uva', 'chiclete', 'chocolate', 'nuvem', 'cereja', 'jabuticaba'];
export const top = (t) => (t.length ? t[t.length - 1] : -1);
export function runLen(t) { let n = 0; const c = top(t); for (let i = t.length - 1; i >= 0 && t[i] === c; i--) n++; return n; }
export function canPour(tubes, a, b) {
if (a === b) return false;
const A = tubes[a], B = tubes[b];
if (!A.length || B.length >= CAP) return false;
return !B.length || top(B) === top(A);
}
export function pourAmount(tubes, a, b) { return canPour(tubes, a, b) ? Math.min(runLen(tubes[a]), CAP - tubes[b].length) : 0; }
export function pour(tubes, a, b) {
const n = pourAmount(tubes, a, b);
for (let i = 0; i < n; i++) tubes[b].push(tubes[a].pop());
return n;
}
export const tubeDone = (t) => t.length === CAP && t.every((c) => c === t[0]);
export function solved(tubes) { return tubes.every((t) => !t.length || tubeDone(t)); }
