const LS = {
get(k, d = null) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
del(k) { try { localStorage.removeItem(k); } catch {} },
};
const key = (name) => name.trim().toLowerCase();
let listeners = [];
let flushing = null;
let worldT = 0;
export const COINS_PER_STAR = 5;
const gameSpent = (games) => Object.values(games || {}).reduce((a, g) => a + (+(g && g.spent) || 0), 0);
const gameStars = (games) => Object.values(games || {}).reduce((a, g) => a + Object.values((g && g.levels) || {}).reduce((x, y) => x + (+y || 0), 0), 0);
function mergeGames(a, b) {
const out = { ...(a || {}) };
for (const [id, g] of Object.entries(b || {})) {
const lv = { ...((out[id] && out[id].levels) || {}) };
for (const [n, st] of Object.entries((g && g.levels) || {})) lv[n] = Math.max(lv[n] || 0, Math.min(3, +st || 0));
out[id] = { levels: lv, spent: Math.max(+(out[id] && out[id].spent) || 0, +(g && g.spent) || 0) };
}
return out;
}
export function emptyWorld() {
return { map: 'cidade', x: null, y: null, dir: 'baixo', data: { coins: [], clues: [], items: [], missions: {}, flags: {}, bonus: 0 } };
}
function mergeWorld(local, srv) {
const a = local || emptyWorld(), b = srv || {};
const ad = a.data || {}, bd = b.data || {};
const missions = { ...(bd.missions || {}) };
for (const [k, v] of Object.entries(ad.missions || {})) if (missions[k] !== 'feita') missions[k] = v;
const w = {
map: a.x != null ? a.map : (b.map || 'cidade'), x: a.x != null ? a.x : b.x ?? null, y: a.x != null ? a.y : b.y ?? null, dir: a.x != null ? a.dir : b.dir || 'baixo',
data: {
coins: [...new Set([...(ad.coins || []), ...(bd.coins || [])])],
clues: [...new Set([...(ad.clues || []), ...(bd.clues || [])])],
items: ad.items || bd.items || [],
missions, flags: { ...(bd.flags || {}), ...(ad.flags || {}) }, bonus: Math.max(ad.bonus || 0, bd.bonus || 0),
},
};
return w;
}
export const store = {
s: null, // sessao atual
status: 'ok', // ok | pending | offline
onChange(fn) { listeners.push(fn); },
emit() { listeners.forEach((f) => f(this)); },
saveKey() { return 'mda_save_' + key(this.s.name); },
queueKey() { return 'mda_queue_' + key(this.s.name); },
persist() {
if (!this.s) return;
const { name, token, player, character, progress, achievements, invite, world, games } = this.s;
LS.set(this.saveKey(), { name, token, player, character, progress, achievements, invite, world, games });
LS.set('mda_last', { name });
this.emit();
},
queue() { return this.s ? LS.get(this.queueKey(), []) : []; },
setQueue(q) { LS.set(this.queueKey(), q); },
push(op) {
let q = this.queue();
if (op.type === 'world') q = q.filter((o) => o.type !== 'world');
if (op.type === 'games') q = q.filter((o) => !(o.type === 'games' && o.data.game === op.data.game)); // so vale o ultimo estado do mundo
q.push(op); this.setQueue(q); this.status = 'pending'; this.emit();
},
lastName() { const l = LS.get('mda_last'); return l && l.name; },
applyServer(data) {
const prog = { ...(this.s.progress || {}) };
for (const r of data.progress || []) {
const cur = prog[r.level_id];
prog[r.level_id] = cur ? best(cur, r) : { stars: r.stars, coins: r.coins, time_ms: r.time_ms, clues: r.clues };
}
this.s.player = data.player;
this.s.token = data.token;
this.s.character = data.character || this.s.character || null;
this.s.progress = prog;
this.s.achievements = [...new Set([...(this.s.achievements || []), ...(data.achievements || [])])];
if (data.world !== undefined) this.s.world = mergeWorld(this.s.world, data.world);
if (data.minigames) this.s.games = mergeGames(this.s.games, data.minigames);
},
async enter(name, invite) {
name = name.replace(/\s+/g, ' ').trim();
const saved = LS.get('mda_save_' + key(name));
let res;
try {
res = await api('/api/players', { name, invite: invite || undefined });
} catch (e) {
res = null; // sem rede / sem banco
}
if (res && res.ok) {
const d = res.data;
this.s = { name: d.player.name, progress: {}, achievements: [], world: emptyWorld(), games: {}, ...(saved || {}) };
this.s.name = d.player.name;
if (!this.s.world) this.s.world = emptyWorld();
this.applyServer(d);
const local = saved && saved.progress ? saved.progress : {};
const q = this.queue().filter((o) => o.type !== 'enter');
for (const [lvl, r] of Object.entries(local)) {
const srv = (d.progress || []).find((x) => x.level_id === lvl);
if (!srv || r.stars > srv.stars || r.coins > srv.coins || r.clues > srv.clues) q.push({ type: 'progress', data: { level_id: lvl, ...r } });
}
if (saved && saved.character && !d.character) q.push({ type: 'character', data: saved.character });
if ((saved && saved.achievements || []).some((a) => !(d.achievements || []).includes(a))) q.push({ type: 'progress', data: { achievements: saved.achievements } });
if (saved && saved.world) q.push({ type: 'world', data: this.worldPayload() });
for (const [id, g] of Object.entries((saved && saved.games) || {})) {
const srv = ((d.minigames || {})[id] || {}).levels || {};
const srvSpent = +(((d.minigames || {})[id] || {}).spent) || 0;
if ((g.spent || 0) > srvSpent || Object.entries(g.levels || {}).some(([n, st]) => st > (srv[n] || 0))) q.push({ type: 'games', data: { game: id, levels: g.levels, spent: g.spent || 0 } });
}
this.setQueue(q);
this.status = q.length ? 'pending' : 'ok';
this.persist();
if (q.length) this.flush();
return { ok: true, created: d.created };
}
if (res && !res.ok && res.data && res.data.error && res.status !== 503 && res.status < 500) {
return { ok: false, error: res.data && res.data.error };
}
this.s = saved || { name, token: null, player: { name, local: true }, character: null, progress: {}, achievements: [], games: {} };
if (!this.s.games) this.s.games = {};
if (!this.s.world) this.s.world = emptyWorld();
if (!this.s.token) this.s.invite = invite || null;
this.status = 'offline';
this.persist();
return { ok: true, created: !saved, offline: true };
},
logout() { this.saveWorldNow(); this.s = null; LS.del('mda_last'); this.emit(); },
saveCharacter(c) {
this.s.character = c;
this.persist();
this.push({ type: 'character', data: c });
return this.flush();
},
saveProgress(levelId, r, newAch) {
if (levelId) {
const cur = this.s.progress[levelId];
this.s.progress[levelId] = cur ? best(cur, r) : { ...r };
}
const add = newAch.filter((a) => !this.s.achievements.includes(a));
this.s.achievements.push(...add);
this.persist();
this.push({ type: 'progress', data: levelId ? { level_id: levelId, ...r, achievements: this.s.achievements } : { achievements: this.s.achievements } });
return this.flush();
},
addAchievements(list) {
const add = list.filter((a) => !this.s.achievements.includes(a));
if (!add.length) return [];
this.saveProgress(null, null, add);
return add;
},
world() { if (!this.s.world) this.s.world = emptyWorld(); return this.s.world; },
worldPayload() { const w = this.world(); return { map: w.map, x: w.x, y: w.y, dir: w.dir, data: w.data }; },
saveWorld(patch = {}, now = false) {
const w = this.world();
Object.assign(w, patch);
this.persist();
const send = () => { worldT = 0; if (!this.s) return; this.push({ type: 'world', data: this.worldPayload() }); this.flush(); };
if (now) { clearTimeout(worldT); send(); } else if (!worldT) worldT = setTimeout(send, 12000);
},
saveWorldNow() { if (this.s && worldT) { clearTimeout(worldT); worldT = 0; this.push({ type: 'world', data: this.worldPayload() }); this.flush(); } },
games(id) {
if (!this.s.games) this.s.games = {};
if (!this.s.games[id]) this.s.games[id] = { levels: {} };
return this.s.games[id];
},
saveGame(id, level, stars) {
const g = this.games(id), prev = g.levels[level] || 0;
const gained = Math.max(0, stars - prev);
if (gained) {
g.levels[level] = stars;
this.persist();
this.push({ type: 'games', data: { game: id, levels: g.levels, spent: g.spent || 0 } });
this.flush();
}
return { gainedStars: gained, gainedCoins: gained * COINS_PER_STAR, best: Math.max(prev, stars), first: !prev };
},
spendCoins(id, amount) {
if (this.totals().coins < amount) return false;
const g = this.games(id); g.spent = (g.spent || 0) + amount;
this.persist();
this.push({ type: 'games', data: { game: id, levels: g.levels, spent: g.spent } });
this.flush();
return true;
},
totals() {
const p = this.s ? Object.values(this.s.progress || {}) : [];
const wd = (this.s && this.s.world && this.s.world.data) || {};
const gs = gameStars(this.s && this.s.games);
return {
stars: p.reduce((a, b) => a + (b.stars || 0), 0) + gs,
coins: p.reduce((a, b) => a + (b.coins || 0), 0) + (wd.coins || []).length + (wd.bonus || 0) + gs * COINS_PER_STAR - gameSpent(this.s && this.s.games),
done: p.length,
};
},
flush() {
if (!this.s) return Promise.resolve();
if (flushing) return flushing;
flushing = (async () => {
try {
if (!this.s.token) {
let r;
try { r = await api('/api/players', { name: this.s.name, invite: this.s.invite || undefined }); }
catch { this.status = 'offline'; return; }
if (!r.ok) { this.status = (r.data && r.data.error && r.status < 500 && r.status !== 503) ? 'pending' : 'offline'; return; }
const keepChar = this.s.character;
this.applyServer(r.data);
if (keepChar && !r.data.character) this.push({ type: 'character', data: keepChar });
for (const [lvl, v] of Object.entries(this.s.progress)) this.push({ type: 'progress', data: { level_id: lvl, ...v, achievements: this.s.achievements } });
this.push({ type: 'world', data: this.worldPayload() });
for (const [id, g] of Object.entries(this.s.games || {})) this.push({ type: 'games', data: { game: id, levels: g.levels, spent: g.spent || 0 } });
this.persist();
}
let q = this.queue();
while (q.length) {
const op = q[0];
const url = op.type === 'character' ? '/api/characters' : op.type === 'world' ? '/api/world' : op.type === 'games' ? '/api/minigames' : '/api/progress';
let r;
try { r = await api(url, { ...op.data, token: this.s.token }); }
catch { this.status = 'offline'; this.emit(); return; }
if (r.status >= 500 || !r.data) { this.status = 'offline'; this.emit(); return; }
if (r.status === 401) { this.s.token = null; this.persist(); this.status = 'pending'; return; }
if (r.ok && op.type !== 'world') this.applyServer(r.data);
q = this.queue(); q.shift(); this.setQueue(q);
}
this.status = 'ok';
this.persist();
} finally { flushing = null; this.emit(); }
})();
return flushing;
},
async leaderboard() {
try {
const r = await api('/api/leaderboard');
if (r.ok) return { online: true, top: r.data.top };
} catch {}
const top = [];
try {
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k.startsWith('mda_save_')) continue;
const v = LS.get(k); if (!v) continue;
const p = Object.values(v.progress || {});
const wd = (v.world && v.world.data) || {};
top.push({ name: v.name, hero: v.character && v.character.hero, visual: v.character && v.character.visual,
stars: p.reduce((a, b) => a + b.stars, 0) + gameStars(v.games), coins: p.reduce((a, b) => a + b.coins, 0) + (wd.coins || []).length + (wd.bonus || 0) + gameStars(v.games) * COINS_PER_STAR - gameSpent(v.games) });
}
} catch {}
top.sort((a, b) => b.stars - a.stars || b.coins - a.coins);
return { online: false, top: top.slice(0, 10) };
},
presence(area, x, y) {
if (!this.s || !this.s.token) return;
api('/api/presence', { token: this.s.token, area, x: Math.round(x), y: Math.round(y) }).catch(() => {});
},
};
function best(a, b) {
return {
stars: Math.max(a.stars || 0, b.stars || 0),
coins: Math.max(a.coins || 0, b.coins || 0),
clues: Math.max(a.clues || 0, b.clues || 0),
time_ms: Math.min(a.time_ms || Infinity, b.time_ms || Infinity) === Infinity ? null : Math.min(a.time_ms || Infinity, b.time_ms || Infinity),
};
}
async function api(url, payload) {
const ctl = new AbortController();
const t = setTimeout(() => ctl.abort(), 9000);
try {
const r = await fetch(url, payload ? {
method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctl.signal,
} : { signal: ctl.signal });
let data = null;
try { data = await r.json(); } catch {}
if (data === null && r.ok) throw new Error('resposta invalida');
return { ok: r.ok, status: r.status, data };
} finally { clearTimeout(t); }
}
window.addEventListener('online', () => store.flush());
window.addEventListener('pagehide', () => store.saveWorldNow());
setInterval(() => { if (store.s && store.status !== 'ok') store.flush(); }, 20000);
