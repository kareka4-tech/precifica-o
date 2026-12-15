// Guarda-roupa do jogo Vestir. REGRA: menina e menino NUNCA se misturam; bichinho só tem fantasias neutras.
// Cada item tem `temas` (para os desafios) e a arte: roupa desenhada em CSS (top/baixo) ou emoji posicionado.

export const TEMAS = {
  praia: { ico: '🏖️', para: 'ir à praia', nome: 'praia' },
  frio: { ico: '❄️', para: 'um dia de frio', nome: 'frio' },
  festa: { ico: '🎉', para: 'ir a uma festa', nome: 'festa' },
  chuva: { ico: '🌧️', para: 'um dia de chuva', nome: 'chuva' },
  dormir: { ico: '🌙', para: 'ir dormir', nome: 'hora de dormir' },
  escola: { ico: '🏫', para: 'ir à escola', nome: 'escola' },
  parque: { ico: '🌳', para: 'passear no parque', nome: 'parque' },
};
export const ORDEM_TEMAS = ['praia', 'frio', 'festa', 'chuva', 'dormir', 'escola', 'parque'];
export const CATS = [
  { id: 'roupa', nome: 'Roupa', ico: '👕' },
  { id: 'cabeca', nome: 'Cabeça', ico: '🎩' },
  { id: 'pes', nome: 'Pés', ico: '👟' },
  { id: 'acess', nome: 'Acessório', ico: '🎒' },
];

// posições dos acessórios (centro, em px no boneco de 240x380)
const A = {
  oculos: { x: 120, y: 80, fs: 58, olhos: true },
  cachecol: { x: 120, y: 150, fs: 66 },
  mochila: { x: 204, y: 196, fs: 60 },
  guarda: { x: 206, y: 140, fs: 104 },
  ursinho: { x: 36, y: 236, fs: 58 },
  balao: { x: 212, y: 66, fs: 76 },
  bolsa: { x: 204, y: 246, fs: 48 },
  balde: { x: 36, y: 250, fs: 52 },
  bola: { x: 204, y: 336, fs: 54 },
  boia: { x: 120, y: 236, fs: 124 },
  petisco: { x: 36, y: 240, fs: 50 },
};

const comuns = {
  gorro: (cor) => ({ id: 'gorro', nome: 'Gorro', ico: '🧶', temas: ['frio'], css: 'gorro', cor }),
  touca: (cor) => ({ id: 'touca', nome: 'Touca de dormir', ico: '😴', temas: ['dormir'], css: 'touca', cor }),
  chinelo: { id: 'chinelo', nome: 'Chinelo', ico: '🩴', temas: ['praia'], pe: '🩴' },
  meias: { id: 'meias', nome: 'Meias', ico: '🧦', temas: ['dormir'], pe: '🧦' },
  oculos: { id: 'oculos', nome: 'Óculos de sol', ico: '🕶️', temas: ['praia'], e: '🕶️', at: A.oculos },
  guarda: { id: 'guarda', nome: 'Guarda-chuva', ico: '☂️', temas: ['chuva'], e: '☂️', at: A.guarda },
  cachecol: { id: 'cachecol', nome: 'Cachecol', ico: '🧣', temas: ['frio'], e: '🧣', at: A.cachecol },
  mochila: { id: 'mochila', nome: 'Mochila', ico: '🎒', temas: ['escola'], e: '🎒', at: A.mochila },
  ursinho: { id: 'ursinho', nome: 'Ursinho', ico: '🧸', temas: ['dormir'], e: '🧸', at: A.ursinho },
  balde: { id: 'balde', nome: 'Baldinho', ico: '🪣', temas: ['praia'], e: '🪣', at: A.balde },
  capaChuva: (cor, calca) => ({ id: 'capachuva', nome: 'Capa de chuva', ico: '🌧️', temas: ['chuva'], top: { cor, manga: 'longa', longo: true, pad: 'brilho' }, baixo: { tipo: 'calca', cor: calca } }),
};

