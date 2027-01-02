// QUICK-MATCH: «بازی سریع» and the public waiting room on a portrait phone (approved samples CL-0230 and CL-0231).
// Every other view keeps the pages of app.js, and the friends' room keeps js/roomview.js. Finding, opening, starting and leaving a room are the game's own; they are only used from here.
// Loaded before app.js; its helpers are used at call time. The shell and sheets are the shop's (.sv-…), the ropes the friends' room's (.rv-…); what belongs to these pages alone is .qv-….
(function(){
const DIR = 'assets/persian/quick/', NEED = 4, MAX = 8;
let root = null, veil = null, back = null, page = '', sig = '', flash = null, inside = null, again = null, job = null, linked = null, unwatch = null, seats = [], room = '';
const S = { err:{}, row:'' };
const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
// words always go in as text; html is only for the marks written in this file and the avatars of app.js
const E = (t, c, o = {}, ...k) => {
  const e = document.createElement(t); if(c) e.className = c;
  for(const i in o){ if(i === 'on') e.addEventListener('click', o.on); else if(i === 'text') e.textContent = o.text; else if(i === 'html') e.innerHTML = o.html; else if(i === 'css') e.style.cssText = o.css; else e.setAttribute(i, o[i]); }
  e.append(...k.flat(3).filter(Boolean)); return e;
};
const B = (c, on, o, ...k) => E('button', c + ' sv-press', { type:'button', on, ...o }, ...k);
const no = on => on ? { disabled:'' } : {}, word = m => m === 'text' ? 'متنی' : 'صحبتی';
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="#2a1206" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19"/></svg>';
const MENU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M4 6.500h16M4 12h16M4 17.500h16"/></svg>';
const STAR = '<svg viewBox="-24 -24 48 48" aria-hidden="true"><g fill="rgba(255,215,111,.14)" stroke="#ffd76f" stroke-width="2" stroke-linejoin="round"><path d="M0-21 6-6 21 0 6 6 0 21-6 6-21 0-6-6Z"/><path d="M-10-10 0-6 10-10 6 0 10 10 0 6-10 10-6 0Z" stroke-width="1.200"/></g></svg>';
const WAY = {
  text:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="2.500" y="6" width="19" height="13" rx="3"/><path d="M6.500 10h.01M10 10h.01M14 10h.01M17.500 10h.01M8 15h8"/></svg>',
  voice:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><rect x="8.500" y="2.500" width="7" height="12" rx="3.500" fill="currentColor"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V22"/></svg>',
};
// every timer of these pages is kept here, so leaving a page stops all of them
const T = new Set(), later = (f, ms) => { const t = setTimeout(() => { T.delete(t); f(); }, ms); T.add(t); return t; }, drop = t => { clearTimeout(t); T.delete(t); };
let noteT = 0, tickT = 0, flashT = 0, guardT = 0, netT = 0;

// ---- notices and sheets ----
function toast(m){ if(!root) return; const o = $('.sv-toast'); if(o) o.remove(); const t = E('div', 'sv-toast', { role:'status', text:m }); root.append(t); drop(noteT); noteT = later(() => t.remove(), 2400); }
const still = on => $$('.qv-page').forEach(x => x.inert = on);
function shut(){
  if(!veil) return false;
  const f = back; veil.remove(); veil = back = inside = null; still(false);
  const g = E('div', 'sv-guard'); root.append(g); drop(guardT); guardT = later(() => g.remove(), 320);      // a fast second tap must not reach what is behind
  const to = f && f.isConnected ? f : f && f.id && $('#' + f.id); if(to) to.focus({ preventScroll:true });
  return true;
}
// a sheet that follows the room: `of` names all it depends on, so it is drawn again only when that changes; the scroll, the focus and words being typed stay
function sheet(title, of, draw){
  const from = veil ? back : document.activeElement; shut(); $$('.sv-guard, .sv-toast').forEach(x => x.remove());
  let was = ''; const line = E('p', 'qv-st', { role:'status' }), box = E('div', 'qv-mb sv-scroll');
  const s = E('div', 'sv-sheet qv-tall', { role:'dialog', 'aria-modal':'true', 'aria-label':title, tabindex:'-1' }, E('button', 'sv-x', { type:'button', 'aria-label':'بستن', html:X, on:shut }), E('h2', '', { text:title }), line, box);
  veil = E('div', 'sv-veil', { on:e => { if(e.target === veil) shut(); } }, s); back = from; root.append(veil); still(true);
  inside = () => {
    const r = online.room; if(!r) return shut();
    line.className = 'qv-st' + (r.autoStartAt ? ' qv-cd' : ''); line.textContent = off() ? 'اتصال قطع شده؛ داریم دوباره وصل می‌شیم…' : r.autoStartAt ? clock() : `${faNum(ids().length)} نفر توی اتاقن`;
    const n = JSON.stringify([online.isHost, off(), of(r)]); if(n === was) return; was = n;
    const y = box.scrollTop, a = document.activeElement, id = box.contains(a) ? a.id : '';
    box.replaceChildren(...draw(r, online.isHost, no(off())).flat(3).filter(Boolean)); box.scrollTop = y;
    if(id) ($('#' + id, box) || s).focus({ preventScroll:true });
  };
  inside(); s.focus({ preventScroll:true });
}

// ---- the pages ----
const head = t => E('header', 'qv-bar', {}, E('h1', '', { text:t }), B('qv-back', goBack, { 'aria-label':'برگشت' }), page === 'online-lobby' && online.room && B('qv-menu rv-rope', () => menu(), { id:'qv-menu', 'aria-haspopup':'dialog', html:MENU }, E('span', '', { text:'اتاق' })), !(page === 'online-lobby' && online.room) && nbUI.round('help', 'روش بازی', groupHelp, 'qv-help'));
const art = () => E('div', 'qv-art', {}, E('img', '', { src:DIR + 'sky.webp', alt:'نخی با تلسکوپ، کنار آرامگاه خیام' }));
const lost = () => page === 'online-quick' ? linked === false : off();
function form(){
  const q = state.quick, bad = S.err.nm, i = E('input', '', { id:'qv-nm', type:'text', maxlength:20, autocomplete:'off', enterkeyhint:'go', placeholder:'مثلاً سارا', ...(bad ? { 'aria-invalid':'true', 'aria-describedby':'qv-nm-e' } : {}), ...no(S.row) });
  i.value = drafts.quickName;
  i.addEventListener('input', () => { drafts.quickName = i.value; if(S.err.nm){ delete S.err.nm; $('#qv-nm-e').textContent = ''; i.removeAttribute('aria-invalid'); i.parentNode.classList.remove('qv-bad'); } });
  const f = E('form', 'qv-panel rv-rope', { novalidate:'' }, E('div', 'qv-fld', {}, E('label', '', { for:'qv-nm', text:'نام تو' }), E('div', 'qv-fbox rv-rope' + (bad ? ' qv-bad' : ''), {}, i), E('div', 'qv-err', { id:'qv-nm-e', role:'alert', text:bad || '' })),
    E('div', 'qv-opt', { role:'group', 'aria-label':'روش بازی' }, ['text', 'voice'].map(m => B('rv-rope' + (q.mode === m ? ' qv-tq' : ''), () => { q.mode = m; S.err = {}; paint(true); loadQuickRooms(); }, { id:'qv-m-' + m, 'aria-pressed':String(q.mode === m), html:WAY[m], ...no(S.row) }, E('span', '', { text:word(m) })))),
    E('p', 'qv-hint', { text:q.mode === 'text' ? 'پیشنهادی: با غریبه‌ها تایپ کنید؛ بدون نیاز به میکروفون.' : 'همه باید تو یه تماس صوتی باشید؛ میزبان لینکش رو می‌ذاره.' }),
    S.err.net && E('div', 'qv-err', { role:'alert', text:S.err.net }), E('button', 'qv-big rv-rope rv-gold sv-press', { type:'submit', text:'پیدا کردن بازی', ...no(S.row) }),
    E('p', 'qv-hint qv-rules', { text:'با ورود به بازی عمومی، رعایت ادب با بقیه رو می‌پذیری. هر پیام نامناسبی رو می‌شه گزارش یا بلاک کرد.' }));
  f.addEventListener('submit', e => { e.preventDefault(); if(check('لطفاً اسمت رو وارد کن')) find(); });
  return E('div', 'qv-pg sv-scroll', {}, art(), f, list());
}
function list(){
  const L = state.quick.rooms, wait = t => E('p', 'qv-nob', { role:'status', text:t });
  return E('section', 'qv-panel rv-rope qv-list', { 'aria-label':'اتاق‌های باز' }, E('h2', 'qv-lab', {}, E('i'), E('span', '', { text:'اتاق‌های باز' }), E('i')), S.err.room && E('div', 'qv-err qv-mid', { role:'alert', text:S.err.room }),
    lost() ? wait('وقتی وصل بشیم، فهرست می‌آد.') : !L ? wait('در حال بارگذاری…') : !L.length ? wait('الان اتاق بازی نیست. «پیدا کردن بازی» یکی می‌سازه و بقیه بهت می‌پیوندن.')
    : E('div', '', { role:'list' }, L.map(r => { const n = NBSafety.clean(r.n); return E('div', 'qv-rm', { role:'listitem' }, E('span', 'qv-ic', { html:WAY[r.m] }), E('div', '', {}, E('b', '', { text:'اتاق ' + n, title:n }), E('small', '', { text:word(r.m) + ' · ' + faNum(r.c) + ' نفر' })),
      B('qv-sm rv-rope qv-tq', () => enter(r), { text:S.row === r.code ? 'صبر کن…' : 'ورود', 'aria-label':'ورود به اتاق ' + n, ...no(S.row) })); })),
    E('button', 'qv-rf', { type:'button', text:'تازه‌سازی فهرست', on:() => { delete S.err.room; state.quick.rooms = null; paint(); loadQuickRooms(); }, ...no(S.row) }));
}
function check(empty){
  const n = (drafts.quickName || '').trim(); S.err = {};
  if(!n) S.err.nm = empty; else if(NBSafety.bad(n)) S.err.nm = 'این اسم مناسب نیست. یه اسم دیگه بنویس.';
  else if(fbReadyOrWarn(m => { S.err.net = m; }) && lost()) S.err.net = 'اتصال به سرور هنوز آماده نیست، چند ثانیه صبر کنید.';
  if(!Object.keys(S.err).length) return true;
  paint(true); const e = S.err.nm ? $('#qv-nm') : $('.qv-err[role=alert]:not(:empty)'); if(S.err.nm) e.focus(); e.scrollIntoView({ block:'nearest' });
  return false;
}

// ---- looking for a room ----
// `job` is the search under way. Giving it up (the button, back, another page) also gives back the seat or the room it may just have asked for, see dropSearch in app.js
function look(run, failed){
  const s = job = { live:true, undo:null, wait:null }, q = state.quick;
  const go_ = () => run((drafts.quickName || '').trim().slice(0, 20), s).catch(() => false).then(ok => {
    if(job !== s) return; job = null; q.busy = false; S.row = '';
    if(ok || state.screen !== 'online-quick') return; failed();
    if(root){ paint(true); loadQuickRooms(); } else { q.err = S.err.net || S.err.room; render(); }      // the phone was turned meanwhile: the former page tells it
  });
  if(document.activeElement) document.activeElement.blur();
  if(lost()) s.wait = go_; else go_();
}
function find(){
  const q = state.quick; q.busy = true; S.err = {};
  look((name, s) => quickMatch(name, q.mode, s, m => { if(s.live) S.err.net = m; }), () => { if(!S.err.net) S.err.net = 'خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.'; }); if(job) paint(true);
}
function enter(r){
  if(job || !check('اول اسمت رو بنویس')) return; S.row = r.code;
  look((name, s) => onlineJoinRoom(r.code, name, null, { silent:true, requireLobby:true, maxPlayers:MAX, search:s }), () => { S.err.room = 'این اتاق پر یا شروع شده؛ دوباره امتحان کن.'; }); if(job) paint(true);
}
function giveUp(){ const s = job; if(!s) return false; job = null; s.wait = null; state.quick.busy = false; S.row = ''; dropSearch(s); return true; }
function cancel(){ const row = S.row; if(!giveUp()) return; S.err = {}; state.quick.rooms = null; paint(true); loadQuickRooms(); toast(row ? 'ورود لغو شد' : 'جست‌وجو لغو شد'); }
const finder = () => E('div', 'qv-pg sv-scroll qv-find', {}, art(), sky(null), E('div', 'qv-panel rv-rope', {}, E('h2', 'qv-ttl', { role:'status', text:'در حال پیدا کردن بازی…' }),
  E('p', 'qv-hint', { text:`شلوغ‌ترین اتاق ${word(state.quick.mode)} رو پیدا می‌کنیم؛ اگه نبود، یکی می‌سازیم.` }), B('qv-big qv-sub rv-rope', cancel, { text:'لغو جست‌وجو' })));
// back on the first page: a search is given up first
function qvBack(){
  if(!root || page !== 'online-quick' || state.screen !== page || !qvOn()) return false;
  if(job) cancel(); else { state.screen = state.quick.from || 'home'; render(); }
  return true;
}
// the live connection while no room is open yet; inside a room app.js follows it (online.linked)
function watch(on){
  if(!on){ if(unwatch) unwatch(); unwatch = null; linked = null; return; }
  if(unwatch || !window.FB) return;
  let first = true;
  unwatch = window.FB.onValue(window.FB.ref(window.FB.db, '.info/connected'), snap => {
    const v = snap.val() === true, was = linked; if(first && !v){ first = false; netT = later(() => { if(linked === null){ linked = false; paint(); } }, 2500); return; }      // the first moments are no broken connection
    first = false; drop(netT); linked = v; if(!root || page !== 'online-quick') return;
    if(v && job && job.wait){ const f = job.wait; job.wait = null; f(); }
    if(v && was === false && !job){ delete S.err.net; state.quick.rooms = null; loadQuickRooms(); }
    paint();
  });
}
addEventListener('fb-ready', () => { if(root && page === 'online-quick' && state.screen === page){ watch(true); loadQuickRooms(); } });

// ---- the waiting room ----
const off = () => online.linked === false, ids = () => Object.keys(online.room.players || {}), put = (o, path) => window.FB.update(fbRoomRef(path), o);
const filled = () => onlineTeamsArray().filter(t => t.memberIds.length).length;
const left = () => Math.max(0, Math.ceil((online.room.autoStartAt - srvNow()) / 1000)), clock = () => `شروع بازی تا ${faNum(left())} ثانیه‌ی دیگه`;
function tick(){ drop(tickT); if(!root || page !== 'online-lobby' || !online.room || !online.room.autoStartAt) return; if(!off()) $$('.qv-cd').forEach(e => { const t = clock(); if(e.textContent !== t) e.textContent = t; }); tickT = later(tick, 250); }
// everybody keeps the place where they were first seen (the host first); one's own place waits for a lost connection
function placed(){
  const P = online.room.players || {}, me = online.playerId; if(room !== online.roomCode){ room = online.roomCode; seats = []; }
  const first = !seats.length, neu = ids().filter(id => !seats.some(s => s.id === id)).sort((a, b) => (b === online.room.hostId) - (a === online.room.hostId) || (a === me) - (b === me) || (a < b ? -1 : 1));
  seats = seats.filter(s => P[s.id] || s.id === me).concat(neu.map(id => ({ id, neu:!first || id === me })));
  return seats.filter(s => P[s.id]);
}
// the ring of a player: the colours of the game, the first two as in the approved page; anything else a room may hold is not a colour
const RING = { '#ff6b5e':'#e0564b', '#33c9b5':'#22a99a' }, ring = (t, i) => { const c = TEAM_COLORS.includes(t.color) ? t.color : TEAM_COLORS[i % TEAM_COLORS.length]; return RING[c] || c; };
const P4 = [[86,30],[62,46],[38,26],[14,44]], P8 = [[86,13],[62,17],[38,13],[14,17],[14,65],[38,69],[62,65],[86,69]];
const DUST = Array.from({ length:46 }, (_, i) => [(i * 61.8 + 7) % 100, (i * 37.7 + i * i * 1.3 + 11) % 100]);
// a room can be joined by its code beyond eight players: then the rows go on below
const spots = n => { if(n <= 8) return n > 4 ? P8 : P4; const R = Math.ceil(n / 4); return Array.from({ length:n }, (_, i) => { const r = i / 4 | 0, k = i % 4; return [P8[r % 2 ? 4 + k : k][0], (r * 100 + [28, 36, 28, 36][k]) / R]; }); };
function sky(P){
  const p = P || [], n = Math.max(NEED, p.length), at = spots(n), NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'svg'), teams = P ? onlineTeamsArray() : [];
  for(const [k, v] of [['class', 'qv-ln'], ['viewBox', '0 0 100 100'], ['preserveAspectRatio', 'none'], ['aria-hidden', 'true']]) g.setAttribute(k, v);
  for(let i = 0; i < n - 1; i++){ if(i % 4 === 3) continue; const l = document.createElementNS(NS, 'line'); [['x1', at[i][0]], ['y1', at[i][1]], ['x2', at[i + 1][0]], ['y2', at[i + 1][1]]].forEach(([k, v]) => l.setAttribute(k, v)); if(i + 1 < p.length) l.setAttribute('class', 'qv-on'); g.append(l); }
  return E('div', 'qv-sky', { css:`--sh:${n > 8 ? Math.ceil(n / 4) * 100 : n > 4 ? 200 : 148}px`, ...(P ? { role:'list', 'aria-label':'بازیکن‌های اتاق' } : { 'aria-hidden':'true' }) }, E('div', 'qv-dust', { 'aria-hidden':'true' }, DUST.map(([x, y]) => E('i', '', { css:`left:${x}%;top:${y}%` }))), g, at.slice(0, n).map(([x, y], i) => {
    const s = p[i], css = `left:${x}%;top:${y}%;--i:${i}`;
    if(!s) return E('div', 'qv-nd qv-no', { css, ...(P ? { role:'listitem' } : {}) }, E('span', 'qv-star', { html:STAR }), P && E('b', '', { text:'منتظر' }));
    const q = online.room.players[s.id] || {}, name = NBSafety.clean(q.name || '؟'), k = teams.findIndex(t => t.id === q.teamId), t = teams[k], role = s.id === online.playerId ? 'تو · ' : s.id === online.room.hostId ? 'میزبان · ' : '';
    const e = E('div', 'qv-nd' + (s.neu ? ' qv-new' : ''), { css, role:'listitem' }, E('span', 'qv-star', {}, E('span', 'qv-av', { 'aria-hidden':'true', css:t ? '--rg:' + ring(t, k) : '', html:avatarHtmlFor(q.av, name) })), E('b', '', { text:name, title:name }), E('small', '', { text:role + (t ? faNum(NBSafety.clean(t.name)) : 'بدون تیم') }));
    s.neu = false; return e;
  }));
}
function waiting(){
  const r = online.room, leave = B('qv-big qv-sub rv-rope', onlineLeaveRoom, { text:'خروج از اتاق' });
  if(!r) return E('div', 'qv-pg sv-scroll qv-wait', {}, art(), sky(null), E('div', 'qv-panel rv-rope', {}, E('h2', 'qv-ttl', { role:'status', text:'در حال اتصال به اتاق…' }), leave));
  const n = ids().length, h = online.isHost, both = filled() > 1, gone = !(r.players || {})[r.hostId], T_ = onlineTeamsArray(), mode = r.mode === 'text' ? 'text' : 'voice';
  const why = off() ? 'تا وصل بشیم، جات رو نگه می‌داریم.' : gone ? 'میزبان رفت؛ چند ثانیه دیگه یکی از بازیکن‌ها میزبان می‌شه.' : r.autoStartAt ? 'اگه کمتر از ۴ نفر بشید، شمارش می‌ایسته.' : h && n === 1 ? 'اتاق باز نبود؛ یکی ساختیم و منتظر بقیه‌ایم.' : 'وقتی ۴ نفر جمع بشن، بازی خودکار شروع می‌شه.';
  const swap = () => { const me = (online.room.players || {})[online.playerId], L = onlineTeamsArray(); if(me && L.length) put({ teamId:L[(L.findIndex(t => t.id === me.teamId) + 1) % L.length].id }, 'players/' + online.playerId); };
  return E('div', 'qv-pg sv-scroll qv-wait', {}, art(), sky(placed()), E('div', 'qv-panel rv-rope', {}, r.autoStartAt ? E('h2', 'qv-ttl qv-cd', { role:'timer', text:clock() }) : E('h2', 'qv-ttl', { role:'status', text:n >= NEED ? 'حداقل ۲ تیم با عضو لازمه' : `${faNum(n)} از ${faNum(NEED)} نفر` }),
    E('p', 'qv-hint', { text:n > 4 ? why : `اتاق ${word(mode)} · ${why}` }),
    E('div', 'qv-duo', {}, mode === 'voice' && B('qv-sm rv-rope', call, { id:'qv-call', text:safeCallUrl(r.callUrl) ? 'تماس · لینک آماده' : 'تماس صوتی' }), B('qv-sm rv-rope', swap, { id:'qv-sw', text:'عوض کردن تیم', ...no(off() || T_.length < 2) })),
    E('div', 'qv-duo', {}, h && B('qv-big qv-s rv-rope rv-gold', () => startOnlineGame(), { id:'qv-go', text:'شروع بازی برای همه', ...no(!both || off()) }), leave)));
}

// ---- the «room» menu: what the public room had on its page, with the same rights ----
const H = t => E('h3', '', { text:t }), P_ = t => E('p', 'qv-hint', { text:t });
const link = () => gameLink() + '?room=' + online.roomCode, invite = () => `بیا توی اتاق «نخ بده»! کد اتاق: ${online.roomCode}`;
const toClip = (t, done) => { if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done).catch(() => {}); };
// a short answer on the button itself; it survives a redraw of the menu
const answer = (k, text) => () => { if(!inside) return; flash = { k, text }; inside(); drop(flashT); flashT = later(() => { flash = null; if(inside) inside(); }, 1500); };
const said = (k, text) => flash && flash.k === k ? flash.text : text;
function share(){ if(navigator.share) navigator.share({ title:'نخ بده', text:invite(), url:link() }).catch(() => {}); else toClip(invite() + '\n' + link(), answer('share', 'لینک کپی شد ✓')); }
// only the host may write; asked again at the tap, because the host can change while the menu is open
const own = f => () => { if(online.isHost && !off() && online.room && online.room.phase === 'lobby') f(); else toast('این رو فقط میزبان عوض می‌کنه'); };
const TELL = { text:'توضیح‌دهنده سرنخ رو تایپ می‌کنه و هم‌تیمی‌ها حدسشون رو تایپ می‌کنن. حدس درست خودکار ثبت می‌شه و سرنخی که خود کلمه رو داشته باشه ارسال نمی‌شه.', voice:'توضیح‌دهنده با صدا توضیح می‌ده (بهتره همه تو یه تماس باشید).' };
// a picture that fails to load gives its place to the emoji of the game
const face = (src, emoji) => { const i = E('img', '', { src:src || DIR + 'none', alt:'' }); i.addEventListener('error', () => i.replaceWith(E('span', 'qv-em', { 'aria-hidden':'true', text:emoji }))); return i; };
const board = m => { const i = E('img', '', { src:`assets/persian/setup/maps/${m.id}.webp`, alt:'' }); i.addEventListener('error', () => { i.src = m.hero || m.preview || m.lite; }, { once:true }); return i; };
const tile = (id, on, img, t, sub, act, o, extra) => E(act ? 'button' : 'div', 'qv-tile rv-rope' + (act ? ' sv-press' : ''), act ? { type:'button', id, on:act, ...(on === null ? {} : { 'aria-pressed':String(!!on) }), ...o } : {}, img, E('b', '', { text:t }), sub && E('small', '', { text:sub }), extra, act && on && E('span', 'qv-chk'));
const pick = (id, label, L, val, act, o) => E('div', 'qv-opt', { role:'group', 'aria-label':label }, L.map(([k, t]) => B('rv-rope' + (k === val ? ' qv-tq' : ''), own(() => act(k)), { id:id + k, 'aria-pressed':String(k === val), text:t, ...o })));
// the shop opens over the room; coming back opens the menu again at the same place
const shop = tab => own(() => { again = { code:online.roomCode, y:$('.qv-mb').scrollTop }; openShopFrom(tab); });
function menu(){
  sheet('اتاق', r => [r.packs, r.mode, r.roundSec, r.mapId, onlineTeamsArray().length, safeCallUrl(r.callUrl), online.roomCode, ids().length, flash], (r, h, o) => {
    const mode = r.mode === 'text' ? 'text' : 'voice', sec = onlineBaseSec(), set = Array.isArray(r.packs) && r.packs.length ? r.packs : null, n = onlineTeamsArray().length;
    const top = [E('div', 'qv-cod rv-rope', { role:'img', 'aria-label':'کد اتاق ' + [...online.roomCode].join(' ') }, [...online.roomCode].map(c => E('span', '', { text:c }))),
      E('div', 'qv-duo', {}, B('qv-sm rv-rope', () => toClip(online.roomCode, answer('copy', 'کپی شد ✓')), { id:'qv-cp', text:said('copy', 'کپی کد') }), B('qv-sm rv-rope', share, { id:'qv-iv', text:said('share', 'دعوت دوستان') })),
      P_('این کد رو به دوستات بده تا وارد بشن.'), B('qv-sm rv-rope', call, { id:'qv-cl', text:safeCallUrl(r.callUrl) ? 'تماس صوتی · لینک آماده' : 'تماس صوتی' })];
    if(!h){
      const m = MAPS.find(x => x.id === r.mapId);
      return [top, set && H('مودهای بازی'), set && E('div', 'qv-grid', {}, WORD_PACKS.filter(p => set.includes(p.id)).map(p => tile('', 0, face(MODE_ART[p.id], p.icon), p.name))), H('روش بازی: ' + word(mode)), P_(TELL[mode]), H(`زمان هر راند: ${faNum(sec)} ثانیه`),
        m && H('نقشه‌ی بازی'), m && E('div', 'qv-grid qv-map qv-one', {}, tile('', 0, board(m), m.name, m.blurb)), P_('این‌ها رو میزبان انتخاب می‌کنه.')];
    }
    const cur = set || onlinePacks(), packs = WORD_PACKS.filter(p => packOwned(p.id) && !p.fresh), maps = MAPS.filter(m => mapOwned(m.id)), map = r.mapId || selectedMapId();
    const toggle = p => own(() => { const c = (Array.isArray(online.room.packs) && online.room.packs.length ? online.room.packs : onlinePacks()), L = c.includes(p.id) ? c.filter(x => x !== p.id) : c.concat(p.id); if(!L.length) return toast('حداقل یک پک باید انتخاب باشد'); savePacks(L); put({ packs:L }); });
    return [top, H('تنظیمات میزبان'), E('div', 'qv-line', {}, E('b', '', { text:faNum(n) + ' تیم' }), n < 10 && B('qv-sm rv-rope', own(addRoomTeam), { id:'qv-at', text:'+ افزودن تیم', ...o })),
      H('مودهای بازی'), E('div', 'qv-grid', {}, packs.map(p => tile('qv-pk-' + p.id, cur.includes(p.id), face(MODE_ART[p.id], p.icon), p.name, faNum(packWordCount(p)) + ' کلمه', toggle(p), o, packIsFresh(p) && E('i', 'qv-fresh', { text:'تازه' }))), WORD_PACKS.some(p => !packOwned(p.id)) && tile('qv-pk-more', null, face(MODE_ART.more, '🛍️'), 'مودهای بیشتر', '', shop('pack'), o)),
      P_(faNum(wordsForPacks(cur).length) + ' کلمه در بازی'),
      H('روش بازی'), pick('qv-w-', 'روش بازی', [['voice', 'صحبتی'], ['text', 'متنی']], mode, k => put(k === 'text' && onlineBaseSec() < 120 ? { mode:k, roundSec:120 } : { mode:k }), o), P_(TELL[mode]),      // typing is slower than talking
      H('زمان هر راند (ثانیه)'), pick('qv-s-', 'زمان هر راند', ROUND_CHOICES.map(k => [k, faNum(k)]), sec, k => put({ roundSec:k }), o),
      MAPS.length > 1 && H('نقشه‌ی بازی'), MAPS.length > 1 && E('div', 'qv-grid qv-map', {}, maps.map(m => tile('qv-mp-' + m.id, m.id === map, board(m), m.name, m.blurb, own(() => { LS.set('mapId', m.id); setActiveMap(m.id); put({ mapId:m.id }); }), o)), maps.length < MAPS.length && tile('qv-mp-more', null, face(MODE_ART.more, '🗺️'), 'نقشه‌های بیشتر', '', shop('map'), o))];
  });
}
// the group call: the host's link and the same ready-made ways as before
function call(){
  sheet('تماس صوتی', r => [safeCallUrl(r.callUrl)], (r, h, o) => {
    const u = safeCallUrl(r.callUrl), out = (text, href, c) => E('a', 'sv-g sv-press ' + c, { text, href, target:'_blank', rel:'noopener noreferrer' }), i = E('input', '', { id:'qv-cu', type:'url', maxlength:300, placeholder:'https://…', 'aria-label':'لینک تماس', dir:'ltr', autocomplete:'off' }), er = E('div', 'qv-err', { role:'alert' });
    i.value = drafts.callUrl || ''; i.addEventListener('input', () => { drafts.callUrl = i.value; er.textContent = ''; });
    const f = h && E('form', 'qv-cform', { novalidate:'' }, E('div', 'qv-fbox rv-rope', {}, i), er, E('div', 'sv-row', {}, E('button', 'sv-g sv-press', { type:'submit', text:'ذخیره', ...o }), u && B('sv-g sv-cream', own(() => put({ callUrl:null })), { text:'حذف لینک', ...o })));
    if(f) f.addEventListener('submit', e => { e.preventDefault(); const v = safeCallUrl(i.value); if(!v){ er.textContent = 'لینک باید با https شروع بشه.'; return; } own(() => { drafts.callUrl = ''; i.value = ''; i.blur(); put({ callUrl:v }); toast('لینک تماس ذخیره شد'); })(); });
    return [E('p', '', { text:u ? 'میزبان یه تماس گروهی گذاشته. وارد شو تا همدیگه رو بشنوید.' : h ? 'بازی با حرف زدنه. یه تماس گروهی بساز (واتس‌اپ، تلگرام یا Google Meet) و لینکش رو اینجا بذار تا بقیه با یه دکمه وارد بشن.' : 'میزبان هنوز لینک تماسی نذاشته. می‌تونید خودتون هم تو واتس‌اپ یا تلگرام تماس بگیرید.' }),
      u && E('p', 'qv-host', { dir:'ltr', text:new URL(u).hostname.replace(/^www\./, '') }), u && out('پیوستن به تماس', u, ''),
      h && E('div', 'qv-trio', {}, out('Google Meet', 'https://meet.google.com/new', 'sv-cream'), out('تلگرام', 'https://t.me/share/url?url=' + encodeURIComponent(link()) + '&text=' + encodeURIComponent(invite()), 'sv-cream'), out('واتس‌اپ', 'https://wa.me/?text=' + encodeURIComponent(invite() + '\n' + link()), 'sv-cream')), f];
  });
}

