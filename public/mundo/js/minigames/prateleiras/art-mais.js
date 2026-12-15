import { vol, lin, gloss, C, E, R, poly, dots, face } from './kit.js';
export const LANCHES = [
{ id: 'hamburguer', name: 'hambúrguer', sim: 'burger', draw(g) {
R(g, -0.36, 0.26, 0.72, 0.18, 0.08); vol(g, '#e9a14c', 0, 0.35, 0.36);
R(g, -0.38, 0.12, 0.76, 0.14, 0.06); vol(g, '#6a3a1e', 0, 0.19, 0.38);
poly(g, [[-0.38, 0.1], [0.38, 0.1], [0.3, 0.2], [0.2, 0.12], [0.08, 0.22], [-0.04, 0.12], [-0.16, 0.21], [-0.28, 0.12]]); g.fillStyle = '#ffd23f'; g.fill();
g.beginPath(); for (let x = -0.4; x <= 0.4; x += 0.08) g.lineTo(x, 0.08 + ((x * 12.5) & 1 ? 0.04 : 0)); g.lineTo(0.4, 0.04); g.lineTo(-0.4, 0.04); g.closePath(); g.fillStyle = '#5fc36a'; g.fill();
g.beginPath(); g.moveTo(-0.38, 0.06); g.quadraticCurveTo(-0.38, -0.34, 0, -0.34); g.quadraticCurveTo(0.38, -0.34, 0.38, 0.06); g.closePath(); vol(g, '#f0aa55', 0, -0.12, 0.4);
for (const [x, y] of [[-0.18, -0.14], [0, -0.22], [0.16, -0.12], [-0.06, -0.06], [0.24, -0.2]]) { E(g, x, y, 0.025, 0.012, 0.3); g.fillStyle = '#fff6dc'; g.fill(); }
gloss(g, -0.16, -0.22, 0.09, 0.035);
} },
{ id: 'pizza', name: 'fatia de pizza', sim: 'wedge', draw(g) {
poly(g, [[-0.36, -0.3], [0.36, -0.3], [0, 0.46]]); vol(g, '#ffd65a', 0, -0.05, 0.4);
R(g, -0.4, -0.4, 0.8, 0.14, 0.07); vol(g, '#d98b3a', 0, -0.33, 0.4);
for (const [x, y] of [[-0.14, -0.14], [0.12, -0.12], [0, 0.08], [-0.02, -0.2]]) { C(g, x, y, 0.065); vol(g, '#e0413a', x, y, 0.065); }
dots(g, '#3fae4a', [[0.15, 0.02], [-0.18, -0.02]], 0.02);
g.beginPath(); g.moveTo(-0.05, 0.25); g.quadraticCurveTo(-0.03, 0.36, -0.06, 0.4); g.strokeStyle = '#ffd65a'; g.lineWidth = 0.03; g.stroke();
} },
{ id: 'hotdog', name: 'cachorro-quente', sim: 'hotdog', draw(g) {
E(g, 0, 0.22, 0.42, 0.15); vol(g, '#f0b060', 0, 0.22, 0.42);
R(g, -0.44, -0.02, 0.88, 0.16, 0.08); vol(g, '#d8463a', 0, 0.06, 0.44);
g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(-0.36 + i * 0.072, 0.04 + (i % 2 ? -0.04 : 0.03)); g.strokeStyle = '#ffd23f'; g.lineWidth = 0.035; g.lineJoin = 'round'; g.stroke();
E(g, 0, 0.16, 0.4, 0.08); vol(g, '#f6c47a', 0, 0.16, 0.4, false);
gloss(g, -0.2, 0.02, 0.1, 0.02, 0, 0.5);
} },
{ id: 'coxinha', name: 'coxinha', sim: 'golden', draw(g) {
g.beginPath(); g.moveTo(0, -0.42); g.bezierCurveTo(0.14, -0.2, 0.36, 0.0, 0.32, 0.26); g.quadraticCurveTo(0.28, 0.46, 0, 0.46); g.quadraticCurveTo(-0.28, 0.46, -0.32, 0.26); g.bezierCurveTo(-0.36, 0.0, -0.14, -0.2, 0, -0.42); vol(g, '#e89a3a', 0, 0.1, 0.4);
for (let i = 0; i < 18; i++) { const x = ((i * 47) % 11 - 5) * 0.045, y = -0.18 + ((i * 13) % 9) * 0.07; if (Math.abs(x) < 0.08 + (y + 0.3) * 0.4) dots(g, 'rgba(160,80,20,.45)', [[x, y]], 0.014); }
gloss(g, -0.1, -0.05, 0.04, 0.12, 0.3, 0.45);
} },
{ id: 'pastel', name: 'pastel', sim: 'golden', draw(g) {
R(g, -0.42, -0.14, 0.84, 0.5, 0.08); vol(g, '#f3c46a', 0, 0.11, 0.44);
g.strokeStyle = 'rgba(170,110,30,.7)'; g.lineWidth = 0.02; g.beginPath(); for (let x = -0.38; x <= 0.38; x += 0.06) { g.moveTo(x, -0.12); g.lineTo(x + 0.02, -0.06); } g.stroke();
dots(g, 'rgba(200,130,40,.5)', [[-0.2, 0.1], [0.1, 0.05], [0.24, 0.2], [-0.05, 0.22], [-0.3, 0.25]], 0.02);
gloss(g, -0.2, 0.0, 0.12, 0.03, 0, 0.5);
} },
{ id: 'paofrances', name: 'pão francês', sim: 'bread', draw(g) {
g.save(); g.rotate(-0.15); E(g, 0, 0.14, 0.44, 0.24); vol(g, '#d98f3c', 0, 0.14, 0.44);
g.beginPath(); g.moveTo(-0.3, 0.12); g.quadraticCurveTo(0, 0.0, 0.3, 0.1); g.lineTo(0.28, 0.16); g.quadraticCurveTo(0, 0.08, -0.28, 0.18); g.closePath(); g.fillStyle = '#ffe2a8'; g.fill();
g.restore(); gloss(g, -0.18, 0.0, 0.1, 0.03, -0.3, 0.45);
} },
];
export const FRUTAS = [
{ id: 'uva', name: 'cacho de uva', sim: 'grape', draw(g) {
g.strokeStyle = '#6b4a2a'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(0, -0.3); g.quadraticCurveTo(0.05, -0.42, 0.12, -0.46); g.stroke();
E(g, 0.14, -0.36, 0.12, 0.06, -0.4); vol(g, '#5fc36a', 0.14, -0.36, 0.12);
for (const [x, y] of [[-0.18, -0.2], [0, -0.22], [0.18, -0.2], [-0.1, -0.04], [0.1, -0.04], [-0.24, -0.06], [0.24, -0.06], [0, 0.12], [-0.13, 0.12], [0.13, 0.12], [-0.06, 0.27], [0.07, 0.27], [0, 0.4]]) { C(g, x, y, 0.1); vol(g, '#8e4ad6', x, y, 0.1); gloss(g, x - 0.035, y - 0.04, 0.025, 0.014, -0.6, 0.7); }
} },
{ id: 'maca', name: 'maçã', sim: 'redfruit', draw(g) {
g.beginPath(); g.moveTo(0, -0.18); g.bezierCurveTo(0.24, -0.34, 0.5, -0.1, 0.36, 0.2); g.bezierCurveTo(0.26, 0.44, 0.08, 0.48, 0, 0.42); g.bezierCurveTo(-0.08, 0.48, -0.26, 0.44, -0.36, 0.2); g.bezierCurveTo(-0.5, -0.1, -0.24, -0.34, 0, -0.18); vol(g, '#e8323c', 0, 0.08, 0.42);
g.strokeStyle = '#6b4a2a'; g.lineWidth = 0.04; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -0.17); g.quadraticCurveTo(0.02, -0.3, -0.04, -0.4); g.stroke();
E(g, 0.12, -0.32, 0.12, 0.055, -0.5); vol(g, '#4fbf5a', 0.12, -0.32, 0.12);
gloss(g, -0.18, -0.05, 0.06, 0.1, 0.3, 0.6);
} },
{ id: 'abacaxi', name: 'abacaxi', sim: 'pineapple', draw(g) {
for (let i = 0; i < 5; i++) { g.save(); g.translate(0, -0.14); g.rotate(-0.8 + i * 0.4); E(g, 0, -0.17, 0.05, 0.18); vol(g, '#3fae4a', 0, -0.17, 0.15); g.restore(); }
E(g, 0, 0.18, 0.27, 0.3); vol(g, '#ffc43a', 0, 0.18, 0.3);
g.save(); E(g, 0, 0.18, 0.27, 0.3); g.clip(); g.strokeStyle = 'rgba(170,100,10,.55)'; g.lineWidth = 0.018;
for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 0.09 - 0.3, -0.15); g.lineTo(i * 0.09 + 0.3, 0.5); g.stroke(); g.beginPath(); g.moveTo(i * 0.09 + 0.3, -0.15); g.lineTo(i * 0.09 - 0.3, 0.5); g.stroke(); } g.restore();
gloss(g, -0.12, 0.04, 0.04, 0.1, 0.2, 0.5);
} },
{ id: 'laranja', name: 'laranja', sim: 'orangeball', draw(g) {
C(g, 0, 0.1, 0.35); vol(g, '#ff9a1e', 0, 0.1, 0.35);
dots(g, 'rgba(200,100,0,.35)', [[-0.1, 0.0], [0.1, 0.12], [0.18, -0.06], [-0.18, 0.2], [0.02, 0.3], [-0.02, 0.1]], 0.012);
C(g, 0, -0.24, 0.03); g.fillStyle = '#6b4a2a'; g.fill();
E(g, 0.12, -0.3, 0.13, 0.06, -0.3); vol(g, '#3fae4a', 0.12, -0.3, 0.13);
gloss(g, -0.14, -0.04, 0.08, 0.05);
} },
{ id: 'cereja', name: 'cerejas', sim: 'redfruit', draw(g) {
g.strokeStyle = '#4f8a2a'; g.lineWidth = 0.03; g.lineCap = 'round'; g.beginPath(); g.moveTo(-0.17, 0.12); g.quadraticCurveTo(-0.1, -0.2, 0.04, -0.4); g.moveTo(0.17, 0.16); g.quadraticCurveTo(0.14, -0.15, 0.04, -0.4); g.stroke();
E(g, 0.16, -0.36, 0.13, 0.06, -0.4); vol(g, '#5fc36a', 0.16, -0.36, 0.13);
for (const [x, y] of [[-0.17, 0.24], [0.17, 0.27]]) { C(g, x, y, 0.17); vol(g, '#c8102e', x, y, 0.17); gloss(g, x - 0.06, y - 0.06, 0.04, 0.025, -0.6, 0.75); }
} },
];
export const BRINQUEDOS = [
{ id: 'bola', name: 'bola de praia', sim: 'ball', draw(g) {
const cols = ['#ff4d6d', '#ffffff', '#3fa7ff', '#ffffff', '#ffd23f', '#ffffff'];
for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 0.08); g.arc(0, 0.08, 0.38, i * Math.PI / 3 - 1.2, (i + 1) * Math.PI / 3 - 1.2); g.closePath(); g.fillStyle = cols[i]; g.fill(); }
C(g, 0, 0.08, 0.38); const gr = g.createRadialGradient(-0.13, -0.08, 0.02, 0, 0.08, 0.44); gr.addColorStop(0, 'rgba(255,255,255,.45)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = gr; g.fill();
g.strokeStyle = 'rgba(60,40,80,.45)'; g.lineWidth = 0.022; g.stroke();
C(g, 0, 0.08, 0.06); g.fillStyle = '#fff'; g.fill(); gloss(g, -0.15, -0.12, 0.08, 0.04);
} },
{ id: 'carrinho', name: 'carrinho', sim: 'car', draw(g) {
g.beginPath(); g.moveTo(-0.44, 0.28); g.lineTo(-0.44, 0.08); g.quadraticCurveTo(-0.4, 0.0, -0.26, 0.0); g.lineTo(-0.16, -0.18); g.quadraticCurveTo(0, -0.24, 0.16, -0.18); g.lineTo(0.26, 0.0); g.quadraticCurveTo(0.44, 0.02, 0.44, 0.12); g.lineTo(0.44, 0.28); g.closePath(); vol(g, '#2f7cf0', 0, 0.05, 0.45);
poly(g, [[-0.14, -0.14], [-0.01, -0.14], [-0.01, -0.01], [-0.21, -0.01]]); g.fillStyle = '#bfe8ff'; g.fill(); poly(g, [[0.03, -0.14], [0.14, -0.14], [0.21, -0.01], [0.03, -0.01]]); g.fill();
for (const x of [-0.26, 0.26]) { C(g, x, 0.3, 0.13); vol(g, '#3b3550', x, 0.3, 0.13); C(g, x, 0.3, 0.055); g.fillStyle = '#d8dde8'; g.fill(); }
C(g, 0.38, 0.1, 0.035); g.fillStyle = '#ffe14d'; g.fill(); gloss(g, -0.24, 0.04, 0.08, 0.025, -0.1, 0.55);
} },
{ id: 'bloquinho', name: 'bloquinho de montar', sim: 'brick', draw(g) {
for (const x of [-0.2, 0.0, 0.2]) { R(g, x - 0.07, -0.2, 0.14, 0.1, 0.03); vol(g, '#3fbf5a', x, -0.16, 0.08); }
R(g, -0.32, -0.12, 0.64, 0.56, 0.06); vol(g, '#3fbf5a', 0, 0.16, 0.42);
face(g, 0, 0.14, 1.3, '#1f5a2a'); gloss(g, -0.2, -0.04, 0.06, 0.025, 0, 0.5);
} },
{ id: 'peao', name: 'peão', sim: 'top', draw(g) {
R(g, -0.035, -0.46, 0.07, 0.16, 0.03); lin(g, '#a0663f', -0.46, -0.3);
g.beginPath(); g.moveTo(-0.36, -0.08); g.quadraticCurveTo(0, -0.42, 0.36, -0.08); g.quadraticCurveTo(0.2, 0.2, 0, 0.46); g.quadraticCurveTo(-0.2, 0.2, -0.36, -0.08); vol(g, '#ff70c8', 0, 0.02, 0.4);
g.save(); g.clip(); for (const [y, c] of [[-0.06, '#ffd23f'], [0.1, '#3fa7ff']]) { g.fillStyle = c; g.fillRect(-0.4, y, 0.8, 0.07); } g.restore();
gloss(g, -0.16, -0.14, 0.08, 0.035);
} },
{ id: 'patinho', name: 'patinho de borracha', sim: 'duck', draw(g) {
g.beginPath(); g.moveTo(-0.38, 0.12); g.quadraticCurveTo(-0.4, 0.46, 0.0, 0.46); g.quadraticCurveTo(0.42, 0.46, 0.42, 0.18); g.quadraticCurveTo(0.4, 0.06, 0.3, 0.12); g.quadraticCurveTo(0.0, 0.18, -0.38, 0.12); vol(g, '#ffd93d', 0, 0.28, 0.42);
C(g, -0.1, -0.08, 0.22); vol(g, '#ffd93d', -0.1, -0.08, 0.22);
E(g, -0.36, -0.04, 0.12, 0.06, 0.15); vol(g, '#ff8a2a', -0.36, -0.04, 0.12);
dots(g, '#3b2440', [[-0.16, -0.12]], 0.035); dots(g, '#fff', [[-0.15, -0.135]], 0.012);
E(g, 0.14, 0.26, 0.14, 0.08, -0.4); vol(g, '#ffc61a', 0.14, 0.26, 0.14, false);
gloss(g, -0.04, -0.2, 0.06, 0.03);
} },
];
