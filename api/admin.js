// Painel do dono: lista os jogos vendidos, libera (pago), dá mais dias, bloqueia. Senha: ADMIN_KEY (nas configurações da Vercel).
import { timingSafeEqual } from "node:crypto";
import { randomBytes } from "node:crypto";
import { sql, prepara, json, corpo, limpa, hashSenha } from "./_db.js";

const tent = new Map();
const igual = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const autorizado = (req) => {
  const k = process.env.ADMIN_KEY || "", em = String(process.env.ADMIN_EMAIL || "").toLowerCase();
  const d = String(req.headers["x-admin"] || ""), e = String(req.headers["x-admin-email"] || "").trim().toLowerCase();
  return !!k && igual(d, k) && (!em || e === em);
};

export default async function handler(req, res) {
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0], t = tent.get(ip) || { n: 0, at: Date.now() };
  if (Date.now() - t.at > 15 * 6e4) { t.n = 0; t.at = Date.now(); }
  if (t.n >= 8) return json(res, 429, { erro: "Muitas tentativas. Espere 15 minutos." });
  if (!autorizado(req)) { t.n++; tent.set(ip, t); return json(res, 401, { erro: "E-mail ou senha incorretos." }); }
  if (!sql) return json(res, 503, { erro: "Banco de dados não conectado." });
  try {
    await prepara();
    const b = req.method === "POST" ? await corpo(req) : {};
    const c = limpa(b.codigo, 40);
    if (b.a === "pacote" && c) { // pagou o pacote pedido: libera todos os jogos prontos (ou os do pacote) e renova 1 ano
      const { JOGOS, PRECO } = await import("./catalogo.js");
      const [p] = await sql`select quer, jogos from mj_pedidos where codigo = ${c}`;
      const pk = PRECO.pacotes.find((x) => x.id === p?.quer), prontos = JOGOS.filter((j) => j.pronto).map((j) => j.id);
      const jogos = !pk || !pk.jogos ? prontos : [...new Set([...(p.jogos || []), ...prontos])].slice(0, pk.jogos);
      await sql`update mj_pedidos set jogos = ${JSON.stringify(jogos)}::jsonb, pacote = ${pk?.id || 'todos'}, valor = valor + ${pk?.preco || 0}, quer = null, status = 'pago', pago_em = now(), valido_ate = now() + interval '12 months' where codigo = ${c}`;
    }
    if (b.a === "liberar" && c) await sql`update mj_pedidos set status = 'pago', pago_em = coalesce(pago_em, now()), valido_ate = coalesce(valido_ate, now() + interval '12 months') where codigo = ${c}`;
    else if (b.a === "dias" && c) { const d = Math.max(1, Math.min(730, Number(b.dias) || 30)); await sql`update mj_pedidos set status = 'pago', valido_ate = greatest(coalesce(valido_ate, now()), now()) + make_interval(days => ${d}) where codigo = ${c}`; }
    else if (b.a === "bloquear" && c) await sql`update mj_pedidos set status = 'bloqueado' where codigo = ${c}`;
    else if (b.a === "desbloquear" && c) await sql`update mj_pedidos set status = 'pago' where codigo = ${c}`;
    let novaSenha = "";
    if (b.a === "senha" && c) { // senha provisória para o responsável que esqueceu
      novaSenha = [...randomBytes(6)].map((x) => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
      await sql`update mj_contas set senha = ${hashSenha(novaSenha)} where id = (select conta_id from mj_pedidos where codigo = ${c})`;
    }
    if (b.a === "responder" && Number(b.id)) await sql`update mj_chamados set resposta = ${limpa(b.resposta, 1000)}, status = 'respondido', respondido_em = now() where id = ${Number(b.id)}`;
    if (b.a === "fechar" && Number(b.id)) await sql`update mj_chamados set status = 'fechado' where id = ${Number(b.id)}`;
    const chamados = await sql`select h.id, h.tipo, h.texto, h.resposta, h.status, h.contato, h.criado_em, c.whats, c.email from mj_chamados h left join mj_contas c on c.id = h.conta_id order by (h.status = 'aberto') desc, h.criado_em desc limit 100`;
    const lista = await sql`select p.codigo, p.pacote, p.quer, p.crianca, p.idade, p.jogos, p.responsavel, p.whats, c.email, p.valor, p.status, p.pago_em, p.valido_ate, p.criado_em from mj_pedidos p left join mj_contas c on c.id = p.conta_id order by p.criado_em desc limit 300`;
    const [r] = await sql`select count(*) filter (where status = 'pago' and (valido_ate is null or valido_ate > now()))::int as ativos,
      coalesce(sum(valor) filter (where status = 'pago'), 0)::numeric as total,
      coalesce(sum(valor) filter (where status = 'pago' and pago_em >= date_trunc('month', now())), 0)::numeric as mes,
      coalesce(sum(valor) filter (where status = 'pago' and pago_em >= date_trunc('day', now())), 0)::numeric as hoje,
      count(*) filter (where status = 'aguardando' or quer is not null)::int as aguardando, count(*) filter (where pacote = 'gratis')::int as gratis,
      count(*) filter (where status = 'pago' and valido_ate between now() and now() + interval '30 days')::int as vencendo,
      (select count(*)::int from mj_contas) as contas from mj_pedidos`;
    return json(res, 200, { lista, chamados, resumo: { ...r, abertos: chamados.filter((x) => x.status === "aberto").length }, novaSenha });
  } catch (e) { console.error("admin", e); return json(res, 500, { erro: "Erro no painel." }); }
}
