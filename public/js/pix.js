// Janela do Pix: gera o QR, mostra o copia-e-cola e libera sozinho quando o pagamento cai.
const brl = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export async function pagarPix({ codigo, pacote, renovar, escolha, titulo = 'Pagar com Pix', onPago }) {
  const box = document.createElement('div'); box.className = 'pix-fundo';
  box.innerHTML = `<div class="pix" role="dialog" aria-modal="true" aria-label="${titulo}"><h3>${titulo}</h3><p class="pix-st">Gerando o Pix…</p></div>`;
  document.body.appendChild(box);
  const el = box.querySelector('.pix');
  let vivo = true; const fecha = () => { vivo = false; box.remove(); };
  try {
    const r = await fetch('/api/pix', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ codigo, pacote, renovar, escolha }) });
    const d = await r.json(); if (!r.ok) throw new Error(d.erro || 'Não consegui gerar o Pix.');
    el.innerHTML = `<h3>${titulo}</h3><p class="pix-v">${brl(d.valor)}</p>
      ${d.qr64 ? `<img class="pix-qr" alt="QR Code do Pix" src="data:image/png;base64,${d.qr64}">` : ''}
      <p><small>Abra o app do banco, escolha Pix e leia o QR Code. Ou copie o código:</small></p>
      <textarea class="pix-cc" readonly>${d.qr}</textarea>
      <div class="cta" style="justify-content:center"><button class="btn sol" id="pix-cp">Copiar código Pix</button><button class="btn sm" id="pix-x">Fechar</button></div>
      <p class="pix-st">⏳ Esperando o pagamento… assim que cair, libera sozinho.</p>`;
    el.querySelector('#pix-x').onclick = fecha;
    el.querySelector('#pix-cp').onclick = (e) => { navigator.clipboard?.writeText(d.qr).then(() => (e.target.textContent = 'Copiado! ✔'), () => el.querySelector('.pix-cc').select()); };
    for (let i = 0; i < 225 && vivo; i++) { // ~15 minutos
      await new Promise((ok) => setTimeout(ok, 4000));
      const s = await fetch(`/api/pix?id=${encodeURIComponent(d.id)}`).then((x) => x.json()).catch(() => ({}));
      if (s.status === 'aprovado') { el.innerHTML = `<h3>Pagamento confirmado! 🎉</h3><p>Tudo liberado.</p>`; setTimeout(() => { fecha(); onPago?.(); }, 1400); return; }
      if (['cancelled', 'rejected', 'expired'].includes(s.status)) { el.querySelector('.pix-st').textContent = 'Este Pix expirou. Feche e gere outro.'; return; }
    }
  } catch (e) { el.innerHTML = `<h3>${titulo}</h3><p class="erro">${e.message}</p><button class="btn sm" id="pix-x">Fechar</button>`; el.querySelector('#pix-x').onclick = fecha; }
}
