// Painel do dono: lista os jogos vendidos, libera (pago), dá mais dias, bloqueia. Senha: ADMIN_KEY (nas configurações da Vercel).
import { timingSafeEqual } from "node:crypto";
import { sql, prepara, json, corpo, limpa } from "./_db.js";

const autorizado = (req) => {
  const k = process.env.ADMIN_KEY || "", d = String(req.headers["x-admin"] || "");
  if (!k || d.length !== k.length) return false;
  return timingSafeEqual(Buffer.from(d), Buffer.from(k));
};

export default async function handler(req, res) {
  if (!autorizado(req)) return json(res, 401, { erro: "Senha incorreta." });
  if (!sql) return json(res, 503, { erro: "Banco de dados não conectado." });
  try {
    await prepara();
    const b = req.method === "POST" ? await corpo(req) : {};
    const c = limpa(b.codigo, 40);
    if (b.a === "liberar" && c) await sql`update mj_pedidos set status = 'pago', pago_em = coalesce(pago_em, now()), valido_ate = coalesce(valido_ate, now() + interval '1 year') where codigo = ${c}`;
    else if (b.a === "dias" && c) { const d = Math.max(1, Math.min(730, Number(b.dias) || 30)); await sql`update mj_pedidos set status = 'pago', valido_ate = greatest(coalesce(valido_ate, now()), now()) + make_interval(days => ${d}) where codigo = ${c}`; }
    else if (b.a === "bloquear" && c) await sql`update mj_pedidos set status = 'bloqueado' where codigo = ${c}`;
    else if (b.a === "desbloquear" && c) await sql`update mj_pedidos set status = 'pago' where codigo = ${c}`;
    const lista = await sql`select codigo, crianca, idade, jogos, responsavel, whats, valor, status, pago_em, valido_ate, criado_em from mj_pedidos order by criado_em desc limit 300`;
    const [t] = await sql`select count(*) filter (where status = 'pago' and (valido_ate is null or valido_ate > now()))::int as ativos, coalesce(sum(valor) filter (where status = 'pago'), 0)::numeric as total, count(*) filter (where status = 'aguardando')::int as aguardando from mj_pedidos`;
    return json(res, 200, { lista, resumo: t });
  } catch (e) { console.error("admin", e); return json(res, 500, { erro: "Erro no painel." }); }
}
