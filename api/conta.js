// Meus jogos: o responsável entra com WhatsApp (ou e-mail) + senha e vê os links dos filhos.
import { sql, prepara, json, corpo, limpa, confere, soNum } from "./_db.js";
const tentativas = new Map(); // freio simples contra chute de senha (por instância)
export default async function handler(req, res) {
  if (req.method !== "POST") return json(res, 405, { erro: "Método não aceito." });
  if (!sql) return json(res, 503, { erro: "Site em configuração." });
  try {
    await prepara();
    const b = await corpo(req), login = String(b.login || "").trim(), senha = String(b.senha || "");
    if (b.a === "esqueci") { // abre um chamado para o dono mandar uma senha nova
      const contato = limpa(login, 80);
      if (contato.replace(/\D/g, "").length < 10 && !contato.includes("@")) return json(res, 400, { erro: "Digite o WhatsApp com DDD ou o e-mail do cadastro." });
      const [c] = contato.includes("@") ? await sql`select id from mj_contas where email = ${contato.toLowerCase()}` : await sql`select id from mj_contas where whats = ${soNum(contato)}`;
      await sql`insert into mj_chamados (conta_id, contato, tipo, texto) values (${c?.id || null}, ${contato}, 'senha', 'Esqueci a senha')`;
      return json(res, 200, { ok: true });
    }
    const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0], t = tentativas.get(ip) || { n: 0, at: Date.now() };
    if (Date.now() - t.at > 15 * 6e4) { t.n = 0; t.at = Date.now(); }
    if (t.n >= 10) return json(res, 429, { erro: "Muitas tentativas. Espere 15 minutos." });
    const email = login.includes("@") ? limpa(login, 80).toLowerCase() : "", whats = email ? "" : soNum(login);
    const [c] = email ? await sql`select id, senha from mj_contas where email = ${email}` : await sql`select id, senha from mj_contas where whats = ${whats}`;
    if (!c || !confere(senha, c.senha)) { t.n++; tentativas.set(ip, t); return json(res, 401, { erro: "WhatsApp/e-mail ou senha não conferem." }); }
    if (b.a === "chamado") {
      const texto = limpa(b.texto, 1000);
      if (texto.length < 5) return json(res, 400, { erro: "Escreva o que aconteceu." });
      await sql`insert into mj_chamados (conta_id, texto) values (${c.id}, ${texto})`;
    }
    if (b.a === "familia" || b.a === "editar") { // o responsável edita tudo: nome, idade, menino/menina e família
      const fam = (Array.isArray(b.familia) ? b.familia : []).map((f) => ({ quem: limpa(f?.quem, 20), nome: limpa(f?.nome, 24) })).filter((f) => f.nome).slice(0, 10);
      const nome = limpa(b.crianca, 24), idade = Math.max(2, Math.min(14, Number(b.idade) || 0)), sexo = ["menino", "menina"].includes(b.sexo) ? b.sexo : null;
      await sql`update mj_pedidos set familia = ${JSON.stringify(fam)}::jsonb, crianca = coalesce(nullif(${nome}, ''), crianca), idade = case when ${Number(b.idade) || 0} > 0 then ${idade} else idade end, sexo = coalesce(${sexo}, sexo) where codigo = ${limpa(b.codigo, 40)} and conta_id = ${c.id}`;
    }
    const chamados = await sql`select id, texto, resposta, status, criado_em from mj_chamados where conta_id = ${c.id} and tipo = 'ajuda' order by criado_em desc limit 20`;
    const lista = await sql`select codigo, crianca, idade, sexo, familia, jogos, pacote, status, valor, valido_ate, criado_em from mj_pedidos where conta_id = ${c.id} order by criado_em desc`;
    return json(res, 200, { lista, chamados });
  } catch (e) { console.error("conta", e); return json(res, 500, { erro: "Não consegui entrar agora. Tente de novo." }); }
}
