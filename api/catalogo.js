// Jogos à venda (mostruário). Preço por jogo e pacotes.
export const JOGOS = [
  { id: "garrafinhas", nome: "Garrafinhas Coloridas", idade: "3+", aprende: "Cores e raciocínio", desc: "Separe as cores nas garrafinhas. Fica mais difícil conforme a idade.", pronto: true },
  { id: "memoria", nome: "Jogo da Memória", idade: "3+", aprende: "Memória e atenção", desc: "Vire as cartas e ache os pares antes do tempo acabar.", pronto: true },
  { id: "prateleiras", nome: "Prateleiras de Doces", idade: "5+", aprende: "Organização e lógica", desc: "Arrume os doces iguais nas prateleiras certas.", pronto: true },
  { id: "combina3", nome: "Combina 3", idade: "5+", aprende: "Estratégia e cores", desc: "Junte 3 iguais, faça combos e bata a meta da fase.", pronto: true },
  { id: "pintamundo", nome: "Pinta Mundo", idade: "6+", aprende: "Coordenação e reflexo", desc: "Corra pelo mapa e pinte mais chão que os robôs.", pronto: true },
  { id: "kpop", nome: "Palco Estrela", idade: "6+", aprende: "Ritmo e concentração", desc: "Toque no ritmo da música e brilhe no palco.", pronto: true },
  { id: "oeste", nome: "Velho Oeste", idade: "7+", aprende: "Reflexo e tempo", desc: "Pule, laçe e acerte os alvos na aventura do oeste.", pronto: true },
  { id: "cacapalavras", nome: "Caça-palavras", idade: "7+", aprende: "Leitura e letras", desc: "Ache as palavras escondidas no quadro.", pronto: true },
  { id: "engarrafamento", nome: "Engarrafamento", idade: "8+", aprende: "Planejamento", desc: "Tire os carros do estacionamento na ordem certa.", pronto: true },
  { id: "baloes", nome: "Estoura Balões", idade: "2+", aprende: "Cores e números", desc: "Toque nos balões e aprenda cores e números.", pronto: true },
  { id: "contar", nome: "Contar 1, 2, 3", idade: "2+", aprende: "Números", desc: "Conte os bichinhos e toque no número certo.", pronto: true },
  { id: "formas", nome: "Cores e Formas", idade: "2+", aprende: "Cores e formas", desc: "Encaixe cada forma no lugar da mesma cor.", pronto: true },
  { id: "vestir", nome: "Hora de Vestir", idade: "2+", aprende: "Criatividade e rotina", desc: "Monte o look certo para cada passeio, com roupas de menino ou de menina.", pronto: true },
  { id: "letras", nome: "Primeiras Letras", idade: "4+", aprende: "Letras e nome", desc: "Monte o próprio nome e o da família letra por letra.", pronto: true },
  { id: "quebracabeca", nome: "Quebra-cabeça", idade: "4+", aprende: "Percepção", desc: "Monte figuras peça por peça.", pronto: true },
  { id: "labirinto", nome: "Labirinto", idade: "5+", aprende: "Orientação", desc: "Leve o personagem até a saída.", pronto: true },
  { id: "velha", nome: "Jogo da Velha", idade: "5+", aprende: "Estratégia", desc: "Desafie a mamãe ou o papai (o computador joga por eles).", pronto: true },
  { id: "cobrinha", nome: "Cobrinha", idade: "7+", aprende: "Reflexo", desc: "Coma as frutas e cresça sem bater.", pronto: true },
  { id: "frutas2048", nome: "2048 de Frutas", idade: "8+", aprende: "Matemática", desc: "Junte frutas iguais até a fruta dourada.", pronto: true },
  { id: "corrida", nome: "Corrida Infinita", idade: "5+", aprende: "Reflexo e números", desc: "Corra, pule e pegue as estrelas certas sem parar.", pronto: true },
  { id: "pista", nome: "Corrida na Pista", idade: "4+", aprende: "Reflexo e lateralidade", desc: "Escolha quem corre (você, a mamãe, o papai...), desvie para a esquerda e a direita e pule os obstáculos. Muitas fases!", pronto: true },
  { id: "ingles", nome: "Inglês Divertido", idade: "4+", aprende: "Inglês: cores, números, animais", desc: "Aprenda as primeiras palavras em inglês ouvindo e tocando.", pronto: true },
];
// Preços (dono, 17/12/2026): grátis (1 jogo), pacote baratinho de 5 jogos e todos os jogos com atualizações. Validade: 1 ano.
// p10 saiu da vitrine (oculto) e fica só para quem já tinha comprado.
export const MESES = 12;
export const PRECO = { avulso: 0.99, pacotes: [
  { id: "p5", nome: "Pacote 5 jogos", jogos: 5, preco: 2.9, sub: "você escolhe os 5 jogos" },
  { id: "p10", nome: "Pacote 10 jogos", jogos: 10, preco: 3.9, oculto: true },
  { id: "todos", nome: "Todos os jogos", jogos: 0, preco: 4.9, dest: true, sub: "e todos os jogos novos que chegarem" },
] };
export function valorDe(n, pacote) {
  const p = PRECO.pacotes.find((x) => x.id === pacote);
  if (p && (!p.jogos || n <= p.jogos)) return p.preco;
  const ps = PRECO.pacotes.filter((x) => x.jogos && !x.oculto && n <= x.jogos).sort((a, b) => a.preco - b.preco)[0];
  return Math.min(Math.round(n * PRECO.avulso * 100) / 100, ps ? ps.preco : Infinity, PRECO.pacotes.find((x) => !x.jogos).preco);
}
export default function handler(req, res) {
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "public, max-age=300");
  res.end(JSON.stringify({ jogos: JOGOS, preco: PRECO, meses: MESES }));
}
