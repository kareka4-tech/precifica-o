// Palavras do Primeiras Letras: w = palavra, s = sílabas, e = figura
const P = (w, s, e) => ({ w, s, e });
export const PALAVRAS = [
  // 0: curtinhas (3–4 letras)
  [P('BOLA', 'BO-LA', '⚽'), P('CASA', 'CA-SA', '🏠'), P('GATO', 'GA-TO', '🐱'), P('PATO', 'PA-TO', '🦆'), P('SOL', 'SOL', '☀️'),
   P('LUA', 'LU-A', '🌙'), P('UVA', 'U-VA', '🍇'), P('DADO', 'DA-DO', '🎲'), P('BOLO', 'BO-LO', '🎂'), P('RATO', 'RA-TO', '🐭'),
   P('SAPO', 'SA-PO', '🐸'), P('VACA', 'VA-CA', '🐮'), P('MALA', 'MA-LA', '🧳'), P('PIPA', 'PI-PA', '🪁'), P('FOCA', 'FO-CA', '🦭'),
   P('MEL', 'MEL', '🍯'), P('OVO', 'O-VO', '🥚'), P('BOI', 'BOI', '🐂'), P('LATA', 'LA-TA', '🥫')],
  // 1: médias (5–6 letras)
  [P('MACACO', 'MA-CA-CO', '🐒'), P('BANANA', 'BA-NA-NA', '🍌'), P('CAVALO', 'CA-VA-LO', '🐴'), P('BONECA', 'BO-NE-CA', '🪆'),
   P('SAPATO', 'SA-PA-TO', '👞'), P('PANELA', 'PA-NE-LA', '🍳'), P('JANELA', 'JA-NE-LA', '🪟'), P('GIRAFA', 'GI-RA-FA', '🦒'),
   P('TOMATE', 'TO-MA-TE', '🍅'), P('PEIXE', 'PEI-XE', '🐟'), P('CAMELO', 'CA-ME-LO', '🐫'), P('ESCOLA', 'ES-CO-LA', '🏫'),
   P('FLOR', 'FLOR', '🌸'), P('NUVEM', 'NU-VEM', '☁️'), P('LIVRO', 'LI-VRO', '📖'), P('CARRO', 'CAR-RO', '🚗'),
   P('PORCO', 'POR-CO', '🐷'), P('LEITE', 'LEI-TE', '🥛'), P('COELHO', 'CO-E-LHO', '🐰'), P('CORUJA', 'CO-RU-JA', '🦉')],
  // 2: maiores (7+ letras)
  [P('BORBOLETA', 'BOR-BO-LE-TA', '🦋'), P('ABACAXI', 'A-BA-CA-XI', '🍍'), P('CACHORRO', 'CA-CHOR-RO', '🐶'),
   P('TARTARUGA', 'TAR-TA-RU-GA', '🐢'), P('ELEFANTE', 'E-LE-FAN-TE', '🐘'), P('BICICLETA', 'BI-CI-CLE-TA', '🚲'),
   P('MORANGO', 'MO-RAN-GO', '🍓'), P('CHOCOLATE', 'CHO-CO-LA-TE', '🍫'), P('PIPOCA', 'PI-PO-CA', '🍿'),
   P('FOGUETE', 'FO-GUE-TE', '🚀'), P('DINOSSAURO', 'DI-NOS-SAU-RO', '🦕'), P('GIRASSOL', 'GI-RAS-SOL', '🌻'),
   P('MELANCIA', 'ME-LAN-CI-A', '🍉'), P('ESTRELA', 'ES-TRE-LA', '⭐'), P('MINHOCA', 'MI-NHO-CA', '🪱'),
   P('PANTERA', 'PAN-TE-RA', '🐆'), P('GOLFINHO', 'GOL-FI-NHO', '🐬'), P('SORVETE', 'SOR-VE-TE', '🍦')],
];
const FIG = { mamae: '👩', mae: '👩', papai: '👨', pai: '👨', vovo: '👵', avo: '👵', tia: '👩‍🦰', tio: '🧔', irma: '👧', irmao: '👦',
  prima: '👧', primo: '👦', madrinha: '👩', padrinho: '👨', bisa: '👵', dinda: '👩', dindo: '👨' };
const tira = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
export function emojiDe(quem, sexo) {
  if (!quem) return sexo === 'menino' ? '👦' : sexo === 'menina' ? '👧' : '🧒';
  const q = String(quem);
  if (/^vov[ôo]$/i.test(q.trim()) && /ô/i.test(q)) return '👴';
  if (/^av[ôo]$/i.test(q.trim()) && /ô/i.test(q)) return '👴';
  return FIG[tira(q)] || '💖';
}
export const rotulo = (f) => `${f.quem ? f.quem + ' ' : ''}${f.nome}`.trim();
