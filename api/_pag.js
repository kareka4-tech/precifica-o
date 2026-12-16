// Pagamento por Pix (Mercado Pago). O token fica só na Vercel: MP_ACCESS_TOKEN.
import { randomUUID } from "node:crypto";
import { sql } from "./_db.js";
import { JOGOS, PRECO } from "./catalogo.js";

export const temMP = () => !!process.env.MP_ACCESS_TOKEN;
export async function mp(path, { method = "GET", body, chave } = {}) {
  const r = await fetch(`https://api.mercadopago.com${path}`, {
    method, headers: { authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}`, "content-type": "application/json", ...(chave ? { "x-idempotency-key": chave } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.message || `Mercado Pago ${r.status}`);
  return d;
}

export async function preparaPag() {
  await sql`create table if not exists mj_pagamentos (id text primary key, codigo text not null, tipo text not null, pacote text, valor numeric not null, status text not null default 'pendente', qr text, qr64 text, criado_em timestamptz not null default now(), pago_em timestamptz)`;
  await sql`alter table mj_pagamentos add column if not exists escolha jsonb`;
}

// libera o que foi pago (compra, pacote a mais ou renovação). Idempotente: só aplica uma vez por pagamento.
export async function aplica(pagId) {
  const [g] = await sql`update mj_pagamentos set status = 'aprovado', pago_em = now() where id = ${String(pagId)} and status <> 'aprovado' returning codigo, tipo, pacote, valor, escolha`;
  if (!g) return false;
  if (g.tipo === "compra") {
    await sql`update mj_pedidos set status = 'pago', pago_em = now(), valido_ate = now() + interval '12 months' where codigo = ${g.codigo}`;
  } else if (g.tipo === "pacote") {
    const [p] = await sql`select jogos from mj_pedidos where codigo = ${g.codigo}`;
    const pk = PRECO.pacotes.find((x) => x.id === g.pacote), prontos = JOGOS.filter((j) => j.pronto).map((j) => j.id);
    const jogos = !pk || !pk.jogos ? prontos : [...new Set([...(p?.jogos || []), ...(g.escolha || []).filter((j) => prontos.includes(j)), ...prontos])].slice(0, pk.jogos);
    await sql`update mj_pedidos set jogos = ${JSON.stringify(jogos)}::jsonb, pacote = ${g.pacote}, valor = valor + ${g.valor}, quer = null, status = 'pago', pago_em = now(), valido_ate = greatest(coalesce(valido_ate, now()), now()) + interval '12 months' where codigo = ${g.codigo}`;
  } else if (g.tipo === "renova") {
    await sql`update mj_pedidos set status = 'pago', valor = valor + ${g.valor}, valido_ate = greatest(coalesce(valido_ate, now()), now()) + interval '12 months' where codigo = ${g.codigo}`;
  }
  return true;
}

export async function criaPix({ codigo, tipo, pacote, valor, email, descricao, escolha }) {
  const d = await mp("/v1/payments", {
    method: "POST", chave: randomUUID(),
    body: {
      transaction_amount: Number(Number(valor).toFixed(2)), payment_method_id: "pix", description: descricao,
      external_reference: `${codigo}|${tipo}|${pacote || ""}`,
      notification_url: `${process.env.SITE_URL || "https://meujogofavorito.com"}/api/pix?aviso=1`,
      payer: { email: email || `cliente.${codigo}@meujogofavorito.com` },
      date_of_expiration: new Date(Date.now() + 30 * 6e4 - 3 * 36e5).toISOString().replace("Z", "-03:00"),
    },
  });
  const t = d.point_of_interaction?.transaction_data || {};
  await sql`insert into mj_pagamentos (id, codigo, tipo, pacote, valor, qr, qr64, escolha) values (${String(d.id)}, ${codigo}, ${tipo}, ${pacote || null}, ${valor}, ${t.qr_code || null}, ${t.qr_code_base64 || null}, ${escolha?.length ? JSON.stringify(escolha) : null}::jsonb)`;
  return { id: String(d.id), qr: t.qr_code || "", qr64: t.qr_code_base64 || "", valor };
}

// confere no Mercado Pago (não confia no aviso sozinho) e libera se aprovado
export async function confere(id) {
  const d = await mp(`/v1/payments/${encodeURIComponent(id)}`);
  if (d.status === "approved") { await aplica(id); return "aprovado"; }
  if (["cancelled", "rejected", "expired"].includes(d.status)) await sql`update mj_pagamentos set status = ${d.status} where id = ${String(id)} and status = 'pendente'`;
  return d.status;
}
