// Cenas do quebra-cabeça, desenhadas em canvas (sem imagens externas).
// Cada cena tem céu, chão e objetos espalhados para que cada peça seja diferente.
export const CENAS = [
  { id: 'parque', nome: 'Parque', g: 'o' },
  { id: 'praia', nome: 'Praia', g: 'a' },
  { id: 'fazenda', nome: 'Fazenda', g: 'a' },
  { id: 'festa', nome: 'Festa', g: 'a' },
  { id: 'espaco', nome: 'Espaço', g: 'o' },
  { id: 'jardim', nome: 'Jardim', g: 'o' },
  { id: 'mar', nome: 'Fundo do Mar', g: 'o' },
];
const FIG = { mamae: '👩', mae: '👩', papai: '👨', pai: '👨', vovo: '👵', avo: '👵', tia: '👩‍🦰', tio: '🧔', irma: '👧', irmao: '👦', prima: '👧', primo: '👦' };
const tira = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const figDe = (f) => (/ô/i.test(f.quem || '') && /^(vov|av)/i.test(tira(f.quem)) ? '👴' : FIG[tira(f.quem)] || '🙂');

function emo(g, e, x, y, s) { g.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, x, y); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function grad(g, S, a, b, y0 = 0, y1 = S) { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, a); l.addColorStop(1, b); return l; }
function nuvem(g, x, y, k) { g.fillStyle = '#ffffffee'; [[0, 0, 26], [24, -10, 30], [52, 0, 24], [26, 8, 26]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx * k, y + dy * k, r * k, 0, 7); g.fill(); }); }
function placa(g, S, txt) {
  g.font = `900 ${Math.round(S * 0.075)}px "Lilita One","Baloo 2",system-ui,sans-serif`;
  const w = Math.min(S * 0.9, g.measureText(txt).width + S * 0.08), h = S * 0.12, x = (S - w) / 2, y = S * 0.035;
  g.fillStyle = '#00000022'; rr(g, x, y + 6, w, h, h / 2); g.fill();
  g.fillStyle = '#fff'; rr(g, x, y, w, h, h / 2); g.fill();
  g.lineWidth = 6; g.strokeStyle = '#ff5c8a'; g.stroke();
  g.fillStyle = '#7c4dff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = S * 0.075; while (g.measureText(txt).width > w - S * 0.05 && fs > 20) { fs -= 2; g.font = `900 ${fs}px "Lilita One","Baloo 2",system-ui,sans-serif`; }
  g.fillText(txt, S / 2, y + h / 2 + 2);
}
function pessoa(g, S, e, nome, x, y, cor) {
  emo(g, e, x, y, S * 0.11);
  if (!nome) return;
  g.font = `800 ${Math.round(S * 0.032)}px "Nunito",system-ui,sans-serif`;
  const w = g.measureText(nome).width + 18, h = S * 0.05;
  g.fillStyle = cor; rr(g, x - w / 2, y + S * 0.06, w, h, 10); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nome, x, y + S * 0.06 + h / 2 + 1);
}
// família (com a criança no meio) numa linha embaixo
function familia(g, S, C, fam, y) {
  const gente = [{ e: C.sexo === 'menino' ? '👦' : C.sexo === 'menina' ? '👧' : '🧒', n: C.crianca }].concat(fam.slice(0, 3).map((f) => ({ e: figDe(f), n: `${f.quem || ''} ${f.nome}`.trim() })));
  const cores = ['#ff5c8a', '#2ea8ff', '#16a37a', '#ff8a1a'];
  gente.forEach((p, i) => { const x = S * (0.15 + (0.7 * (i + 0.5)) / gente.length); pessoa(g, S, p.e, p.n, x, y + (i % 2) * S * 0.03, cores[i % 4]); });
}
export function desenhaCena(g, S, cena, C, fam, r, titulo) {
  const k = S / 720;
  const R = (a, b) => a + r() * (b - a);
  switch (cena.id) {
    case 'parque': {
      g.fillStyle = grad(g, S, '#7cc8ff', '#d8f1ff', 0, S * 0.6); g.fillRect(0, 0, S, S);
      g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(S * 0.86, S * 0.25, 50 * k, 0, 7); g.fill();
      nuvem(g, S * 0.08, S * 0.27, k); nuvem(g, S * 0.55, S * 0.2, k * 0.8);
      g.fillStyle = '#7ed36b'; g.beginPath(); g.ellipse(S * 0.25, S * 0.62, S * 0.5, S * 0.16, 0, 0, 7); g.fill();
      g.fillStyle = '#5cbf4a'; g.beginPath(); g.ellipse(S * 0.85, S * 0.64, S * 0.45, S * 0.14, 0, 0, 7); g.fill();
      g.fillStyle = grad(g, S, '#58c13d', '#2f8f2a', S * 0.62, S); g.fillRect(0, S * 0.62, S, S * 0.38);
      g.fillStyle = '#e8c48a'; g.beginPath(); g.moveTo(S * 0.4, S); g.quadraticCurveTo(S * 0.5, S * 0.75, S * 0.62, S * 0.62); g.lineTo(S * 0.68, S * 0.62); g.quadraticCurveTo(S * 0.62, S * 0.8, S * 0.62, S); g.fill();
      emo(g, '🌳', S * 0.12, S * 0.5, 120 * k); emo(g, '🌳', S * 0.9, S * 0.52, 100 * k); emo(g, '🛝', S * 0.32, S * 0.58, 90 * k);
      emo(g, '🎈', S * 0.7, S * 0.42, 60 * k); emo(g, '🐕', S * 0.82, S * 0.72, 60 * k); emo(g, '🌼', S * 0.06, S * 0.95, 40 * k); emo(g, '🦋', S * 0.45, S * 0.35, 46 * k);
      break;
    }
    case 'praia': {
      g.fillStyle = grad(g, S, '#ffb36b', '#ffe6a8', 0, S * 0.5); g.fillRect(0, 0, S, S);
      g.fillStyle = '#fff3a0'; g.beginPath(); g.arc(S * 0.5, S * 0.47, 70 * k, 0, 7); g.fill();
      g.fillStyle = grad(g, S, '#2ea8ff', '#1366c9', S * 0.45, S * 0.66); g.fillRect(0, S * 0.45, S, S * 0.22);
      g.strokeStyle = '#ffffffaa'; g.lineWidth = 4 * k; for (let i = 0; i < 6; i++) { g.beginPath(); const y = S * (0.5 + i * 0.03); g.moveTo(R(0, S * 0.4), y); g.lineTo(R(S * 0.5, S), y); g.stroke(); }
      g.fillStyle = grad(g, S, '#ffe2a0', '#f2c46d', S * 0.66, S); g.beginPath(); g.moveTo(0, S * 0.7); g.quadraticCurveTo(S * 0.5, S * 0.62, S, S * 0.7); g.lineTo(S, S); g.lineTo(0, S); g.fill();
      emo(g, '🌴', S * 0.1, S * 0.55, 140 * k); emo(g, '⛵', S * 0.78, S * 0.5, 60 * k); emo(g, '🏖️', S * 0.85, S * 0.74, 70 * k);
      emo(g, '🦀', S * 0.3, S * 0.95, 46 * k); emo(g, '🐚', S * 0.95, S * 0.95, 36 * k); emo(g, '🐬', S * 0.4, S * 0.55, 50 * k); emo(g, '🕊️', S * 0.25, S * 0.25, 40 * k);
      break;
    }
    case 'fazenda': {
      g.fillStyle = grad(g, S, '#8fd3ff', '#e6f7ff', 0, S * 0.55); g.fillRect(0, 0, S, S);
      nuvem(g, S * 0.6, S * 0.22, k); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(S * 0.12, S * 0.24, 42 * k, 0, 7); g.fill();
      g.fillStyle = '#9bd45a'; g.fillRect(0, S * 0.55, S, S * 0.45);
      g.fillStyle = '#c0392b'; g.fillRect(S * 0.56, S * 0.36, S * 0.3, S * 0.25); g.fillStyle = '#8e2a1f'; g.beginPath(); g.moveTo(S * 0.53, S * 0.37); g.lineTo(S * 0.71, S * 0.24); g.lineTo(S * 0.89, S * 0.37); g.fill();
      g.fillStyle = '#fff'; g.fillRect(S * 0.66, S * 0.47, S * 0.1, S * 0.14); g.strokeStyle = '#c0392b'; g.lineWidth = 5 * k; g.beginPath(); g.moveTo(S * 0.66, S * 0.47); g.lineTo(S * 0.76, S * 0.61); g.moveTo(S * 0.76, S * 0.47); g.lineTo(S * 0.66, S * 0.61); g.stroke();
      g.fillStyle = '#a0663f'; for (let i = 0; i < 9; i++) g.fillRect(i * S * 0.06, S * 0.6, 8 * k, S * 0.08); g.fillRect(0, S * 0.62, S * 0.5, 7 * k); g.fillRect(0, S * 0.65, S * 0.5, 7 * k);
      emo(g, '🐄', S * 0.25, S * 0.5, 80 * k); emo(g, '🐖', S * 0.9, S * 0.7, 60 * k); emo(g, '🐔', S * 0.45, S * 0.72, 48 * k); emo(g, '🌻', S * 0.05, S * 0.73, 50 * k); emo(g, '🚜', S * 0.42, S * 0.48, 56 * k);
      break;
    }
    case 'festa': {
      g.fillStyle = grad(g, S, '#ffd6ec', '#e3d6ff'); g.fillRect(0, 0, S, S);
      for (let i = 0; i < 10; i++) { g.fillStyle = ['#ff5c8a', '#2ea8ff', '#ffd21a', '#16c79a'][i % 4]; g.beginPath(); g.moveTo(i * S * 0.1, S * 0.2); g.lineTo(i * S * 0.1 + S * 0.1, S * 0.2); g.lineTo(i * S * 0.1 + S * 0.05, S * 0.27); g.fill(); }
      g.fillStyle = '#c98447'; g.fillRect(S * 0.15, S * 0.6, S * 0.7, S * 0.06); g.fillRect(S * 0.2, S * 0.66, 12 * k, S * 0.12); g.fillRect(S * 0.78, S * 0.66, 12 * k, S * 0.12);
      g.fillStyle = '#ffe9f3'; g.fillRect(0, S * 0.78, S, S * 0.22);
      emo(g, '🎂', S * 0.5, S * 0.52, 110 * k); emo(g, '🎁', S * 0.28, S * 0.55, 56 * k); emo(g, '🧁', S * 0.72, S * 0.56, 52 * k);
      // balões com os nomes da família
      const nomes = [C.crianca, ...fam.map((f) => f.nome)].slice(0, 4);
      nomes.forEach((nm, i) => { const x = S * (0.12 + i * 0.25), y = S * (0.36 + (i % 2) * 0.05); g.fillStyle = ['#ff5c8a', '#2ea8ff', '#16c79a', '#ff8a1a'][i]; g.beginPath(); g.ellipse(x, y, 42 * k, 52 * k, 0, 0, 7); g.fill();
        g.strokeStyle = '#555'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 52 * k); g.lineTo(x + 6, y + 110 * k); g.stroke();
        g.fillStyle = '#fff'; g.font = `800 ${Math.max(14, Math.min(24, 150 / Math.max(3, nm.length))) * k}px "Nunito",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nm, x, y); });
      break;
    }
    case 'espaco': {
      g.fillStyle = grad(g, S, '#140a3a', '#3b1d7a'); g.fillRect(0, 0, S, S);
      for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${R(0.3, 1)})`; g.beginPath(); g.arc(R(0, S), R(0, S), R(1, 3) * k, 0, 7); g.fill(); }
      g.fillStyle = '#ff9a2e'; g.beginPath(); g.arc(S * 0.8, S * 0.3, 70 * k, 0, 7); g.fill(); g.strokeStyle = '#ffd9a0'; g.lineWidth = 8 * k; g.beginPath(); g.ellipse(S * 0.8, S * 0.3, 110 * k, 22 * k, -0.3, 0, 7); g.stroke();
      g.fillStyle = '#5fd3ff'; g.beginPath(); g.arc(S * 0.15, S * 0.55, 46 * k, 0, 7); g.fill();
      g.fillStyle = '#b8b8d8'; g.beginPath(); g.ellipse(S * 0.5, S * 1.05, S * 0.7, S * 0.3, 0, 0, 7); g.fill();
      g.fillStyle = '#9a9abf'; [[0.3, 0.86, 30], [0.6, 0.9, 22], [0.75, 0.82, 16]].forEach(([x, y, rr0]) => { g.beginPath(); g.arc(S * x, S * y, rr0 * k, 0, 7); g.fill(); });
      emo(g, '🚀', S * 0.45, S * 0.45, 110 * k); emo(g, '🌙', S * 0.12, S * 0.25, 60 * k); emo(g, '⭐', S * 0.62, S * 0.62, 40 * k); emo(g, '🛸', S * 0.85, S * 0.6, 56 * k); emo(g, '☄️', S * 0.3, S * 0.3, 40 * k);
      break;
    }
    case 'jardim': {
      g.fillStyle = grad(g, S, '#a8e6ff', '#f2fbff', 0, S * 0.5); g.fillRect(0, 0, S, S);
      g.fillStyle = grad(g, S, '#7bd55b', '#3e9b36', S * 0.5, S); g.fillRect(0, S * 0.5, S, S * 0.5);
      g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { g.fillRect(i * S * 0.085, S * 0.38, 14 * k, S * 0.14); g.beginPath(); g.moveTo(i * S * 0.085 - 2, S * 0.38); g.lineTo(i * S * 0.085 + 7 * k, S * 0.35); g.lineTo(i * S * 0.085 + 16 * k, S * 0.38); g.fill(); }
      g.fillRect(0, S * 0.42, S, 8 * k); g.fillRect(0, S * 0.48, S, 8 * k);
      const fl = ['🌷', '🌹', '🌻', '🌼', '🌸', '🌺'];
      for (let i = 0; i < 9; i++) emo(g, fl[i % fl.length], S * (0.06 + i * 0.11), S * (0.58 + (i % 3) * 0.04), 44 * k);
      emo(g, '🐝', S * 0.3, S * 0.25, 40 * k); emo(g, '🦋', S * 0.7, S * 0.22, 50 * k); emo(g, '🐞', S * 0.9, S * 0.92, 34 * k); emo(g, '🌈', S * 0.2, S * 0.3, 90 * k);
      break;
    }
    default: { // fundo do mar
      g.fillStyle = grad(g, S, '#4fd1ff', '#0b3d91'); g.fillRect(0, 0, S, S);
      g.fillStyle = '#ffffff33'; for (let i = 0; i < 25; i++) { g.beginPath(); g.arc(R(0, S), R(S * 0.2, S * 0.8), R(4, 12) * k, 0, 7); g.fill(); }
      g.fillStyle = '#f2d29b'; g.beginPath(); g.moveTo(0, S * 0.82); g.quadraticCurveTo(S * 0.5, S * 0.74, S, S * 0.84); g.lineTo(S, S); g.lineTo(0, S); g.fill();
      emo(g, '🐠', S * 0.25, S * 0.4, 70 * k); emo(g, '🐙', S * 0.75, S * 0.72, 80 * k); emo(g, '🐳', S * 0.7, S * 0.32, 100 * k); emo(g, '🪸', S * 0.1, S * 0.8, 70 * k);
      emo(g, '🐢', S * 0.4, S * 0.62, 60 * k); emo(g, '🦀', S * 0.5, S * 0.92, 40 * k); emo(g, '🐡', S * 0.9, S * 0.5, 46 * k);
    }
  }
  // família na cena (no festa os nomes já estão nos balões)
  if (cena.id !== 'festa') familia(g, S, C, fam, S * 0.82); else familia(g, S, C, fam, S * 0.86);
  placa(g, S, titulo);
  // moldura
  g.lineWidth = 10 * k; g.strokeStyle = '#ffffffaa'; g.strokeRect(5 * k, 5 * k, S - 10 * k, S - 10 * k);
}
