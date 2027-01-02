// LOCAL-SETUP-TEAMS-COURTYARD: on a portrait phone, the teams step of a local game: a courtyard at night, a pool, and the players on cushions.
// Every other view (landscape, large screens) keeps the cards in app.js. Loaded before app.js; its helpers are used at call time.
// The page works on its own draft, where every player has an id, so two people with one name stay two people. The draft goes to
// state.teams when a game starts, or when the phone is turned and the other view has to show it. Each team then carries `who`:
// what every member is ('s' an unnamed place, 'f' a friend, 'g' a guest). Only that mark says so, never the text of a name.
(function(){
'use strict';
const DIR = 'assets/persian/teams/', MAXT = 10, MINT = 2, MAXM = 10, MINM = 2, NAMEMAX = 14;
const $ = (s, r) => (r || root).querySelector(s), $$ = s => [...root.querySelectorAll(s)];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = (d, x) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x || ''}>${d}</svg>`;
const orn = c => `<svg class="tv-or" viewBox="0 0 26 34" fill="none" stroke="${c}" stroke-width="1.8" aria-hidden="true"><path d="M23 17c-4 0-6-3-9-8 0 4-2 6-7 8 5 2 7 4 7 8 3-5 5-8 9-8zM14 9c1-3 0-5-2-7-1 3-1 5 2 7zm0 16c1 3 0 5-2 7-1-3-1-5 2-7z"/></svg>`;
const sprig = x => `<svg viewBox="0 0 40 18" aria-hidden="true" ${x || ''}><path d="M2 12c10 4 18-6 28-4" fill="none" stroke="#5d7a3c" stroke-width="1.6"/><path d="M10 13c1-5 5-5 7-5-1 4-3 5-7 5zM20 10c-1-4 2-6 4-7 1 4-1 6-4 7zM15 12c3 1 5 3 5 5-3 0-5-2-5-5z" fill="#6f8f45"/><path d="M29 8c0-5 3-6 5-6 3 1 5 4 3 8-3 3-7 2-8-2z" fill="#d0393f"/></svg>`;
const I = {
  plus: S('<path d="M12 4v16M4 12h16"/>', 'style="stroke-width:3.6"'), x: S('<path d="M6 6l12 12M18 6L6 18"/>', 'style="stroke-width:3"'),
  back: S('<path d="M4 12H19M13 5l7 7-7 7"/>', 'style="stroke-width:3"'), find: S('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5"/>'),
  ok: S('<path d="M5 13l5 5L20 7"/>', 'style="stroke-width:4"'), pen: S('<path d="M4 20l1-5L16 4l4 4L9 19z"/>', 'class="tv-pen" style="stroke-width:2.2"'),
  mix: '<svg class="tv-ic" viewBox="0 0 34 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M31 6H24C16 6 16 18 8 18H3M31 18H24C21 18 19 16.5 17.6 14.6M3 6h5c3 0 5 1.5 6.4 3.4M27 2l4.5 4-4.5 4M27 14l4.5 4-4.5 4"/></svg>',
  go: '<svg class="tv-ic" viewBox="0 0 34 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M31 12H4M12 4l-9 8 9 8"/></svg>',
  flo: '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="#4fc7c6" stroke="#fff" stroke-width="1.3">' + [45, 135, 225, 315].map(a => `<path transform="rotate(${a} 16 16)" d="M16 16c-4-3-4-7 0-11 4 4 4 8 0 11z"/>`).join('') + '</g><g fill="#0d5f73" stroke="#fff" stroke-width="1.3">' + [0, 90, 180, 270].map(a => `<path transform="rotate(${a} 16 16)" d="M16 16c-4-4-4-9 0-14 4 5 4 10 0 14z"/>`).join('') + '</g><circle cx="16" cy="16" r="2.6" fill="#ffe08a"/></svg>'
};
const icon = t => `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#fdf1d3"/><text x="16" y="23" font-size="19" text-anchor="middle">${TEAM_ICONS[t.c]}</text></svg>`;

// ---- the draft ----
let P = {}, seq = 0, tid = 0, st = null, sel = '', vis = [], undo = [], friends = new Map();      // friends: the name in the friends list -> the player's id
let base = '';                       // what state.teams looked like when the draft was made from it, or written to it
let root = null, busy = false, eat = 0, g = null;
const sig = () => JSON.stringify(state.teams.map(t => [t.id, t.name, t.members]));
const addP = (name, o) => { const id = 'p' + (++seq); P[id] = Object.assign({ id, name, friend: '', slot: false }, o); return id; };
const isSlot = id => P[id].slot === true;
const slotIn = t => t.m.findIndex(isSlot);
const addSlot = n => addP('بازیکن ' + faNum(n), { slot: true });
// room for somebody who comes from outside the teams: a free seat, or an unnamed place to take over
const canJoin = t => t.m.length < MAXM || slotIn(t) >= 0;
const T = id => st.teams.find(t => t.id === id), teamOf = p => st.teams.find(t => t.m.includes(p));

function load(){
  P = {}; seq = 0; undo = []; friends = new Map(); st = { teams: [], guests: [] };
  loadFriends().forEach(f => { if(!friends.has(f.name)) friends.set(f.name, addP(f.name, { friend: f.name })); });
  const taken = new Set();
  state.teams.slice(0, MAXT).forEach((t, i) => {
    const names = t.members.slice(0, MAXM).map(String), who = Array.isArray(t.who) ? t.who.filter(Array.isArray) : [];
    const count = (l, n) => l.filter(x => x === n).length, marks = who.map(w => w[1]), at = {};
    let c = TEAM_COLORS.indexOf(t.color); if(c < 0) c = i;
    const x = { id: 't' + (++tid), gid: t.id, name: String(t.name || '').trim() || 'تیم ' + faNum(i + 1), c, m: [] };
    x.m = names.map((n, k) => {
      // the mark of a member counts only while there is no doubt whose it is; the other views change names without it
      let w = null;
      if(count(names, n) === count(marks, n)){ at[n] = marks.indexOf(n, at[n] === undefined ? 0 : at[n] + 1); w = who[at[n]]; }
      const v = n.trim();
      if(!v || v === '—' || (w && w[0] === 's')) return v && v !== '—' ? addP(v, { slot: true }) : addSlot(k + 1);
      if(w && w[0] === 'f' && friends.has(w[2]) && !taken.has(w[2])){ taken.add(w[2]); const id = friends.get(w[2]); P[id].name = v; return id; }
      return addP(v);
    });
    while(x.m.length < MINM) x.m.push(addSlot(x.m.length + 1));
    st.guests.push(...x.m.filter(p => !P[p].friend));
    st.teams.push(x);
  });
  sel = st.teams[0].id; vis = st.teams.slice(0, 2).map(t => t.id); base = sig();
}
// the friends list may have changed since the page was last open; somebody taken off it stays in a team as a guest
function syncFriends(){
  const now = loadFriends().map(f => f.name); let ch = false;
  now.forEach(n => { if(!friends.has(n)){ friends.set(n, addP(n, { friend: n })); ch = true; } });
  friends.forEach((id, n) => { if(!now.includes(n)){ friends.delete(n); P[id].friend = ''; if(teamOf(id)) st.guests.push(id); ch = true; } });
  if(ch) undo = [];
}
function apply(){
  if(!st) return;
  const used = new Set(), nid = t => { let n = t.gid; if(n === undefined || used.has(n)){ n = 1; while(used.has(n) || st.teams.some(x => x !== t && x.gid === n)) n++; } used.add(n); return t.gid = n; };
  const teams = st.teams.map(t => ({
    id: nid(t), name: t.name, color: TEAM_COLORS[t.c], icon: TEAM_ICONS[t.c], members: t.m.map(p => P[p].name),
    who: t.m.map(p => { const q = P[p]; return q.friend ? ['f', q.name, q.friend] : [q.slot ? 's' : 'g', q.name]; }),
    position: 0, score: 0, describerIdx: 0, timerOverride: null, mods: {}
  }));
  // a paused game keeps its own teams until a new game starts
  if(state.hasActiveGame && !state.winner && !state.pausedTeams) state.pausedTeams = state.teams;
  state.teams = teams; base = sig();
}
// called by startGame: the draft counts only if nobody has changed the teams in another view after it
function tvStart(){ if(st && state.screen === 'setup' && base === sig()){ apply(); undo = []; } }

const snap = () => JSON.stringify({ st, sel, vis, names: Object.values(P).map(p => [p.id, p.name, p.slot === true]) });
const keep = () => { undo.push(snap()); if(undo.length > 30) undo.shift(); };
function stepBack(){
  if(!undo.length || busy) return;
  const o = JSON.parse(undo.pop());
  st = o.st; sel = o.sel; vis = o.vis; o.names.forEach(([i, n, s]) => { P[i].name = n; P[i].slot = s; });
  closeSheet(); draw(); toast('برگشت به حالت قبل');
}
function fixVis(){
  vis = vis.filter(T); if(!T(sel)) sel = vis[0] || st.teams[0].id;
  for(const t of st.teams) if(vis.length < 2 && !vis.includes(t.id)) vis.push(t.id);
  if(!vis.includes(sel)) vis[0] = sel;
}
function pick(id){
  if(!vis.includes(id)) vis[vis[0] === sel ? 1 : 0] = id;
  sel = id; draw();
  const b = $(`.tv-tab[data-t="${id}"]`); if(b) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
}

// ---- changes ----
function put(pid, to){
  const a = teamOf(pid), b = T(to); if(!b || a === b) return false;
  const s = !a && !isSlot(pid) ? slotIn(b) : -1;      // somebody new first takes an unnamed place
  if(s < 0 && b.m.length >= MAXM){ toast(`تیم «${b.name}» پر است`); return false; }
  keep(); if(a) a.m.splice(a.m.indexOf(pid), 1);
  if(s >= 0){ const x = b.m[s]; b.m[s] = pid; st.guests = st.guests.filter(q => q !== x); } else b.m.push(pid);
  draw(); toast(a ? `«${P[pid].name}» رفت به تیم «${b.name}»` : `«${P[pid].name}» به تیم «${b.name}» اضافه شد`, true); return true;
}
function takeOut(pid){
  const a = teamOf(pid); if(!a) return;
  if(a.m.length <= MINM){ toast(`هر تیم حداقل ${faNum(MINM)} بازیکن می‌خواهد`); return; }
  keep(); a.m.splice(a.m.indexOf(pid), 1); closeSheet(); draw(); toast(`«${P[pid].name}» از تیم بیرون آمد`, true);
}
function dropGuest(pid){
  keep(); const a = teamOf(pid); if(a) a.m.splice(a.m.indexOf(pid), 1);
  st.guests = st.guests.filter(x => x !== pid); closeSheet(); draw(); toast(`«${P[pid].name}» حذف شد`, true);
}
function addTeam(){
  if(busy) return; if(st.teams.length >= MAXT){ toast(`حداکثر ${faNum(MAXT)} تیم`); return; }
  keep(); const used = st.teams.map(t => t.c), c = TEAM_COLORS.findIndex((_, i) => !used.includes(i));
  let n = st.teams.length + 1; while(st.teams.some(t => t.name === 'تیم ' + faNum(n))) n++;
  const m = [1, 2].map(addSlot); st.guests.push(...m);
  const t = { id: 't' + (++tid), name: 'تیم ' + faNum(n), c, m }; st.teams.push(t); pick(t.id); toast(`«${t.name}» اضافه شد`, true);
}
function delTeam(id){
  if(st.teams.length <= MINT){ toast(`حداقل ${faNum(MINT)} تیم لازم است`); return; }
  keep(); const t = T(id); st.guests = st.guests.filter(q => !(t.m.includes(q) && isSlot(q))); st.teams = st.teams.filter(x => x !== t);
  fixVis(); closeSheet(); draw(); toast(`تیم «${t.name}» حذف شد؛ بازیکن‌هایش در فهرست ماندند`, true);
}
function addGuest(name, to){
  const t = T(to); name = name.trim().slice(0, NAMEMAX); const s = name ? slotIn(t) : -1;
  if(s < 0 && t.m.length >= MAXM){ toast(!name && slotIn(t) >= 0 ? 'برای این جا یک نام بنویس' : `تیم «${t.name}» پر است`); return false; }
  keep(); let id;
  if(name) id = addP(name); else { let k = t.m.length + 1; while(t.m.some(x => P[x].name === 'بازیکن ' + faNum(k))) k++; id = addSlot(k); }
  if(s >= 0){ const x = t.m[s]; t.m[s] = id; st.guests = st.guests.filter(q => q !== x); } else t.m.push(id);
  st.guests.push(id); draw(); toast(`«${P[id].name}» به تیم «${t.name}» اضافه شد`, true); return true;
}

// ---- random split: only the players already in teams; the sizes differ by one at most ----
function deal(){
  const all = shuffled(st.teams.flatMap(t => t.m), Math.random), k = st.teams.length, out = st.teams.map(() => []), start = Math.floor(Math.random() * k);
  all.forEach((p, i) => out[(i + start) % k].push(p)); return out;
}
async function split(){
  if(busy) return; const n = st.teams.reduce((a, t) => a + t.m.length, 0), k = st.teams.length, me = root;
  if(n < k * MINM){ toast(`برای ${faNum(k)} تیم حداقل ${faNum(k * MINM)} بازیکن لازم است`); return; }
  const key = l => l.map(m => [...m].sort().join()).join('|'), was = key(st.teams.map(t => t.m));
  keep(); const from = {}; $$('.tv-seat .tv-pic').forEach(e => { if(inBox(e)) from[e.dataset.pic] = e.getBoundingClientRect(); });
  let o; for(let i = 0; i < 8; i++){ o = deal(); if(key(o) !== was) break; }
  st.teams.forEach((t, i) => t.m = o[i]); draw();
  if(!calm()){
    busy = true;
    try {
      me.classList.add('tv-busy');
      const c = $('.tv-scene').getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2;
      const ids = [...new Set([...Object.keys(from), ...$$('.tv-seat .tv-pic').filter(inBox).map(e => e.dataset.pic)])];
      await Promise.all(ids.map((id, i) => {
        const s = from[id] || tabBox(null, cx, cy), d = $$('.tv-seat .tv-pic').find(e => e.dataset.pic === id && inBox(e)), e = d ? d.getBoundingClientRect() : tabBox(teamOf(id) && teamOf(id).id, cx, cy);
        const f = pic(id), z = Math.max(s.width, 40); f.classList.add('tv-fly'); f.style.cssText = `width:${z}px;height:${z}px;font-size:${z * .5}px`; me.append(f);
        const at = (x, y, q) => `translate(${x - z / 2}px,${y - z / 2}px) scale(${q})`, a = i / ids.length * 6.283, R = Math.min(c.width, c.height) * .2, fr = [at(s.left + s.width / 2, s.top + s.height / 2, 1)];
        for(let q = 0; q < 4; q++) fr.push(at(cx + Math.cos(a + q * 1.1) * R, cy + Math.sin(a + q * 1.1) * R * .8, .72));
        fr.push(at(e.left + e.width / 2, e.top + e.height / 2, e.width / z));
        return f.animate(fr.map(t => ({ transform: t })), { duration: 1150, delay: i * 25, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' }).finished.catch(() => {});
      }));
    } finally { me.classList.remove('tv-busy'); me.querySelectorAll('.tv-fly').forEach(x => x.remove()); busy = false; }
    if(me !== root || !me.isConnected) return;
  }
  const z = st.teams.map(t => t.m.length), lo = Math.min(...z), hi = Math.max(...z);
  toast(lo === hi ? `تقسیم شد؛ هر تیم ${faNum(lo)} نفر` : `تقسیم شد؛ تیم‌ها ${faNum(lo)} یا ${faNum(hi)} نفره‌اند`, true);
}
const inBox = e => { const b = e.closest('.tv-seats').getBoundingClientRect(), r = e.getBoundingClientRect(); return r.top >= b.top - 8 && r.bottom <= b.bottom + 8; };
const tabBox = (id, x, y) => { const b = id && $(`.tv-tab[data-t="${id}"]`), r = b ? b.getBoundingClientRect() : { left: x, top: y, width: 0, height: 0 }; return { left: r.left + r.width / 2 - 10, top: r.top + r.height / 2 - 10, width: 20, height: 20 }; };

// ---- drawing ----
// neither a friend nor a guest of a local game has a picture of their own in the game, and a name does not tell who somebody is: the first letter is shown
function pic(id){
  const w = el('<span class="tv-pic" aria-hidden="true"><span></span></span>');
  w.firstChild.textContent = Array.from(P[id].name.trim() || '؟')[0]; w.dataset.pic = id; return w;
}
function seat(id, t){
  const b = el('<button type="button" class="tv-seat"><i class="tv-cu"></i><span class="tv-plate"><b></b></span></button>');
  $('.tv-cu', b).style.backgroundImage = `url(${DIR}cushion-${String(t.c + 1).padStart(2, '0')}.webp)`;
  b.dataset.p = id; b.insertBefore(pic(id), b.lastChild); $('b', b).textContent = P[id].name;
  if(P[id].name.length > 8) b.classList.add('tv-long');
  b.setAttribute('aria-label', `${P[id].name}، تیم ${t.name}`); return b;
}
function tab(t){
  const b = el(`<button type="button" class="tv-tab">${icon(t)}<b></b><span class="tv-cnt">${faNum(t.m.length)}</span></button>`);
  b.style.setProperty('--c', TEAM_COLORS[t.c]); b.dataset.t = t.id; $('b', b).textContent = t.name; return b;
}
function draw(){
  const row = $('.tv-row'), sx = row.scrollLeft;
  row.replaceChildren(...st.teams.map(t => {
    const on = t.id === sel, b = tab(t); b.classList.toggle('tv-on', on); b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', `تیم ${t.name}، ${faNum(t.m.length)} بازیکن${on ? '، برای ویرایش دوباره بزن' : ''}`);
    if(on) $('b', b).insertAdjacentHTML('afterend', I.pen); return b;
  })); row.scrollLeft = sx;
  const f = $('.tv-frow'), fx = f.scrollLeft;
  f.replaceChildren(el(`<button type="button" class="tv-fr tv-fadd" aria-label="افزودن بازیکن با نام"><span>${I.plus}</span><b>افزودن</b></button>`), ...pool().map(chip)); f.scrollLeft = fx;
  // the friends row is filled before this: it takes its height from the pool
  const H = $('.tv-scene').clientHeight, W = $('.tv-scene').clientWidth * .36;
  $$('.tv-side').forEach((s, i) => {
    const t = T(vis[i]), n = t.m.length, old = $('.tv-seats', s), top = old && s.dataset.t === t.id ? old.scrollTop : 0, many = n > 2, z = Math.min(W, (H - 10) / 2);
    s.dataset.t = t.id; s.style.setProperty('--sz', Math.max(many ? Math.min(z, (H - 44) / 1.72) : z, 92) + 'px'); s.classList.toggle('tv-many', many);
    const list = el('<div class="tv-seats"></div>'); list.append(...t.m.map(p => seat(p, t)));
    for(let k = n; k < MINM; k++){ const e = el('<button type="button" class="tv-seat tv-empty" aria-label="جای خالی، افزودن بازیکن"><span>جای<br>خالی</span></button>'); e.dataset.add = t.id; list.append(e); }
    s.replaceChildren(list);
    if(many){ const a = el('<button type="button" class="tv-all"></button>'); a.textContent = `همهٔ ${faNum(n)} نفر`; a.dataset.all = t.id; s.append(a); }
    list.scrollTop = top;
  });
  $('.tv-undo').hidden = !undo.length;
}
// friends first; a guest typed by hand stays in the row until deleted, so nobody disappears
const pool = () => [...friends.values()].concat(st.guests.filter(x => !isSlot(x)));
function chip(id){
  const t = teamOf(id), b = el('<button type="button" class="tv-fr"><b></b></button>'); b.dataset.f = id; b.prepend(pic(id)); $('b', b).textContent = P[id].name;
  if(t){ const x = el(`<span class="tv-bdg">${t.id === sel ? I.ok : icon(t)}</span>`); x.style.setProperty('--c', TEAM_COLORS[t.c]); b.append(x); }
  b.setAttribute('aria-label', P[id].name + (t ? `، در تیم ${t.name}` : '، در تیمی نیست')); return b;
}

// ---- sheets ----
let veil = null, was = null;
function closeSheet(){ if(!veil) return false; veil.remove(); veil = null; if(was && was.isConnected) was.focus({ preventScroll: true }); was = null; return true; }
function sheet(title, fill){
  dropToast(); was = was || document.activeElement; if(veil) veil.remove();
  veil = el(`<div class="tv-veil"><div class="tv-sheet" role="dialog" aria-modal="true"><button type="button" class="tv-x" aria-label="بستن">${I.x}</button><h3></h3><div class="tv-body"></div></div></div>`);
  $('h3', veil).textContent = title; $('.tv-sheet', veil).setAttribute('aria-label', title);
  veil.addEventListener('click', e => { if(e.target === veil) closeSheet(); }); $('.tv-x', veil).addEventListener('click', closeSheet);
  fill($('.tv-body', veil), veil); root.append(veil); $('.tv-x', veil).focus({ preventScroll: true });
}
function field(label, attrs){ const f = el(`<div class="tv-fld"><label></label><input autocomplete="off" enterkeyhint="done" ${attrs || ''}></div>`), i = f.lastChild; i.id = 'tv-in'; f.firstChild.htmlFor = i.id; f.firstChild.textContent = label; return f; }
function rename(inp, get, set){
  inp.maxLength = NAMEMAX; inp.value = get(); let kept = false;
  inp.addEventListener('input', () => { const v = inp.value.slice(0, NAMEMAX).trim(); if(!v || v === get()) return; if(!kept){ keep(); kept = true; } set(v); draw(); });
  inp.addEventListener('blur', () => { if(!inp.value.trim()) inp.value = get(); });
  inp.addEventListener('keydown', e => { if(e.key === 'Enter') inp.blur(); });
}
function act(l, cls, off, f){ const k = el(`<button type="button" class="tv-b2 ${cls}"></button>`); k.textContent = l; k.disabled = off; k.addEventListener('click', f); return k; }
const note = t => { const p = el('<p></p>'); p.textContent = t; return p; };
function playerSheet(id){
  const t = teamOf(id);
  sheet(P[id].name, (b, v) => {
    const w = el('<div class="tv-who"></div>'), f = field('نام'); w.style.setProperty('--c', t ? TEAM_COLORS[t.c] : '#b98534'); w.append(pic(id), f);
    rename(f.lastChild, () => P[id].name, x => { P[id].slot = false; P[id].name = x; $('h3', v).textContent = x; w.firstChild.replaceWith(pic(id)); });
    b.append(w, note(t ? 'برای جابه‌جایی، تیم مقصد را بزن:' : 'به کدام تیم برود؟'));
    const d = el('<div class="tv-dest"></div>');
    st.teams.filter(x => x !== t).forEach(x => {
      const k = tab(x); if(t || isSlot(id) ? x.m.length >= MAXM : !canJoin(x)){ k.disabled = true; $('.tv-cnt', k).textContent = 'پر'; }
      k.addEventListener('click', e => { e.stopPropagation(); if(put(id, x.id)) closeSheet(); }); d.append(k);
    }); b.append(d);
    if(!t && P[id].friend) return;
    const few = !!t && t.m.length <= MINM, a = el('<div class="tv-acts"></div>');
    if(t && !isSlot(id)) a.append(act('بیرون از تیم', 'tv-pale', few, () => takeOut(id)));
    if(!P[id].friend) a.append(act('حذف بازیکن', 'tv-red', few, () => dropGuest(id)));
    b.append(a); if(few) b.append(note(`هر تیم حداقل ${faNum(MINM)} بازیکن می‌خواهد؛ برای بیرون آوردن یا حذف، اول یک نفر اضافه کن.`));
  });
}
const tname = n => /^تیم(\s|$)/.test(n) ? n : 'تیم ' + n;
function teamSheet(id){
  const t = T(id);
  sheet(tname(t.name), (b, v) => {
    const w = el('<div class="tv-who"></div>'), f = field('نام تیم'); w.append(f);
    rename(f.lastChild, () => T(id).name, x => { T(id).name = x; $('h3', v).textContent = tname(x); });
    b.append(w, note(`${faNum(t.m.length)} بازیکن از ${faNum(MAXM)}؛ برای جابه‌جایی یا ویرایش روی هرکدام بزن.`));
    const d = el('<div class="tv-grid"></div>'); d.style.setProperty('--c', TEAM_COLORS[t.c]);
    t.m.forEach(p => { const k = el('<button type="button" class="tv-gm"><b></b></button>'); k.prepend(pic(p)); $('b', k).textContent = P[p].name; k.dataset.g = p; k.addEventListener('click', () => playerSheet(p)); d.append(k); });
    if(canJoin(t)){ const k = el(`<button type="button" class="tv-gm tv-gadd"><span>${I.plus}</span><b>افزودن</b></button>`); k.addEventListener('click', () => guestSheet(id)); d.append(k); }
    const a = el('<div class="tv-acts"></div>'), few = st.teams.length <= MINT; a.append(act('حذف تیم', 'tv-red', few, () => delTeam(id))); b.append(d, a);
    if(few) b.append(note(`حداقل ${faNum(MINT)} تیم لازم است.`));
  });
}
function guestSheet(to){
  const t = T(to); if(!canJoin(t)){ toast(`تیم «${t.name}» پر است`); return; }
  sheet(`بازیکن تازه برای «${t.name}»`, b => {
    const w = el('<form></form>'), f = field('نام بازیکن', `maxlength="${NAMEMAX}" placeholder="مثلاً نیلوفر"`), a = el('<div class="tv-acts"><button type="submit" class="tv-b2">افزودن</button></div>');
    w.append(f, note('این بازیکن مهمان است و تصویر پروفایل ندارد؛ حرف اول نامش نشان داده می‌شود.'), a);
    w.addEventListener('submit', e => { e.preventDefault(); if(addGuest(f.lastChild.value, to)) closeSheet(); }); b.append(w);
  }); $('#tv-in').focus({ preventScroll: true });
}
const norm = s => s.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\s]+/g, ' ').trim();
function findSheet(){
  sheet('جستجوی دوستان', b => {
    const f = field('نام دوست', 'type="search"'), d = el('<div class="tv-grid"></div>'), q = f.lastChild;
    const show = () => {
      const s = norm(q.value), l = pool().filter(p => norm(P[p].name).includes(s));
      d.replaceChildren(...l.map(p => {
        const t = teamOf(p), k = el('<button type="button" class="tv-gm"><b></b><small></small></button>'); k.style.setProperty('--c', t ? TEAM_COLORS[t.c] : '#d9b673'); k.prepend(pic(p));
        $('b', k).textContent = P[p].name; $('small', k).textContent = t ? t.name : 'آزاد'; k.dataset.g = p;
        k.addEventListener('click', () => { if(teamOf(p)) playerSheet(p); else if(put(p, sel)) show(); }); return k;
      }));
      if(!l.length) d.append(note('دوستی با این نام نیست.'));
    };
    q.addEventListener('input', show); show(); b.append(f, d);
  }); $('#tv-in').focus({ preventScroll: true });
}
let tt = 0;
function dropToast(){ clearTimeout(tt); $$('.tv-toast').forEach(t => t.remove()); }
function toast(m, u){
  dropToast(); const w = el('<div class="tv-toast" role="status"><span></span></div>'); w.firstChild.textContent = m;
  if(u && undo.length){ const b = el('<button type="button">بازگردانی</button>'); b.addEventListener('click', stepBack); w.append(b); }
  root.append(w); tt = setTimeout(() => w.remove(), u ? 5000 : 2800);
}

// ---- moving by hand: hold a moment, or pull sideways (upwards from the friends row) ----
const clearDrop = () => $$('.tv-drop').forEach(x => x.classList.remove('tv-drop'));
function lift(x, y){
  g.on = true; const r = $('.tv-pic', g.b).getBoundingClientRect(); g.g = pic(g.id); g.g.classList.add('tv-ghost'); g.w = r.width * 1.12;
  g.g.style.cssText = `width:${g.w}px;height:${g.w}px;font-size:${g.w * .5}px`; root.append(g.g); g.b.classList.add('tv-drag'); haptic(12); move(x, y);
}
function over(x, y){ const e = document.elementFromPoint(x, y); return e && e.closest('.tv-tab[data-t],.tv-side'); }
function move(x, y){
  g.x = x; g.y = y; g.g.style.transform = `translate(${x - g.w / 2}px,${y - g.w * .62}px)`; clearDrop();
  const o = over(x, y), a = teamOf(g.id); if(o && (!a || o.dataset.t !== a.id)) o.classList.add('tv-drop');
}
function edge(){
  if(!g || !g.on) return; const r = $('.tv-row'), b = r.getBoundingClientRect();
  if(g.y > b.top - 10 && g.y < b.bottom + 16){ if(g.x < b.left + 34) r.scrollLeft -= 6; else if(g.x > b.right - 34) r.scrollLeft += 6; }
  g.raf = requestAnimationFrame(edge);
}
function end(ok){
  if(!g) return; clearTimeout(g.t); cancelAnimationFrame(g.raf);
  const h = g, o = h.on && ok && over(h.x, h.y); g = null; if(!h.on) return;
  eat = performance.now() + 350; h.g.remove(); h.b.classList.remove('tv-drag'); clearDrop();
  if(o && T(o.dataset.t) !== teamOf(h.id)) put(h.id, o.dataset.t);
}
function listen(me){
  me.addEventListener('click', e => { if(performance.now() < eat){ e.stopPropagation(); e.preventDefault(); } }, true);
  me.addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b || busy || b.closest('.tv-veil,.tv-toast')) return; const d = b.dataset, is = c => b.classList.contains(c);
    if(d.t){ if(d.t === sel) teamSheet(d.t); else pick(d.t); } else if(d.p) playerSheet(d.p); else if(d.all) teamSheet(d.all); else if(d.add) guestSheet(d.add);
    else if(d.f){ if(teamOf(d.f)) playerSheet(d.f); else put(d.f, sel); }
    else if(is('tv-fadd')) guestSheet(sel); else if(is('tv-newt')) addTeam(); else if(is('tv-sbtn')) findSheet(); else if(is('tv-rnd')) split(); else if(is('tv-undo')) stepBack();
    else if(is('tv-back')) goBack(); else if(is('tv-help')) groupHelp();
    else if(is('tv-go')){
      const x = st.teams.find(t => t.m.length < MINM);
      if(x){ if(x.id !== sel) pick(x.id); toast(`تیم «${x.name}» حداقل ${faNum(MINM)} بازیکن می‌خواهد`); } else if(state.screen === 'setup' && me === root) setupGoStep(2);
    }
  });
  me.addEventListener('pointerdown', e => {
    if(g || busy || e.button) return; const b = e.target.closest('.tv-seat[data-p],.tv-fr[data-f]'); if(!b) return;
    g = { b, id: b.dataset.p || b.dataset.f, pid: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, fr: !!b.dataset.f };
    g.t = setTimeout(() => { if(g && !g.on){ lift(g.x, g.y); edge(); } }, 260);
  });
  me.addEventListener('pointermove', e => {
    if(!g || e.pointerId !== g.pid) return; if(g.on){ move(e.clientX, e.clientY); return; }
    g.x = e.clientX; g.y = e.clientY; const dx = Math.abs(g.x - g.x0), dy = Math.abs(g.y - g.y0); if(Math.max(dx, dy) < 9) return;
    clearTimeout(g.t); if(g.fr ? dy > dx : (!g.b.closest('.tv-many') || dx > dy)){ lift(g.x, g.y); edge(); } else g = null;
  });
  me.addEventListener('pointerup', e => { if(g && e.pointerId === g.pid) end(true); }); me.addEventListener('pointercancel', e => { if(g && e.pointerId === g.pid) end(false); });
  me.addEventListener('touchmove', e => { if(g && g.on) e.preventDefault(); }, { passive: false });
  me.addEventListener('contextmenu', e => { if(e.target.closest('.tv-seat,.tv-fr')) e.preventDefault(); });
  // the keyboard may make the window look wide while a name is typed: only then the page waits with the change of view
  me.addEventListener('focusout', () => setTimeout(() => { if(on() && !tvOn()) turned(); }, 350));
}

