// Meu Jogo Favorito — banco (Neon). Sem DATABASE_URL o site roda em modo de teste (sem gravar).
import { neon } from "@neondatabase/serverless";
export const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
let pronto = null;
export function prepara() {
  if (!sql) return Promise.resolve();
  return (pronto ||= (async () => {
    await sql`create table if not exists mj_pedidos (
      codigo text primary key,
      crianca text not null,
      idade int not null,
      familia jsonb not null default '[]',
      jogos jsonb not null default '[]',
      responsavel text,
      whats text,
      valor numeric not null default 0,
      status text not null default 'aguardando',
      pago_em timestamptz,
      valido_ate timestamptz,
      criado_em timestamptz not null default now(),
      obs text
    )`;
    await sql`create table if not exists mj_contas (id serial primary key, whats text unique, email text, senha text not null, criado_em timestamptz not null default now())`;
    await sql`alter table mj_pedidos add column if not exists conta_id int`;
    await sql`alter table mj_pedidos add column if not exists pacote text`;
    await sql`alter table mj_pedidos add column if not exists sexo text`;
    await sql`alter table mj_pedidos add column if not exists trocado_em timestamptz`; // última troca de jogos (1 por mês)
    await sql`alter table mj_pedidos add column if not exists quer text`; // pacote que o responsável pediu para liberar (upgrade)
    await sql`create unique index if not exists mj_contas_email on mj_contas (lower(email)) where email is not null`;
    await sql`create table if not exists mj_chamados (id serial primary key, conta_id int, contato text, tipo text not null default 'ajuda', texto text not null, resposta text, status text not null default 'aberto', criado_em timestamptz not null default now(), respondido_em timestamptz)`;
    await sql`create table if not exists mj_progresso (codigo text not null, jogo text not null, fase int not null default 1, estrelas jsonb not null default '{}', at timestamptz not null default now(), primary key (codigo, jogo))`;
  })().catch((e) => { pronto = null; throw e; }));
}
export const json = (res, code, obj) => { res.statusCode = code; res.setHeader("content-type", "application/json; charset=utf-8"); res.setHeader("cache-control", "no-store"); res.end(JSON.stringify(obj)); };
export async function corpo(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let t = ""; for await (const c of req) t += c; try { return JSON.parse(t || "{}"); } catch { return {}; }
}
export const limpa = (s, n = 40) => String(s ?? "").replace(/[<>{}\[\]\\]/g, "").replace(/\s+/g, " ").trim().slice(0, n);

import { scryptSync, randomBytes as rb, timingSafeEqual as tse } from "node:crypto";
export const hashSenha = (s) => { const sal = rb(16); return `${sal.toString("hex")}:${scryptSync(String(s), sal, 32).toString("hex")}`; };
export const confere = (s, h) => { try { const [sal, hx] = String(h).split(":"); const a = scryptSync(String(s), Buffer.from(sal, "hex"), 32), b = Buffer.from(hx, "hex"); return a.length === b.length && tse(a, b); } catch { return false; } };
export const soNum = (s) => String(s || "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
