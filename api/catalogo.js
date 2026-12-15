// Jogos à venda (mostruário). Preço por jogo e pacotes.
export const JOGOS = [
  { id: "garrafinhas", nome: "Garrafinhas Coloridas", idade: "3+", desc: "Separe as cores nas garrafinhas. Fica mais difícil conforme a idade.", pronto: true },
  { id: "memoria", nome: "Jogo da Memória", idade: "3+", desc: "Vire as cartas e ache os pares.", pronto: false },
  { id: "combina3", nome: "Combina 3", idade: "5+", desc: "Junte 3 iguais e faça pontos.", pronto: false },
  { id: "cacapalavras", nome: "Caça-palavras", idade: "7+", desc: "Ache as palavras escondidas, com o nome da família.", pronto: false },
  { id: "baloes", nome: "Estoura Balões", idade: "2+", desc: "Toque nos balões e aprenda cores e números.", pronto: false },
  { id: "plataforma", nome: "Aventura de Plataforma", idade: "6+", desc: "Corra, pule e salve a família.", pronto: false },
];
export const PRECO = { avulso: 19.9, pacotes: [{ id: "p5", jogos: 5, preco: 79.9 }, { id: "p10", jogos: 10, preco: 139.9 }] };
export function valorDe(n) {
  const p = [...PRECO.pacotes].reverse().find((x) => n >= x.jogos);
  if (!p) return Math.round(n * PRECO.avulso * 100) / 100;
  return Math.round((p.preco + (n - p.jogos) * PRECO.avulso) * 100) / 100;
}
export default function handler(req, res) {
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "public, max-age=300");
  res.end(JSON.stringify({ jogos: JOGOS, preco: PRECO }));
}
