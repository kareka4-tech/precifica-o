import { sh, vol, lin, gloss, C, E, R, poly, dots, stick, face } from './kit.js';
export const DOCES = [
{ id: 'casquinha', name: 'casquinha de sorvete', sim: 'cone', draw(g) {
poly(g, [[-0.21, -0.02], [0.21, -0.02], [0, 0.47]]); lin(g, '#e9a95c', -0.02, 0.47);
g.save(); g.clip(); g.strokeStyle = 'rgba(150,90,30,.55)'; g.lineWidth = 0.02;
for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 0.08 - 0.2, -0.02); g.lineTo(i * 0.08 + 0.2, 0.47); g.stroke(); g.beginPath(); g.moveTo(i * 0.08 + 0.2, -0.02); g.lineTo(i * 0.08 - 0.2, 0.47); g.stroke(); } g.restore();
g.beginPath(); g.arc(0, -0.16, 0.25, Math.PI * 0.95, Math.PI * 0.05); for (let i = 0; i <= 5; i++) g.lineTo(0.24 - i * 0.096, 0.0 + (i % 2 ? 0.07 : 0.02)); g.closePath(); vol(g, '#ff9ec4', 0, -0.16, 0.27);
C(g, 0.02, -0.42, 0.065); vol(g, '#ff2d55', 0.02, -0.42, 0.07); gloss(g, -0.09, -0.26, 0.07, 0.035);
} },
{ id: 'chocolate', name: 'barra de chocolate', sim: 'bar', draw(g) {
R(g, -0.34, -0.3, 0.68, 0.66, 0.06); lin(g, '#7a4527', -0.3, 0.36);
for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { R(g, -0.3 + c * 0.205, -0.26 + r * 0.17, 0.18, 0.14, 0.03); lin(g, '#8f5634', -0.26 + r * 0.17, -0.12 + r * 0.17, false); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-0.29 + c * 0.205, -0.25 + r * 0.17, 0.16, 0.02); }
R(g, -0.36, 0.1, 0.72, 0.3, 0.05); lin(g, '#e63946', 0.1, 0.4); g.fillStyle = '#ffd23f'; g.fillRect(-0.36, 0.18, 0.72, 0.06);
gloss(g, -0.2, 0.3, 0.08, 0.025, -0.2, 0.5);
} },
{ id: 'donut', name: 'donut com granulado', sim: 'ring', draw(g) {
g.beginPath(); g.arc(0, 0.12, 0.36, 0, 7); g.arc(0, 0.12, 0.11, 0, 7, true); vol(g, '#e0a060', 0, 0.12, 0.36);
g.beginPath(); g.moveTo(0.33, 0.06); for (let a = 0; a <= 6.3; a += 0.35) { const r = 0.3 + Math.sin(a * 5) * 0.025; g.lineTo(Math.cos(a) * r, 0.1 + Math.sin(a) * r); } g.arc(0, 0.1, 0.13, 0, 7, true); vol(g, '#ff7ac3', 0, 0.1, 0.3);
const sp = ['#fff', '#3fa7ff', '#ffd23f', '#58c75a', '#7c5cff'];
for (let i = 0; i < 14; i++) { const a = i * 0.45, r = 0.2 + (i % 3) * 0.03; g.save(); g.translate(Math.cos(a) * r, 0.1 + Math.sin(a) * r); g.rotate(a * 2.3); g.fillStyle = sp[i % 5]; R(g, -0.03, -0.01, 0.06, 0.02, 0.01); g.fill(); g.restore(); }
gloss(g, -0.17, -0.08, 0.07, 0.03);
} },
{ id: 'morango', name: 'morango', sim: 'berry', draw(g) {
g.beginPath(); g.moveTo(0, 0.46); g.bezierCurveTo(-0.42, 0.2, -0.38, -0.25, 0, -0.18); g.bezierCurveTo(0.38, -0.25, 0.42, 0.2, 0, 0.46); vol(g, '#ff3b4f', 0, 0.06, 0.38);
for (let i = 0; i < 12; i++) { const x = ((i * 37) % 9 - 4) * 0.055, y = -0.08 + ((i * 5) % 7) * 0.065; if (Math.abs(x) < 0.3 - y * 0.35) { E(g, x, y, 0.014, 0.022); g.fillStyle = '#ffe9a0'; g.fill(); } }
for (let i = 0; i < 5; i++) { g.save(); g.translate(0, -0.2); g.rotate(-1.2 + i * 0.6); E(g, 0, -0.08, 0.05, 0.11); vol(g, '#3fbf5a', 0, -0.08, 0.1); g.restore(); }
gloss(g, -0.14, 0.0, 0.06, 0.03);
} },
{ id: 'pirulito', name: 'pirulito espiral', sim: 'lolly', draw(g) {
stick(g, 0, 0.08, 0.06, 0.4);
C(g, 0, -0.14, 0.3); vol(g, '#ffffff', 0, -0.14, 0.3);
const cols = ['#ff4f6d', '#ffd23f', '#3fa7ff', '#58c75a'];
g.save(); C(g, 0, -0.14, 0.29); g.clip();
for (let i = 0; i < 4; i++) { g.strokeStyle = cols[i]; g.lineWidth = 0.07; g.beginPath(); for (let a = 0; a < 9; a += 0.15) { const r = (a / 9) * 0.3; g.lineTo(Math.cos(a + i * 1.57) * r, -0.14 + Math.sin(a + i * 1.57) * r); } g.stroke(); }
g.restore(); gloss(g, -0.1, -0.26, 0.08, 0.04, -0.6, 0.7);
} },
{ id: 'cupcake', name: 'cupcake', sim: 'cupcake', draw(g) {
poly(g, [[-0.27, 0.08], [0.27, 0.08], [0.2, 0.46], [-0.2, 0.46]]); lin(g, '#7c5cff', 0.08, 0.46);
g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.025; for (const d of [-0.13, -0.04, 0.05, 0.14]) { g.beginPath(); g.moveTo(d * 1.3, 0.1); g.lineTo(d, 0.44); g.stroke(); }
for (const [x, y, r] of [[-0.18, 0.04, 0.13], [0.18, 0.04, 0.13], [0, 0.0, 0.17], [-0.08, -0.14, 0.13], [0.09, -0.15, 0.12], [0, -0.27, 0.09]]) { C(g, x, y, r); vol(g, '#ffd6e8', x, y, r); }
C(g, 0, -0.38, 0.07); vol(g, '#ff2d55', 0, -0.38, 0.07);
dots(g, '#3fa7ff', [[-0.15, -0.02], [0.1, -0.08]], 0.018); dots(g, '#ffd23f', [[0.15, 0.02], [-0.05, -0.2]], 0.018); dots(g, '#58c75a', [[0.02, -0.02], [-0.18, 0.06]], 0.018);
} },
{ id: 'ursinho', name: 'ursinho de pelúcia', sim: 'bear', draw(g) {
for (const d of [-0.22, 0.22]) { C(g, d, -0.3, 0.1); vol(g, '#c98a5a', d, -0.3, 0.1); C(g, d, -0.3, 0.05); g.fillStyle = '#f0c49a'; g.fill(); }
E(g, 0, 0.28, 0.26, 0.19); vol(g, '#c98a5a', 0, 0.28, 0.26);
for (const d of [-0.2, 0.2]) { E(g, d, 0.4, 0.09, 0.07); vol(g, '#c98a5a', d, 0.4, 0.09); }
C(g, 0, -0.1, 0.26); vol(g, '#d99a68', 0, -0.1, 0.26);
E(g, 0, -0.02, 0.1, 0.075); g.fillStyle = '#f6d7b6'; g.fill();
g.fillStyle = '#3b2440'; E(g, 0, -0.05, 0.04, 0.028); g.fill(); dots(g, '#3b2440', [[-0.1, -0.14], [0.1, -0.14]], 0.03);
poly(g, [[-0.12, 0.12], [0, 0.17], [0.12, 0.12], [0, 0.24]]); vol(g, '#ff5d73', 0, 0.17, 0.1);
gloss(g, -0.1, -0.24, 0.06, 0.03);
} },
{ id: 'melancia', name: 'fatia de melancia', sim: 'melon', draw(g) {
g.beginPath(); g.moveTo(-0.44, -0.08); g.lineTo(0.44, -0.08); g.arc(0, -0.08, 0.44, 0, Math.PI, false); g.closePath(); vol(g, '#3fae4a', 0, 0.1, 0.44);
g.beginPath(); g.moveTo(-0.38, -0.08); g.lineTo(0.38, -0.08); g.arc(0, -0.08, 0.38, 0, Math.PI, false); g.closePath(); g.fillStyle = '#e8ffd8'; g.fill();
g.beginPath(); g.moveTo(-0.35, -0.08); g.lineTo(0.35, -0.08); g.arc(0, -0.08, 0.35, 0, Math.PI, false); g.closePath(); vol(g, '#ff4d6d', 0, 0.02, 0.35, false);
for (const [x, y] of [[-0.18, 0.02], [0, 0.06], [0.18, 0.02], [-0.08, 0.15], [0.1, 0.15]]) { E(g, x, y, 0.02, 0.035); g.fillStyle = '#2b1d2e'; g.fill(); }
gloss(g, -0.2, -0.04, 0.1, 0.02, 0, 0.5);
} },
{ id: 'batata', name: 'batata frita', sim: 'box', draw(g) {
for (let i = 0; i < 7; i++) { const x = -0.2 + i * 0.066, h = 0.3 + (i % 3) * 0.06; R(g, x - 0.03, 0.05 - h, 0.06, h + 0.1, 0.015); lin(g, '#ffd24a', 0.05 - h, 0.1); }
g.beginPath(); g.moveTo(-0.3, -0.02); g.lineTo(0.3, -0.02); g.lineTo(0.24, 0.46); g.lineTo(-0.24, 0.46); g.closePath(); lin(g, '#ff3b3b', -0.02, 0.46);
g.beginPath(); g.moveTo(-0.3, -0.02); g.quadraticCurveTo(0, 0.14, 0.3, -0.02); g.lineTo(0.29, 0.06); g.quadraticCurveTo(0, 0.22, -0.29, 0.06); g.closePath(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fill();
face(g, 0, 0.25, 1.1, '#fff'); gloss(g, -0.18, 0.1, 0.03, 0.08, 0.1, 0.4);
} },
{ id: 'picole', name: 'picolé de morango', sim: 'pop', draw(g) {
stick(g, 0, 0.16, 0.08, 0.3);
R(g, -0.19, -0.44, 0.38, 0.66, 0.18); vol(g, '#ff5d7a', -0.02, -0.12, 0.36);
g.beginPath(); g.arc(0.19, -0.3, 0.06, Math.PI * 0.5, Math.PI * 1.5); g.fillStyle = '#ffd0da'; g.fill();
dots(g, '#ffe9a0', [[-0.06, -0.2], [0.06, -0.05], [-0.08, 0.08], [0.07, -0.32]], 0.016);
gloss(g, -0.1, -0.3, 0.035, 0.1, 0.05, 0.6);
} },
];
export const DOCES2 = [
{ id: 'brigadeiro', name: 'brigadeiro', sim: 'brownball', draw(g) {
g.beginPath(); g.moveTo(-0.32, 0.12); for (let i = 0; i <= 12; i++) g.lineTo(-0.32 + i * (0.64 / 12), 0.12 + (i % 2 ? 0.03 : 0)); g.lineTo(0.24, 0.46); g.lineTo(-0.24, 0.46); g.closePath(); lin(g, '#ff8fb8', 0.12, 0.46);
C(g, 0, 0.02, 0.27); vol(g, '#5a3020', 0, 0.02, 0.27);
for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.24 * Math.sqrt((i + 1) / 27); g.save(); g.translate(Math.cos(a) * r, 0.02 + Math.sin(a) * r * 0.95); g.rotate(a); g.fillStyle = i % 2 ? '#2b150c' : '#7a4a2a'; g.fillRect(-0.025, -0.008, 0.05, 0.016); g.restore(); }
gloss(g, -0.1, -0.1, 0.06, 0.03, -0.6, 0.45);
} },
{ id: 'paodequeijo', name: 'pão de queijo', sim: 'golden', draw(g) {
g.beginPath(); for (let a = 0; a <= 6.3; a += 0.3) { const r = 0.33 + Math.sin(a * 6) * 0.015; g.lineTo(Math.cos(a) * r * 1.05, 0.14 + Math.sin(a) * r * 0.86); } g.closePath(); vol(g, '#f2c25b', 0, 0.14, 0.35);
dots(g, 'rgba(190,120,40,.55)', [[-0.15, 0.05], [0.1, 0.0], [0.18, 0.2], [-0.05, 0.25], [-0.22, 0.22], [0.02, 0.1]], 0.025);
gloss(g, -0.14, -0.04, 0.09, 0.04);
} },
{ id: 'bolo', name: 'fatia de bolo', sim: 'wedge', draw(g) {
poly(g, [[-0.42, 0.44], [0.42, 0.44], [0.42, -0.06], [-0.42, 0.22]]); lin(g, '#ffe08a', -0.06, 0.44);
poly(g, [[-0.42, 0.33], [0.42, 0.2], [0.42, 0.26], [-0.42, 0.38]]); g.fillStyle = '#ff6fa3'; g.fill();
poly(g, [[-0.42, 0.22], [0.42, -0.06], [0.42, -0.14], [-0.44, 0.15]]); vol(g, '#fff4f8', 0, 0.05, 0.4);
C(g, 0.26, -0.2, 0.09); vol(g, '#ff2d55', 0.26, -0.2, 0.09);
for (const x of [-0.25, -0.05, 0.15]) { E(g, x, 0.17 - (x + 0.42) * 0.33, 0.04, 0.05); g.fillStyle = '#fff4f8'; g.fill(); }
} },
{ id: 'mel', name: 'pote de mel', sim: 'jar', draw(g) {
R(g, -0.3, -0.12, 0.6, 0.58, 0.16); vol(g, '#ffb21e', 0, 0.16, 0.38);
R(g, -0.33, -0.25, 0.66, 0.15, 0.06); lin(g, '#c06a2b', -0.25, -0.1);
g.beginPath(); g.moveTo(-0.3, -0.11); g.quadraticCurveTo(-0.18, 0.08, -0.08, -0.06); g.quadraticCurveTo(0.05, 0.14, 0.14, -0.05); g.quadraticCurveTo(0.24, 0.06, 0.3, -0.11); g.closePath(); g.fillStyle = '#ffd34d'; g.fill();
R(g, -0.17, 0.12, 0.34, 0.2, 0.05); g.fillStyle = '#fff5d6'; g.fill(); g.fillStyle = '#c06a2b'; poly(g, [[0, 0.15], [0.05, 0.19], [0.05, 0.25], [0, 0.29], [-0.05, 0.25], [-0.05, 0.19]]); g.fill();
gloss(g, -0.2, 0.05, 0.04, 0.12, 0.05, 0.55);
} },
{ id: 'pipoca', name: 'pipoca', sim: 'box2', draw(g) {
for (const [x, y, r] of [[-0.22, -0.08, 0.1], [-0.08, -0.16, 0.11], [0.08, -0.14, 0.1], [0.22, -0.06, 0.1], [0, -0.28, 0.1], [-0.14, -0.3, 0.08], [0.15, -0.28, 0.08]]) { C(g, x, y, r); vol(g, '#fff6dc', x, y, r); }
g.beginPath(); g.moveTo(-0.31, -0.04); g.lineTo(0.31, -0.04); g.lineTo(0.23, 0.46); g.lineTo(-0.23, 0.46); g.closePath(); g.fillStyle = '#fff'; g.fill();
g.save(); g.clip(); for (let i = -3; i <= 3; i++) { g.fillStyle = '#2f7cf0'; g.beginPath(); g.moveTo(i * 0.12 - 0.03, -0.05); g.lineTo(i * 0.1 + 0.03, -0.05); g.lineTo(i * 0.08 + 0.03, 0.47); g.lineTo(i * 0.08 - 0.02, 0.47); g.fill(); } g.restore();
g.beginPath(); g.moveTo(-0.31, -0.04); g.lineTo(0.31, -0.04); g.lineTo(0.23, 0.46); g.lineTo(-0.23, 0.46); g.closePath(); g.strokeStyle = 'rgba(30,60,140,.6)'; g.lineWidth = 0.022; g.stroke();
gloss(g, -0.2, 0.15, 0.03, 0.12, 0.1, 0.4);
} },
{ id: 'biscoito', name: 'biscoito', sim: 'cookie', draw(g) {
g.beginPath(); for (let a = 0; a <= 6.3; a += 0.25) { const r = 0.36 + Math.sin(a * 7) * 0.012; g.lineTo(Math.cos(a) * r, 0.1 + Math.sin(a) * r); } g.closePath(); vol(g, '#e2b06a', 0, 0.1, 0.36);
for (const [x, y] of [[-0.16, -0.04], [0.12, -0.1], [0.2, 0.16], [-0.1, 0.26], [0.02, 0.08], [-0.24, 0.14], [0.08, 0.3]]) { E(g, x, y, 0.045, 0.035, 0.4); vol(g, '#5a321a', x, y, 0.045, false); }
gloss(g, -0.16, -0.12, 0.07, 0.03);
} },
{ id: 'suco', name: 'copo de suco', sim: 'cup', draw(g) {
g.strokeStyle = '#ff5d8f'; g.lineWidth = 0.045; g.lineCap = 'round'; g.beginPath(); g.moveTo(0.08, 0.1); g.lineTo(0.16, -0.44); g.lineTo(0.28, -0.46); g.stroke();
poly(g, [[-0.25, -0.24], [0.25, -0.24], [0.2, 0.46], [-0.2, 0.46]]); g.fillStyle = 'rgba(220,240,255,.5)'; g.fill();
poly(g, [[-0.235, -0.12], [0.235, -0.12], [0.2, 0.44], [-0.2, 0.44]]); lin(g, '#ff9a1e', -0.12, 0.44, false);
poly(g, [[-0.25, -0.24], [0.25, -0.24], [0.2, 0.46], [-0.2, 0.46]]); g.strokeStyle = 'rgba(120,150,180,.8)'; g.lineWidth = 0.022; g.stroke();
g.beginPath(); g.arc(-0.22, -0.22, 0.13, -0.3, Math.PI * 0.75); g.closePath(); vol(g, '#ffb52e', -0.22, -0.22, 0.13);
gloss(g, -0.14, 0.1, 0.025, 0.18, 0.05, 0.55);
} },
{ id: 'banana', name: 'banana', sim: 'banana', draw(g) {
g.beginPath(); g.moveTo(-0.38, -0.2); g.quadraticCurveTo(-0.3, 0.44, 0.38, 0.3); g.quadraticCurveTo(0.05, 0.22, -0.26, -0.24); g.closePath(); vol(g, '#ffd93d', 0, 0.12, 0.4);
g.beginPath(); g.moveTo(-0.3, -0.2); g.quadraticCurveTo(-0.15, 0.28, 0.36, 0.3); g.strokeStyle = 'rgba(200,150,20,.5)'; g.lineWidth = 0.02; g.stroke();
R(g, -0.42, -0.3, 0.08, 0.12, 0.03); g.fillStyle = '#7a5a2a'; g.fill(); C(g, 0.38, 0.3, 0.03); g.fillStyle = '#5a3a1a'; g.fill();
gloss(g, -0.24, 0.05, 0.03, 0.12, -0.4, 0.55);
} },
];
export const DOCES3 = [
{ id: 'macaron', name: 'macaron', sim: 'macaron', draw(g) {
E(g, 0, 0.26, 0.36, 0.15); vol(g, '#9be3b8', 0, 0.26, 0.36);
R(g, -0.33, 0.04, 0.66, 0.12, 0.05); g.fillStyle = '#fff8ee'; g.fill();
E(g, 0, -0.04, 0.36, 0.15); vol(g, '#9be3b8', 0, -0.04, 0.36);
for (const y of [0.14, 0.17]) { g.beginPath(); for (let x = -0.34; x <= 0.34; x += 0.04) g.lineTo(x, y + ((x * 25) % 2 ? 0.01 : -0.01)); g.strokeStyle = 'rgba(80,160,110,.5)'; g.lineWidth = 0.015; g.stroke(); }
gloss(g, -0.14, -0.1, 0.12, 0.035, -0.1);
} },
{ id: 'milkshake', name: 'milk-shake', sim: 'cup', draw(g) {
g.strokeStyle = '#3fa7ff'; g.lineWidth = 0.05; g.lineCap = 'round'; g.beginPath(); g.moveTo(0.04, 0.0); g.lineTo(0.18, -0.46); g.stroke();
for (const [x, y, r] of [[-0.14, -0.18, 0.11], [0.12, -0.18, 0.11], [0, -0.26, 0.12], [0, -0.36, 0.08]]) { C(g, x, y, r); vol(g, '#ffffff', x, y, r); }
C(g, 0.04, -0.46, 0.06); vol(g, '#ff2d55', 0.04, -0.46, 0.06);
poly(g, [[-0.25, -0.12], [0.25, -0.12], [0.16, 0.38], [-0.16, 0.38]]); lin(g, '#ff9ccc', -0.12, 0.38);
R(g, -0.2, 0.38, 0.4, 0.07, 0.03); lin(g, '#ff9ccc', 0.38, 0.45);
gloss(g, -0.13, 0.06, 0.025, 0.12, 0.08, 0.6);
} },
{ id: 'pudim', name: 'pudim', sim: 'flan', draw(g) {
E(g, 0, 0.4, 0.42, 0.07); vol(g, '#e8eef5', 0, 0.4, 0.42);
g.beginPath(); g.moveTo(-0.32, 0.38); g.lineTo(-0.22, -0.12); g.quadraticCurveTo(0, -0.2, 0.22, -0.12); g.lineTo(0.32, 0.38); g.closePath(); vol(g, '#ffd27a', 0, 0.12, 0.36);
g.beginPath(); g.moveTo(-0.22, -0.12); g.quadraticCurveTo(0, -0.2, 0.22, -0.12); g.lineTo(0.25, 0.02); g.quadraticCurveTo(0.18, 0.12, 0.14, 0.0); g.quadraticCurveTo(0.05, 0.16, -0.02, 0.0); g.quadraticCurveTo(-0.1, 0.1, -0.16, 0.0); g.quadraticCurveTo(-0.22, 0.08, -0.25, 0.02); g.closePath(); vol(g, '#9a4a14', 0, -0.06, 0.25);
gloss(g, -0.1, -0.12, 0.08, 0.025, -0.1, 0.6);
} },
{ id: 'potesorvete', name: 'pote de sorvete', sim: 'tub', draw(g) {
for (const [x, y, c] of [[-0.14, -0.12, '#8a5233'], [0.14, -0.12, '#a8f0d0'], [0, -0.24, '#fff3c4']]) { C(g, x, y, 0.16); vol(g, c, x, y, 0.16); }
g.beginPath(); g.moveTo(-0.36, -0.04); g.lineTo(0.36, -0.04); g.lineTo(0.28, 0.46); g.lineTo(-0.28, 0.46); g.closePath(); lin(g, '#2ec4b6', -0.04, 0.46);
R(g, -0.38, -0.08, 0.76, 0.1, 0.04); lin(g, '#ffffff', -0.08, 0.02);
poly(g, [[0, 0.1], [0.03, 0.18], [0.11, 0.18], [0.05, 0.23], [0.07, 0.31], [0, 0.26], [-0.07, 0.31], [-0.05, 0.23], [-0.11, 0.18], [-0.03, 0.18]]); g.fillStyle = '#fff'; g.fill();
stick(g, 0.2, -0.46, 0.06, 0.26);
} },
{ id: 'churros', name: 'churros', sim: 'stick', draw(g) {
g.save(); g.rotate(0.35);
R(g, -0.09, -0.46, 0.18, 0.86, 0.09); vol(g, '#e3a14c', 0, -0.03, 0.4);
g.strokeStyle = 'rgba(150,80,20,.55)'; g.lineWidth = 0.02; for (const x of [-0.045, 0, 0.045]) { g.beginPath(); g.moveTo(x, -0.42); g.lineTo(x, 0.38); g.stroke(); }
R(g, -0.095, 0.14, 0.19, 0.27, 0.09); vol(g, '#5a3020', 0, 0.27, 0.15);
dots(g, '#fff6e0', [[-0.05, -0.3], [0.04, -0.2], [-0.03, -0.08], [0.05, 0.02], [-0.04, -0.38]], 0.014);
g.restore(); gloss(g, -0.1, -0.2, 0.025, 0.12, 0.35, 0.5);
} },
{ id: 'pirulitocoracao', name: 'pirulito de coração', sim: 'lolly', draw(g) {
stick(g, 0, 0.08, 0.06, 0.4);
g.beginPath(); g.moveTo(0, 0.14); g.bezierCurveTo(-0.46, -0.1, -0.24, -0.5, 0, -0.26); g.bezierCurveTo(0.24, -0.5, 0.46, -0.1, 0, 0.14); vol(g, '#ff2d6f', 0, -0.14, 0.34);
g.beginPath(); g.moveTo(0, 0.04); g.bezierCurveTo(-0.3, -0.12, -0.16, -0.38, 0, -0.2); g.bezierCurveTo(0.16, -0.38, 0.3, -0.12, 0, 0.04); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 0.02; g.stroke();
gloss(g, -0.15, -0.22, 0.06, 0.035, -0.7, 0.75);
} },
{ id: 'algodao', name: 'algodão-doce', sim: 'fluff', draw(g) {
stick(g, 0, 0.12, 0.05, 0.36);
for (const [x, y, r] of [[-0.2, -0.05, 0.15], [0.2, -0.05, 0.15], [0, -0.1, 0.2], [-0.13, -0.27, 0.15], [0.13, -0.27, 0.15], [0, -0.34, 0.13], [0, 0.08, 0.12]]) { C(g, x, y, r); vol(g, '#ffa6d6', x, y, r, false); }
g.globalAlpha = 0.5; for (const [x, y, r] of [[-0.1, -0.2, 0.08], [0.12, -0.08, 0.07]]) { C(g, x, y, r); g.fillStyle = '#d6b8ff'; g.fill(); } g.globalAlpha = 1;
gloss(g, -0.14, -0.3, 0.06, 0.03, -0.6, 0.6);
} },
{ id: 'jujuba', name: 'jujubas', sim: 'gummy', draw(g) {
for (const [x, y, c] of [[-0.18, 0.24, '#3fdc6e'], [0.18, 0.24, '#ffcc22'], [0, -0.05, '#ff3b5c'], [-0.2, -0.14, '#a868ff'], [0.2, -0.14, '#ff8a2a']]) {
g.beginPath(); g.moveTo(x - 0.15, y + 0.17); g.quadraticCurveTo(x - 0.17, y - 0.12, x, y - 0.15); g.quadraticCurveTo(x + 0.17, y - 0.12, x + 0.15, y + 0.17); g.closePath(); vol(g, c, x, y, 0.17);
dots(g, 'rgba(255,255,255,.85)', [[x - 0.05, y - 0.04], [x + 0.04, y + 0.06], [x - 0.02, y + 0.1]], 0.012); gloss(g, x - 0.06, y - 0.07, 0.03, 0.015, -0.6, 0.8);
}
} },
{ id: 'bombom', name: 'bombom', sim: 'brownball', draw(g) {
for (let i = 0; i < 9; i++) { const a = Math.PI * (0.05 + i * 0.1125); g.beginPath(); g.moveTo(0, 0.2); g.lineTo(Math.cos(a) * 0.4, 0.2 + Math.sin(a) * 0.28); g.lineTo(Math.cos(a + 0.11) * 0.4, 0.2 + Math.sin(a + 0.11) * 0.28); g.closePath(); g.fillStyle = i % 2 ? '#ffd23f' : '#e8a612'; g.fill(); }
C(g, 0, 0.0, 0.28); vol(g, '#6a3a1e', 0, 0.0, 0.28);
g.beginPath(); for (let x = -0.2; x <= 0.2; x += 0.05) g.lineTo(x, -0.12 + Math.sin(x * 40) * 0.03); g.strokeStyle = '#b9764a'; g.lineWidth = 0.03; g.stroke();
C(g, 0, -0.26, 0.05); vol(g, '#d99a5b', 0, -0.26, 0.05); gloss(g, -0.12, -0.1, 0.06, 0.03);
} },
{ id: 'picole2', name: 'picolé de duas cores', sim: 'pop', draw(g) {
stick(g, 0, 0.16, 0.08, 0.3);
g.save(); R(g, -0.19, -0.44, 0.38, 0.66, 0.18); g.clip();
g.fillRect(-1, -1, 0, 0); g.beginPath(); g.rect(-0.3, -0.5, 0.6, 0.36); vol(g, '#3fa7ff', 0, -0.3, 0.3, false);
g.beginPath(); g.rect(-0.3, -0.14, 0.6, 0.4); vol(g, '#ffe14d', 0, 0.04, 0.3, false); g.restore();
R(g, -0.19, -0.44, 0.38, 0.66, 0.18); g.strokeStyle = 'rgba(40,80,140,.5)'; g.lineWidth = 0.022; g.stroke();
gloss(g, -0.1, -0.3, 0.035, 0.1, 0.05, 0.6);
} },
];
export { sh };
