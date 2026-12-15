let on = false;
let real = false; // tela cheia de verdade (API do navegador) ou só o modo de tela do jogo (iPhone)
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
export function enterFS() {
const el = document.documentElement;
el.classList.add('fs-on'); on = true;
window.scrollTo(0, 0);
const coarse = matchMedia('(pointer: coarse)').matches;
try {
if (el.requestFullscreen && !fsEl()) {
const r = el.requestFullscreen({ navigationUI: 'hide' });
if (r && r.then) r.then(() => { real = true; if (coarse) lockLandscape(); }).catch(() => {});
} else if (el.webkitRequestFullscreen && !fsEl()) {
el.webkitRequestFullscreen(); real = true; // Safari do iPad (sem promessa)
} else if (coarse) lockLandscape();
} catch {}
mostraSair();
iosTip();
}
function lockLandscape() { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => {}); } catch {} }
export function exitFS() {
document.documentElement.classList.remove('fs-on'); on = false; real = false;
try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch {}
try {
if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
} catch {}
escondeSair();
}
export const isFS = () => on;
// Saiu da tela cheia pelo ESC, pelo gesto de voltar do celular ou pelo botão do sistema:
// desliga também o modo de tela do jogo, para os botões voltarem a funcionar.
function aoMudar() { if (!fsEl() && on && real) { exitFS(); window.dispatchEvent(new Event('mda-fs-saiu')); } }
document.addEventListener('fullscreenchange', aoMudar);
document.addEventListener('webkitfullscreenchange', aoMudar);
// ESC também sai do modo de tela do jogo quando o navegador não tem tela cheia de verdade (iPhone, PC sem permissão)
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && on && !fsEl()) { exitFS(); window.dispatchEvent(new Event('mda-fs-saiu')); } });
// botãozinho sempre visível para sair (fica acima de qualquer aviso, até do "gire o celular")
let btn = null;
function mostraSair() {
if (btn) return;
btn = document.createElement('button'); btn.type = 'button'; btn.className = 'fs-sair'; btn.textContent = '✕ tela cheia'; btn.setAttribute('aria-label', 'Sair da tela cheia (ESC)');
btn.style.cssText = 'position:fixed;z-index:95;left:50%;bottom:max(6px,env(safe-area-inset-bottom));transform:translateX(-50%);border:0;border-radius:999px;padding:4px 12px;font:800 12px system-ui,sans-serif;background:rgba(30,16,60,.55);color:#fff;opacity:.75;touch-action:manipulation';
btn.addEventListener('click', (e) => { e.stopPropagation(); exitFS(); window.dispatchEvent(new Event('mda-fs-saiu')); });
document.body.appendChild(btn);
}
function escondeSair() { if (btn) { btn.remove(); btn = null; } }
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = () => navigator.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
function iosTip() {
if (!isIOS() || installed()) return;
try { if (localStorage.getItem('mda_tip_ios')) return; localStorage.setItem('mda_tip_ios', '1'); } catch { return; }
const d = document.createElement('div'); d.className = 'ios-tip'; d.setAttribute('role', 'status');
d.textContent = 'Para tela cheia no iPhone/iPad: Compartilhar → Adicionar à Tela de Início';
const bye = () => { d.classList.add('out'); setTimeout(() => d.remove(), 400); };
d.addEventListener('click', bye); document.body.appendChild(d); setTimeout(bye, 7000);
}