// ---- drawing ----
let down = 0, late = false;
// a redraw while a finger is on the page would swallow the tap, so it waits for the finger
addEventListener('pointerdown', e => { if(root && root.contains(e.target)) down = performance.now(); }, true);
for(const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { if(down) setTimeout(() => { down = 0; if(late){ late = false; if(root && root.isConnected && qvOn()) paint(); } }, 40); }, true);
const pageSig = () => page === 'online-lobby' ? (online.room ? roomWithoutFeed(online.room) + online.isHost + off() : '') : JSON.stringify([state.quick.rooms, S, state.quick.busy, lost()]);
function net(){
  if(!root) return; const no_ = page === 'online-lobby' ? off() : linked === false, bar = $('.qv-net');
  if(no_ && !bar) root.append(E('div', 'qv-net', { role:'status', text:'اتصال قطع شده؛ داریم دوباره وصل می‌شیم…' })); else if(!no_ && bar) bar.remove();
}
function paint(force){
  if(!root) return;
  if(down && !force){ late = true; return; }
  const s = pageSig(); if(!force && s === sig) return; sig = s; net();
  const old = $('.qv-list');
  if(!force && page === 'online-quick' && old && !state.quick.busy){ old.replaceWith(list()); return; }      // news of the open rooms leaves the name being typed alone
  const pg = $('.qv-pg'), y = pg ? pg.scrollTop : 0, kind = pg ? pg.className : '', a = document.activeElement, id = a && a.id && a.closest('.qv-page') && root.contains(a) ? a.id : '';
  $$('.qv-page').forEach(x => x.remove());
  const f = page === 'online-lobby' ? [head('اتاق عمومی'), waiting()] : [head('بازی سریع'), state.quick.busy ? finder() : form()];
  f.forEach(x => { x.classList.add('qv-page'); x.inert = !!veil; }); root.prepend(...f);
  if(kind === f[1].className.replace(' qv-page', '') + ' qv-page') f[1].scrollTop = y;
  const e = id && $('#' + id); if(e) e.focus({ preventScroll:true });
  if(inside) inside(); tick(); size();
}

