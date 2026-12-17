// capas do mostruário (sem imagens externas)
globalThis.CAPA = {
  garrafinhas: { e: '🧪', c: 'linear-gradient(135deg,#ffd9cf,#cfe3ff)' },
  memoria: { e: '🃏', c: 'linear-gradient(135deg,#e8ddff,#ffe9b3)' },
  combina3: { e: '💎', c: 'linear-gradient(135deg,#c9f2ec,#e8ddff)' },
  cacapalavras: { e: '🔤', c: 'linear-gradient(135deg,#ffe9b3,#c9f2ec)' },
  baloes: { e: '🎈', c: 'linear-gradient(135deg,#ffd9cf,#ffe9b3)' },
  plataforma: { e: '🏃', c: 'linear-gradient(135deg,#cfe3ff,#c9f2ec)' },
};
Object.assign(globalThis.CAPA, {
  prateleiras: { e: '🍭', c: 'linear-gradient(135deg,#ff5c8a55,#ffd23f55)' },
  pintamundo: { e: '🖌️', c: 'linear-gradient(135deg,#38bdf855,#a3e63555)' },
  kpop: { e: '🎤', c: 'linear-gradient(135deg,#8b5cf655,#ff5c8a55)' },
  oeste: { e: '🤠', c: 'linear-gradient(135deg,#ffd23f55,#ff8a3d55)' },
  engarrafamento: { e: '🚗', c: 'linear-gradient(135deg,#38bdf855,#3ee6a855)' },
  contar: { e: '🔢', c: 'linear-gradient(135deg,#3ee6a855,#38bdf855)' },
  formas: { e: '🔺', c: 'linear-gradient(135deg,#ffd23f55,#8b5cf655)' },
  vestir: { e: '👗', c: 'linear-gradient(135deg,#ff5c8a55,#8b5cf655)' },
  letras: { e: '🔠', c: 'linear-gradient(135deg,#38bdf855,#ffd23f55)' },
  ingles: { e: '🌎', c: 'linear-gradient(135deg,#ff5c8a55,#38bdf855)' },
  quebracabeca: { e: '🧩', c: 'linear-gradient(135deg,#a3e63555,#38bdf855)' },
  labirinto: { e: '🌀', c: 'linear-gradient(135deg,#8b5cf655,#38bdf855)' },
  velha: { e: '⭕', c: 'linear-gradient(135deg,#ff5c8a55,#ffd23f55)' },
  cobrinha: { e: '🐍', c: 'linear-gradient(135deg,#a3e63555,#3ee6a855)' },
  frutas2048: { e: '🍉', c: 'linear-gradient(135deg,#ff5c8a55,#a3e63555)' },
});
Object.assign(globalThis.CAPA, {
  corrida: { e: '🏃', c: 'linear-gradient(135deg,#ffd6e6,#c9ecff)' },
  pista: { e: '🏁', c: 'linear-gradient(135deg,#c9ecff,#c8f2b0)' },
  ingles: { e: '🇺🇸', c: 'linear-gradient(135deg,#c9ecff,#ffe7a6)' },
  baloes: { e: '🎈', c: 'linear-gradient(135deg,#ffd6e6,#ffe7a6)' },
});
// pacote sugerido pela idade: primeiro os que cabem na idade (os mais próximos dela), depois os da idade seguinte
globalThis.SUGERE = (jogos, idade, n, fora = []) => { const a = idade || 6; return jogos
  .filter((j) => j.pronto !== false && !fora.includes(j.id))
  .map((j, i) => { const m = parseInt(j.idade); return { id: j.id, d: m <= a ? Math.abs(a - m - 1) : 100 + m - a, i }; })
  .sort((x, y) => x.d - y.d || x.i - y.i).slice(0, n).map((x) => x.id); };
