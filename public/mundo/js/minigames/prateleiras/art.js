import { DOCES, DOCES2, DOCES3 } from './art-doces.js';
import { LANCHES, FRUTAS, BRINQUEDOS } from './art-mais.js';
const ALL = [...DOCES, ...DOCES2, ...DOCES3, ...LANCHES, ...FRUTAS, ...BRINQUEDOS];
const ORDER = ['casquinha', 'chocolate', 'donut', 'morango', 'pirulito', 'cupcake', 'ursinho', 'melancia', 'batata', 'picole',
'brigadeiro', 'paodequeijo', 'bolo', 'mel', 'pipoca', 'biscoito', 'suco', 'banana', 'hamburguer', 'bola', 'macaron', 'pizza', 'uva', 'carrinho',
'milkshake', 'abacaxi', 'churros', 'hotdog', 'maca', 'patinho', 'pudim', 'algodao', 'coxinha', 'bloquinho', 'laranja', 'potesorvete', 'pastel',
'jujuba', 'peao', 'cereja', 'pirulitocoracao', 'bombom', 'paofrances', 'picole2'];
export const ITEMS = ORDER.map((id) => ALL.find((x) => x.id === id));
export const KINDS = ITEMS.length;
export const NAMES = ITEMS.map((x) => x.name);
export const SIM = ITEMS.map((x) => x.sim);
const cache = new Map();
export function itemSprite(k, px, dark = false) {
const key = k + '|' + px + '|' + dark;
let c = cache.get(key); if (c) return c;
if (cache.size > 900) cache.clear();
c = document.createElement('canvas'); c.width = c.height = Math.max(8, px); const g = c.getContext('2d');
g.translate(px / 2, px / 2);
g.fillStyle = 'rgba(40,20,30,.22)'; g.beginPath(); g.ellipse(0, px * 0.46, px * 0.33, px * 0.05, 0, 0, 7); g.fill();
g.scale(px * 0.98, px * 0.98); g.lineJoin = 'round'; g.lineCap = 'round';
try { ITEMS[k].draw(g); } catch {}
if (dark) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(40,22,30,.62)'; g.fillRect(0, 0, px, px); }
cache.set(key, c);
return c;
}
export const ICON = (k) => itemSprite(k, 64).toDataURL();