// ---- in the game ----
const typing = () => !!root && root.isConnected && innerWidth <= 600 && !!document.activeElement && document.activeElement.tagName === 'INPUT' && root.contains(document.activeElement);      // the keyboard may make the window look wide
// before a room has opened, only the way in tells a public room from a friends' one (as in js/roomview.js)
const publicRoom = () => online.room ? !!online.room.public : lastRenderedScreen === 'online-lobby' ? page === 'online-lobby' : lastRenderedScreen === 'online-quick';
function qvOn(){ return (state.screen === 'online-quick' || (state.screen === 'online-lobby' && publicRoom())) && (MAP_PHONE.matches || typing()); }
function qvSame(){ if(!(root && root.isConnected && page === state.screen && lastRenderedScreen === state.screen && qvOn())) return false; paint(); return true; }
function clear(){ T.forEach(clearTimeout); T.clear(); root = veil = back = flash = inside = null; page = sig = ''; down = 0; late = false; }
function qvBuild(){
  clear(); page = state.screen; S.err = {};
  if(page === 'online-quick'){ if(drafts.quickName === undefined) drafts.quickName = LS.get('name', '') || ''; } else ensureOnlineTicker();
  root = E('div', `sv qv qv-at-${page.slice(7)}`); root.addEventListener('focusin', size);
  root.addEventListener('focusout', () => setTimeout(() => { size(); if(root && root.isConnected && page === state.screen && !qvOn()) render(); }, 350));
  if(page === 'online-quick') watch(true); paint(true); return root;
}
function qvMount(){
  if(state.screen !== 'online-quick'){ watch(false); if(state.screen !== 'online-lobby') giveUp(); }
  if(state.screen !== 'shop' && state.screen !== 'online-lobby') again = null;
  if(!qvOn()){ if(root) clear(); return; }
  size();
  if(again && page === 'online-lobby' && online.room){ const g = again; again = null; if(g.code === online.roomCode && online.isHost){ menu(); $('.qv-mb').scrollTop = g.y; } }
}
function qvShut(){ return qvOn() && shut(); }
function qvNet(){ if(root && root.isConnected && page === 'online-lobby') paint(); }
let tall = 0;
function size(){
  if(!root || !root.isConnected) return; const v = window.visualViewport, h = Math.round(v ? v.height : innerHeight), a = document.activeElement, field = !!a && a.tagName === 'INPUT' && root.contains(a);
  root.style.setProperty('--h', h + 'px'); root.style.top = (v ? v.offsetTop : 0) + 'px'; root.classList.toggle('qv-kb', h < 450 && field);
  if(h < tall && field) a.scrollIntoView({ block:'nearest' });      // the keyboard has just come up over the field
  tall = h;
}
addEventListener('resize', size);
if(window.visualViewport) for(const e of ['resize', 'scroll']) visualViewport.addEventListener(e, size);
addEventListener('keydown', e => {
  if(!veil || !root || !root.isConnected) return; if(e.key === 'Escape') return void shut(); if(e.key !== 'Tab') return;
  const f = $$('button:not([disabled]), a, input', veil), i = f.indexOf(document.activeElement), to = e.shiftKey ? (i <= 0 ? f.at(-1) : null) : i === f.length - 1 ? f[0] : null; if(to){ e.preventDefault(); to.focus(); }
});
if(MAP_PHONE.addEventListener) MAP_PHONE.addEventListener('change', () => { if(state.screen === 'online-quick' && !typing()) render(); });      // js/roomview.js does it for the room
Object.assign(self, { qvOn, qvBuild, qvMount, qvSame, qvShut, qvBack, qvNet });
})();