export const MENINA = {
  roupa: [
    { id: 'vestfesta', nome: 'Vestido de festa', ico: '👗', temas: ['festa'], top: { cor: '#ff6fb5', manga: 'sem' }, baixo: { tipo: 'vestido', cor: '#ff6fb5', pad: 'brilho' } },
    { id: 'saiablusa', nome: 'Saia e blusinha', ico: '👚', temas: ['escola', 'parque'], top: { cor: '#fff1a8', manga: 'curta' }, baixo: { tipo: 'saia', cor: '#8b5cf6', pad: 'xadrez' } },
    { id: 'vestflor', nome: 'Vestido florido', ico: '🌼', temas: ['parque'], top: { cor: '#5cc96b', manga: 'curta' }, baixo: { tipo: 'vestido', cor: '#5cc96b', pad: 'bolinhas' } },
    { id: 'maio', nome: 'Maiô', ico: '🩱', temas: ['praia'], top: { cor: '#16b8c9', manga: 'sem', maio: true, pad: 'bolinhas' } },
    { id: 'casacom', nome: 'Casaco e calça', ico: '🧥', temas: ['frio'], top: { cor: '#e0457b', manga: 'longa', longo: true }, baixo: { tipo: 'calca', cor: '#3b4a8c' } },
    comuns.capaChuva('#ffd21a', '#ff8fc4'),
    { id: 'pijamam', nome: 'Pijama', ico: '🌙', temas: ['dormir'], top: { cor: '#c9b6ff', manga: 'longa', pad: 'bolinhas' }, baixo: { tipo: 'calca', cor: '#c9b6ff', pad: 'bolinhas' } },
  ],
  cabeca: [
    { id: 'laco', nome: 'Laço', ico: '🎀', temas: ['festa', 'escola'], e: '🎀', at: { x: 168, y: 26, fs: 54, rot: 15 } },
    { id: 'tiara', nome: 'Tiara', ico: '👑', temas: ['festa'], e: '👑', at: { x: 120, y: 12, fs: 54 } },
    { id: 'chapeusol', nome: 'Chapéu de sol', ico: '👒', temas: ['praia'], e: '👒', at: { x: 120, y: 18, fs: 116 } },
    { id: 'flor', nome: 'Flor no cabelo', ico: '🌸', temas: ['parque'], e: '🌸', at: { x: 162, y: 30, fs: 46 } },
    comuns.gorro('#ff6fb5'),
    comuns.touca('#a98bff'),
  ],
  pes: [
    { id: 'sapatilha', nome: 'Sapatilha', ico: '🥿', temas: ['festa', 'escola'], pe: '🥿' },
    { id: 'sandalia', nome: 'Sandália', ico: '👡', temas: ['parque'], pe: '👡' },
    comuns.chinelo,
    { id: 'botam', nome: 'Bota', ico: '👢', temas: ['frio', 'chuva'], pe: '👢' },
    comuns.meias,
  ],
  acess: [
    comuns.oculos, comuns.balde, comuns.guarda,
    { id: 'bolsinha', nome: 'Bolsinha', ico: '👛', temas: ['festa', 'parque'], e: '👛', at: A.bolsa },
    comuns.mochila, comuns.cachecol, comuns.ursinho,
  ],
};

export const MENINO = {
  roupa: [
    { id: 'camisetab', nome: 'Camiseta e bermuda', ico: '👕', temas: ['escola', 'parque'], top: { cor: '#2e8bff', manga: 'curta' }, baixo: { tipo: 'short', cor: '#3b4a8c' } },
    { id: 'futebol', nome: 'Uniforme de futebol', ico: '⚽', temas: ['parque'], top: { cor: '#22c55e', manga: 'curta', pad: 'listras' }, baixo: { tipo: 'short', cor: '#ffffff' } },
    { id: 'praiao', nome: 'Regata e bermuda de praia', ico: '🩳', temas: ['praia'], top: { cor: '#9fe6ff', manga: 'sem' }, baixo: { tipo: 'short', cor: '#ff8a1f', pad: 'listras' } },
    { id: 'social', nome: 'Camisa e calça social', ico: '👔', temas: ['festa'], top: { cor: '#ffffff', manga: 'longa', gravata: true }, baixo: { tipo: 'calca', cor: '#2b2f55' } },
    { id: 'casacoo', nome: 'Casaco e calça', ico: '🧥', temas: ['frio'], top: { cor: '#2f7f5f', manga: 'longa', longo: true }, baixo: { tipo: 'calca', cor: '#3b4a8c' } },
    comuns.capaChuva('#ffd21a', '#5b8def'),
    { id: 'pijamao', nome: 'Pijama', ico: '🌙', temas: ['dormir'], top: { cor: '#7fb2ff', manga: 'longa', pad: 'listras' }, baixo: { tipo: 'calca', cor: '#7fb2ff', pad: 'listras' } },
  ],
  cabeca: [
    { id: 'bone', nome: 'Boné', ico: '🧢', temas: ['praia', 'escola', 'parque'], e: '🧢', at: { x: 120, y: 26, fs: 96 } },
    { id: 'cartola', nome: 'Cartola', ico: '🎩', temas: ['festa'], e: '🎩', at: { x: 120, y: -4, fs: 86 } },
    comuns.gorro('#2e8bff'),
    comuns.touca('#4f7bd9'),
  ],
  pes: [
    { id: 'tenis', nome: 'Tênis', ico: '👟', temas: ['escola', 'parque'], pe: '👟' },
    comuns.chinelo,
    { id: 'botao', nome: 'Bota', ico: '🥾', temas: ['frio', 'chuva'], pe: '🥾' },
    { id: 'sapatosocial', nome: 'Sapato social', ico: '👞', temas: ['festa'], pe: '👞' },
    comuns.meias,
  ],
  acess: [
    comuns.oculos, comuns.balde, comuns.guarda,
    { id: 'bola', nome: 'Bola', ico: '⚽', temas: ['parque'], e: '⚽', at: A.bola },
    { id: 'balao', nome: 'Balão', ico: '🎈', temas: ['festa'], e: '🎈', at: A.balao },
    comuns.mochila, comuns.cachecol, comuns.ursinho,
  ],
};

