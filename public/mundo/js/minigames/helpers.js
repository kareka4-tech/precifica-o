import { store } from '../store.js';
import { msfx } from './common.js';
export function helperBar(ui, gameId, defs) {
const bar = document.createElement('div'); bar.className = 'mg-helpers';
ui.tools.appendChild(bar);
const st = {};
let locked = false;
for (const d of defs) {
st[d.id] = d.uses;
const b = document.createElement('button'); b.className = 'mg-help'; b.dataset.id = d.id; b.type = 'button';
b.setAttribute('aria-label', d.label);
b.addEventListener('click', () => {
if (locked) return;
if (st[d.id] <= 0) {
if (!store.spendCoins(gameId, d.cost)) { msfx.no(); ui.hint(`Faltam moedas: ${d.label} custa ${d.cost} 🪙. Ganhe moedas passando de fase!`); return; }
st[d.id]++; msfx.special(); ui.hint(`+1 ${d.label} comprado por ${d.cost} 🪙`); paint();
return;
}
if (d.run() === false) { msfx.no(); return; }
st[d.id]--; paint();
});
d.el = b; bar.appendChild(b);
}
function paint() {
for (const d of defs) {
const n = st[d.id];
d.el.innerHTML = `<span class="mg-help-ico">${d.icon}</span><small>${d.label}</small><b class="${n ? '' : 'buy'}">${n ? n : '🪙' + d.cost}</b>`;
}
}
paint();
return { paint, uses: (id) => st[id], lock(v) { locked = v; bar.classList.toggle('off', v); } };
}
