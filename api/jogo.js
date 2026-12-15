// Configuração do jogo da criança (abre pelo link /j/codigo). Só nome, idade, família e jogos — nada além.
import { sql, prepara, json, corpo, limpa } from "./_db.js";
import { JOGOS, PRECO } from "./catalogo.js";
const MES = 30 * 864e5;

export default async function handler(req, res) {
  try {
    await prepara();
    const u = new URL(req.url, "http://x"), c = limpa(u.searchParams.get("c"), 40);
    if (!c) return json(res, 404, { erro: "Link inválido." });
    if (!sql) return json(res, 503, { erro: "Site em configuração." });
    const [p] = await sql`select codigo, crianca, idade, sexo, familia, jogos, status, valido_ate, pacote, quer, trocado_em from mj_pedidos where codigo = ${c}`;
    if (!p) return json(res, 404, { erro: "Este link não existe. Confira se copiou certinho." });
    if (p.status === "bloqueado") return json(res, 403, { status: "bloqueado", erro: "Este jogo está pausado. Fale com a gente no WhatsApp." });
    if (p.status !== "pago") return json(res, 402, { status: p.status, erro: "O jogo ainda está esperando o pagamento." });
    if (p.valido_ate && new Date(p.valido_ate) < new Date()) return json(res, 410, { status: "vencido", crianca: p.crianca, erro: "O prazo deste jogo terminou. Renove para continuar brincando." });
    if (req.method === "POST") { // guarda a fase onde a criança parou
      const b = await corpo(req);
      if (b.a === "trocar") { // pacote de 5 ou 10: troca jogos 1 vez por mês
        const pk = PRECO.pacotes.find((x) => x.id === p.pacote);
        if (!pk?.jogos) return json(res, 400, { erro: "A troca de jogos é para os pacotes de 5 e de 10 jogos." });
        if (p.trocado_em && Date.now() - new Date(p.trocado_em) < MES) return json(res, 429, { erro: `Você já trocou este mês. Próxima troca em ${new Date(new Date(p.trocado_em).getTime() + MES).toLocaleDateString("pt-BR")}.` });
        const tem = new Set(p.jogos || []), prontos = new Set(JOGOS.filter((j) => j.pronto).map((j) => j.id));
        const tira = [...new Set((b.tira || []).map(String))].filter((j) => tem.has(j)), poe = [...new Set((b.poe || []).map(String))].filter((j) => prontos.has(j) && !tem.has(j));
        if (!tira.length || tira.length !== poe.length) return json(res, 400, { erro: "Escolha a mesma quantidade de jogos para sair e para entrar." });
        const novos = [...(p.jogos || []).filter((j) => !tira.includes(j)), ...poe];
        await sql`update mj_pedidos set jogos = ${JSON.stringify(novos)}::jsonb, trocado_em = now() where codigo = ${c}`;
        return json(res, 200, { ok: true, jogos: novos });
      }
      const jogo = limpa(b.jogo, 20), fase = Math.max(1, Math.min(999, Number(b.fase) || 1));
      if (jogo) await sql`insert into mj_progresso (codigo, jogo, fase, at) values (${c}, ${jogo}, ${fase}, now()) on conflict (codigo, jogo) do update set fase = greatest(mj_progresso.fase, excluded.fase), at = now()`;
      return json(res, 200, { ok: true });
    }
    const pr = await sql`select jogo, fase from mj_progresso where codigo = ${c}`;
    return json(res, 200, { codigo: p.codigo, crianca: p.crianca, idade: p.idade, sexo: p.sexo, familia: p.familia, jogos: p.jogos, validoAte: p.valido_ate, gratis: p.pacote === 'gratis', pacote: p.pacote, quer: p.quer, trocaEm: p.trocado_em ? new Date(new Date(p.trocado_em).getTime() + MES).toISOString() : null, progresso: Object.fromEntries(pr.map((r) => [r.jogo, r.fase])) });
  } catch (e) { console.error("jogo", e); return json(res, 500, { erro: "Não consegui abrir agora. Tente de novo." }); }
}
