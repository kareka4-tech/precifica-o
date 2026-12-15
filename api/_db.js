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
    await sql`create table if not exists mj_progresso (codigo text not null, jogo text not null, fase int not null default 1, estrelas jsonb not null default '{}', at timestamptz not null default now(), primary key (codigo, jogo))`;
  })().catch((e) => { pronto = null; throw e; }));
}
export const json = (res, code, obj) => { res.statusCode = code; res.setHeader("content-type", "application/json; charset=utf-8"); res.setHeader("cache-control", "no-store"); res.end(JSON.stringify(obj)); };
export async function corpo(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let t = ""; for await (const c of req) t += c; try { return JSON.parse(t || "{}"); } catch { return {}; }
}
export const limpa = (s, n = 40) => String(s ?? "").replace(/[<>{}\[\]\\]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
