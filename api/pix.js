// Gera o Pix (compra, pacote a mais ou renovação), consulta se caiu e recebe o aviso do Mercado Pago.
import { sql, prepara, json, corpo, limpa } from "./_db.js";
import { PRECO } from "./catalogo.js";
import { temMP, preparaPag, criaPix, confere } from "./_pag.js";

export default async function handler(req, res) {
  try {
    if (!sql) return json(res, 503, { erro: "Site em configuração." });
    await prepara(); await preparaPag();
    const u = new URL(req.url, "http://x");
    if (u.searchParams.get("aviso")) { // webhook do Mercado Pago
      const b = req.method === "POST" ? await corpo(req) : {};
      const id = String(b?.data?.id || u.searchParams.get("data.id") || u.searchParams.get("id") || "");
      if (id && temMP()) await confere(id).catch((e) => console.error("aviso pix", e.message));
      return json(res, 200, { ok: true });
    }
    if (!temMP()) return json(res, 503, { erro: "O Pix ainda não está ligado. Fale com a gente." });
    if (req.method === "GET") { // a tela pergunta se já caiu
      const id = limpa(u.searchParams.get("id"), 40);
      const [g] = await sql`select status, codigo from mj_pagamentos where id = ${id}`;
      if (!g) return json(res, 404, { erro: "Pagamento não encontrado." });
      const st = g.status === "pendente" ? await confere(id).catch(() => "pendente") : g.status;
      return json(res, 200, { status: st, codigo: g.codigo });
    }
    const b = await corpo(req), codigo = limpa(b.codigo, 40);
    const [p] = await sql`select p.codigo, p.crianca, p.valor, p.status, p.pacote, c.email from mj_pedidos p left join mj_contas c on c.id = p.conta_id where p.codigo = ${codigo}`;
    if (!p) return json(res, 404, { erro: "Jogo não encontrado." });
    let tipo = "compra", pacote = p.pacote, valor = Number(p.valor), desc = `Jogos da ${p.crianca} - Meu Jogo Favorito`;
    if (b.pacote) { const pk = PRECO.pacotes.find((x) => x.id === b.pacote); if (!pk) return json(res, 400, { erro: "Escolha o pacote." }); tipo = "pacote"; pacote = pk.id; valor = pk.preco; desc = `${pk.nome} - ${p.crianca}`; }
    else if (b.renovar) { const pk = PRECO.pacotes.find((x) => x.id === p.pacote) || PRECO.pacotes.find((x) => !x.jogos); tipo = "renova"; pacote = pk.id; valor = pk.preco; desc = `Renovação 6 meses - ${p.crianca}`; }
    else if (p.status === "pago") return json(res, 400, { erro: "Este jogo já está pago." });
    const escolha = Array.isArray(b.escolha) ? [...new Set(b.escolha.map(String))].slice(0, 30) : [];
    if (!(valor > 0)) return json(res, 400, { erro: "Valor inválido." });
    // reaproveita um Pix pendente igual dos últimos 25 min
    const [ja] = await sql`select id, qr, qr64, valor from mj_pagamentos where codigo = ${codigo} and tipo = ${tipo} and coalesce(pacote, '') = ${pacote || ""} and status = 'pendente' and criado_em > now() - interval '25 minutes' order by criado_em desc limit 1`;
    if (ja && escolha.length) await sql`update mj_pagamentos set escolha = ${JSON.stringify(escolha)}::jsonb where id = ${ja.id} and status = 'pendente'`;
    if (ja) return json(res, 200, { id: ja.id, qr: ja.qr, qr64: ja.qr64, valor: Number(ja.valor) });
    return json(res, 200, await criaPix({ codigo, tipo, pacote, valor, email: p.email, descricao: desc, escolha }));
  } catch (e) { console.error("pix", e); return json(res, 500, { erro: "Não consegui gerar o Pix agora. Tente de novo." }); }
}
