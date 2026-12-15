const KEY = 'mda_theme';
const mq = matchMedia('(prefers-color-scheme: dark)');
const saved = () => { try { const v = localStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : null; } catch { return null; } };
export const isDark = () => (saved() || (mq.matches ? 'dark' : 'light')) === 'dark';
export function applyTheme() {
const s = saved();
if (s) document.documentElement.dataset.theme = s; else delete document.documentElement.dataset.theme;
const dark = isDark();
document.querySelectorAll('[data-theme-toggle]').forEach((b) => {
b.innerHTML = `<span class="ti">${dark ? '☀️' : '🌙'}</span><span class="tl">${dark ? 'Modo claro' : 'Modo escuro'}</span>`;
b.setAttribute('aria-label', dark ? 'Mudar para o modo claro' : 'Mudar para o modo escuro');
b.title = b.getAttribute('aria-label');
});
}
export function toggleTheme() {
const nt = isDark() ? 'light' : 'dark';
try { localStorage.setItem(KEY, nt); } catch {}
applyTheme();
}
export function themeButton() {
const b = document.createElement('button'); b.type = 'button'; b.className = 'theme-pill'; b.setAttribute('data-theme-toggle', '');
applyTheme.call(null); setTimeout(applyTheme); return b;
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-theme-toggle]')) toggleTheme(); });
mq.addEventListener ? mq.addEventListener('change', applyTheme) : mq.addListener(applyTheme);
applyTheme();
