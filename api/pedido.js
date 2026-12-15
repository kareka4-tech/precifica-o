// Cria o jogo da criança (pedido) e consulta o status do pagamento.
import { randomBytes } from "node:crypto";
import { sql, prepara, json, corpo, limpa, hashSenha, confere, soNum } from "./_db.js";
import { JOGOS, valorDe } from "./catalogo.js";

const slug = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 20) || "jogo";
const cod = () => [...randomBytes(4)].map((b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");

export default async function handler(req, res) {
  try {
    await prepara();
    if (req.method === "GET") {
      const c = limpa(new URL(req.url, "http://x").searchParams.get("c"), 40);
      if (!sql || !c) return json(res, 404, { erro: "Pedido não encontrado." });
      const [p] = await sql`select codigo, status, valor from mj_pedidos where codigo = ${c}`;
      return p ? json(res, 200, p) : json(res, 404, { erro: "Pedido não encontrado." });
    }
    if (req.method !== "POST") return json(res, 405, { erro: "Método não aceito." });
    const b = await corpo(req);
    const sexo = b.sexo === 'menino' ? 'menino' : b.sexo === 'menina' ? 'menina' : '', crianca = limpa(b.crianca, 24), idade = Math.max(2, Math.min(14, Number(b.idade) || 0));
    const ok = new Set(JOGOS.filter((j) => j.pronto).map((j) => j.id));
    const jogos = [...new Set((Array.isArray(b.jogos) ? b.jogos : []).map(String))].filter((j) => ok.has(j)).slice(0, 20);
    const familia = (Array.isArray(b.familia) ? b.familia : []).map((f) => ({ quem: limpa(f?.quem, 20), nome: limpa(f?.nome, 24) })).filter((f) => f.nome).slice(0, 10);
    const responsavel = limpa(b.responsavel, 60), whats = soNum(b.whats), email = limpa(b.email, 80).toLowerCase(), senha = String(b.senha || ""), pacote = limpa(b.pacote, 10);
    const falta = [];
    if (!crianca) falta.push("o nome da criança");
    if (!Number(b.idade)) falta.push("a idade");
    if (!sexo) falta.push("se é menino ou menina");
    if (!jogos.length) falta.push("pelo menos um jogo");
    if (!responsavel) falta.push("o seu nome");
    if (whats.length < 10) falta.push("o WhatsApp com DDD");
    if (senha.length < 6) falta.push("uma senha de pelo menos 6 letras ou números");
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) falta.push("um e-mail válido (ou deixe em branco)");
    if (falta.length) return json(res, 400, { erro: `Falta preencher: ${falta.join(", ")}.` });
    const valor = valorDe(jogos.length, pacote);
    if (!sql) return json(res, 200, { codigo: `${slug(crianca)}-teste`, valor, status: "teste", aviso: "Site em modo de teste: o pedido não foi gravado." });
    // conta do responsável (WhatsApp + senha): reaproveita se já existir
    let [conta] = await sql`select id, senha from mj_contas where whats = ${whats}`;
    if (conta && !confere(senha, conta.senha)) return json(res, 409, { erro: "Este WhatsApp já tem cadastro com outra senha. Use a mesma senha de antes ou toque em \"Esqueci a senha\"." });
    if (!conta) [conta] = await sql`insert into mj_contas (whats, email, senha) values (${whats}, ${email || null}, ${hashSenha(senha)}) returning id`;
    else if (email) await sql`update mj_contas set email = coalesce(email, ${email}) where id = ${conta.id}`;
    let codigo = "";
    for (let i = 0; i < 5 && !codigo; i++) {
      const c = `${slug(crianca)}-${cod()}`;
      const r = await sql`insert into mj_pedidos (codigo, crianca, idade, sexo, familia, jogos, responsavel, whats, valor, conta_id, pacote) values (${c}, ${crianca}, ${idade}, ${sexo}, ${JSON.stringify(familia)}::jsonb, ${JSON.stringify(jogos)}::jsonb, ${responsavel}, ${whats}, ${valor}, ${conta.id}, ${pacote || null}) on conflict do nothing returning codigo`;
      if (r.length) codigo = c;
    }
    if (!codigo) return json(res, 500, { erro: "Não consegui criar agora. Tente de novo." });
    return json(res, 200, { codigo, valor, status: "aguardando" });
  } catch (e) { console.error("pedido", e); return json(res, 500, { erro: "Não consegui criar agora. Tente de novo." }); }
}