export function BICHO(tipo) {
  return {
    roupa: [
      { id: 'abelha', nome: 'Fantasia de abelha', ico: '🐝', temas: ['festa'], top: { cor: '#ffd21a', manga: 'sem', pad: 'abelha' }, baixo: { tipo: 'short', cor: '#2b2b2b' }, asas: true },
      { id: 'heroi', nome: 'Capa de herói', ico: '⚡', temas: ['festa', 'parque'], top: { cor: '#2e8bff', manga: 'curta' }, baixo: { tipo: 'short', cor: '#ff4d5e' }, capa: '#ff4d5e' },
      { id: 'listrada', nome: 'Camiseta listrada', ico: '👕', temas: ['escola', 'parque'], top: { cor: '#ff8a1f', manga: 'curta', pad: 'listras' }, baixo: { tipo: 'short', cor: '#3b4a8c' } },
      { id: 'praiab', nome: 'Roupinha de praia', ico: '🩳', temas: ['praia'], top: { cor: '#ffe27a', manga: 'sem' }, baixo: { tipo: 'short', cor: '#16b8c9', pad: 'bolinhas' } },
      { id: 'casaquinho', nome: 'Casaquinho', ico: '🧥', temas: ['frio'], top: { cor: '#8b5cf6', manga: 'longa', longo: true }, baixo: { tipo: 'calca', cor: '#3b4a8c' } },
      comuns.capaChuva('#ffd21a', '#5b8def'),
      { id: 'pijamab', nome: 'Pijama', ico: '🌙', temas: ['dormir'], top: { cor: '#9fe3c8', manga: 'longa', pad: 'bolinhas' }, baixo: { tipo: 'calca', cor: '#9fe3c8', pad: 'bolinhas' } },
    ],
    cabeca: [
      { id: 'chapeufesta', nome: 'Chapéu de festa', ico: '🥳', temas: ['festa'], css: 'festa', cor: '#ff6fb5' },
      { id: 'coroa', nome: 'Coroa', ico: '👑', temas: ['festa'], e: '👑', at: { x: 120, y: 4, fs: 58 } },
      { id: 'capelo', nome: 'Capelo', ico: '🎓', temas: ['escola'], e: '🎓', at: { x: 120, y: 2, fs: 80 } },
      { id: 'girassol', nome: 'Girassol', ico: '🌻', temas: ['parque'], e: '🌻', at: { x: 166, y: 22, fs: 50 } },
      comuns.gorro('#ff8a1f'),
      comuns.touca('#4f7bd9'),
    ],
    pes: [
      { id: 'tenisb', nome: 'Tênis', ico: '👟', temas: ['escola', 'parque'], pe: '👟' },
      comuns.chinelo,
      { id: 'botinha', nome: 'Botinhas', ico: '🥾', temas: ['frio', 'chuva'], pe: '🥾' },
      comuns.meias,
    ],
    acess: [
      comuns.oculos,
      { id: 'boia', nome: 'Boia', ico: '🛟', temas: ['praia'], e: '🛟', at: A.boia },
      comuns.guarda, comuns.cachecol, comuns.mochila, comuns.ursinho,
      { id: 'balaob', nome: 'Balão', ico: '🎈', temas: ['festa'], e: '🎈', at: A.balao },
      tipo === 'gato'
        ? { id: 'peixe', nome: 'Peixinho', ico: '🐟', temas: ['parque'], e: '🐟', at: A.petisco }
        : { id: 'osso', nome: 'Ossinho', ico: '🦴', temas: ['parque'], e: '🦴', at: A.petisco },
    ],
  };
}