// ---- in the game ----
const on = () => !!root && root.isConnected && state.screen === 'setup' && (state.setupStep || 1) === 1;
const typing = () => on() && innerWidth <= 600 && !!document.activeElement && document.activeElement.id === 'tv-in';
function tvOn(){ return state.screen === 'setup' && (state.setupStep || 1) === 1 && (MAP_PHONE.matches || typing()); }
function tvBuild(){
  if(!st || base !== sig()) load(); else syncFriends();
  g = null; busy = false; veil = was = null;
  root = el(`<div class="tv"><div class="tv-bg" aria-hidden="true"><i class="tv-floor"></i><i class="tv-top"></i><i class="tv-bl"></i><i class="tv-br"></i><i class="tv-glow tv-g1"></i><i class="tv-glow tv-g2"></i></div>
<header class="tv-head"><img src="assets/logo.webp" alt="نخ بده" draggable="false"><button type="button" class="tv-round tv-back" aria-label="برگشت">${I.back}</button><button type="button" class="tv-round tv-help" aria-label="روش بازی">؟</button></header>
<h1 class="tv-title">${I.flo}<span>تیم‌ها و بازیکن‌ها</span>${I.flo}</h1>
<nav class="tv-tabs" aria-label="تیم‌ها"><div class="tv-row"></div><button type="button" class="tv-round tv-newt" aria-label="افزودن تیم">${I.plus}</button></nav>
<main class="tv-scene"><div class="tv-pool" aria-hidden="true"><i class="tv-p0"></i><span class="tv-w"><i></i><i></i></span><i class="tv-rip"></i><i class="tv-rip"></i></div><section class="tv-side"></section><section class="tv-side"></section></main>
<section class="tv-friends"><div class="tv-fh">${sprig()}<h2>انتخاب از دوستان</h2>${sprig('style="transform:scaleX(-1)"')}<button type="button" class="tv-sbtn" aria-label="جستجوی دوستان"><span>${I.find}</span></button></div><div class="tv-frow"></div></section>
<div class="tv-duo"><button type="button" class="tv-btn tv-rnd">${orn('#e9bd5c')}<span>تقسیم تصادفی</span>${I.mix}${orn('#e9bd5c')}</button><button type="button" class="tv-undo" hidden>بازگردانی</button></div>
<button type="button" class="tv-btn tv-go">${orn('#9a5f0c')}<span>تأیید و ادامه</span>${I.go}${orn('#9a5f0c')}</button></div>`);
  listen(root); return root;
}
// called right after the page is in the document: only then the seats can be measured
function tvMount(){ if(!tvOn() || !root) return; kb(); draw(); if(state.toast) toast(state.toast); const b = $('.tv-tab.tv-on'); if(b) b.scrollIntoView({ inline: 'center', block: 'nearest' }); }
function tvShut(){ return tvOn() && closeSheet(); }
function tvDropToast(){ return tvOn(); }                      // a notice of this page goes by itself, without a new drawing of the screen
// the other views read state.teams, so they get the draft when the phone is turned
function turned(){ if(state.screen !== 'setup') return; if(!MAP_PHONE.matches && st && base === sig()) apply(); if((state.setupStep || 1) === 1) render(); }
function kb(){ const v = window.visualViewport; if(root) root.style.setProperty('--kb', v ? Math.max(0, innerHeight - v.height - v.offsetTop) + 'px' : '0px'); }
if(MAP_PHONE.addEventListener) MAP_PHONE.addEventListener('change', () => { if(!typing()) turned(); });
if(window.visualViewport) for(const e of ['resize', 'scroll']) visualViewport.addEventListener(e, () => { if(on()) kb(); });
addEventListener('resize', () => { if(on() && !busy) draw(); });
addEventListener('blur', () => { if(g) end(false); });
addEventListener('keydown', e => { if(e.key === 'Escape' && on()) closeSheet(); });
if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if(on() && !busy) draw(); });
Object.assign(self, { tvOn, tvBuild, tvMount, tvShut, tvDropToast, tvStart });
})();
