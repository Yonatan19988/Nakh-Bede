// ONLINE-ROOM: «آنلاین با دوستان», its two forms and the friends' waiting room on a portrait phone (approved sample CL-0228).
// Every other view, and the quick and public rooms, keep the pages of app.js. The room itself is the one of the game: its data, steps, lock and start are only used from here.
// Loaded before app.js; its helpers are used at call time. The shell, sheets and notices are the shop's (.sv-… in styles.css); what belongs to these pages alone is .rv-….
(function(){
const DIR = 'assets/persian/room/', PAGES = ['online-home', 'online-create', 'online-join', 'online-lobby'];
// the cloth of the team ribbons: the ten team colours, dark enough for the light letters
const CLOTH = ['#a5322a', '#0c6a63', '#8a6109', '#5240ac', '#a62d69', '#1d609d', '#2c7639', '#a04e10', '#7937aa', '#17735c'];
let root = null, veil = null, back = null, page = '', sig = '', step = 0, tick = 0, flash = null, call = '';
const S = { name:'', code:'', busy:false, err:{} };
const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
// words always go in as text; html is only for the marks written in this file and the avatars of app.js
const E = (t, c, o = {}, ...k) => {
  const e = document.createElement(t); if(c) e.className = c;
  for(const i in o){ if(i === 'on') e.addEventListener('click', o.on); else if(i === 'text') e.textContent = o.text; else if(i === 'html') e.innerHTML = o.html; else e.setAttribute(i, o[i]); }
  e.append(...k.flat(3).filter(Boolean)); return e;
};
const B = (c, on, o, ...k) => E('button', c + ' sv-press', { type:'button', on, ...o }, ...k);
const G = (text, c, on) => B('sv-g ' + c, on, { text }), row = (...k) => E('div', 'sv-row', {}, ...k), pic = (n, c = '') => E('img', c, { src:n.includes('/') ? n : DIR + n + '.webp', alt:'' });
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="#2a1206" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19"/></svg>';
const NEXT = '<svg viewBox="0 0 20 34" fill="none" stroke="#2a1206" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 4 4 17l12 13"/></svg>';
const COPY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="13" height="14" rx="3"/><path d="M8 4.500a2 2 0 0 1 2-1.500h8a3 3 0 0 1 3 3v9a2 2 0 0 1-1.500 2"/></svg>';
const SHARE = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M18 5 6 12l12 7" fill="none"/></svg>';
const LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><rect x="4" y="10.500" width="16" height="10.500" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';

// ---- notices and sheets ----
function toast(m){ if(!root) return; const o = $('.sv-toast'); if(o) o.remove(); const t = E('div', 'sv-toast', { role:'status', text:m }); root.append(t); clearTimeout(tick); tick = setTimeout(() => t.remove(), 2400); }
const still = on => $$('.rv-page').forEach(x => x.inert = on);
function shut(){
  if(!veil) return false;
  const f = back; veil.remove(); veil = back = null; call = ''; still(false);
  const g = E('div', 'sv-guard'); root.append(g); setTimeout(() => g.remove(), 320);      // a fast second tap must not reach what is behind
  if(f && f.isConnected) f.focus({ preventScroll:true });
  return true;
}
function sheet(title, ...k){
  const from = document.activeElement; shut(); $$('.sv-guard, .sv-toast').forEach(x => x.remove());
  const s = E('div', 'sv-sheet', { role:'dialog', 'aria-modal':'true', 'aria-label':title, tabindex:'-1' }, E('button', 'sv-x', { type:'button', 'aria-label':'بستن', html:X, on:shut }), E('h2', '', { text:title }), ...k);
  veil = E('div', 'sv-veil', { on:e => { if(e.target === veil) shut(); } }, s);
  back = from; root.append(veil); still(true); s.focus({ preventScroll:true });
}

// ---- the first page ----
const backB = () => B('rv-back', goBack, { 'aria-label':'برگشت' }), helpB = () => nbUI.round('help', 'روش بازی', groupHelp, 'rv-help');
const hero = t => E('header', 'rv-hero', {}, pic('hero-room', 'rv-bg'), E('h1', '', { text:t }), backB(), helpB());
const go = s => { state.screen = s; render(); };
function home(){
  const pick = (c, t, img, to) => B('rv-pick rv-rope ' + c, () => go(to), {}, pic(img), E('span', '', { text:t }), E('i', '', { html:NEXT })), sr = savedRoom();
  return [E('div', 'rv-scene', {}, pic('hero-home', 'rv-bg'), E('h1', '', { text:'آنلاین با دوستان' }), pic('nakhi', 'rv-nk')), backB(), helpB(),
    pick('rv-gold', 'ساخت اتاق', 'door', 'online-create'), pick('', 'ورود به اتاق', 'ticket', 'online-join'),
    E('div', 'rv-two', {}, sr && G('بازگشت به اتاق ' + sr.code, '', () => rejoinSavedRoom(toast)), G('بازی سریع', 'sv-cream', openQuick)), E('div', 'rv-vines', { 'aria-hidden':'true' }, E('i'), E('i'))];
}

// ---- the two forms ----
function field(id, key, label, o){
  const bad = S.err[key], i = E('input', o.cls || '', { id, type:'text', maxlength:o.max || 20, autocomplete:'off', enterkeyhint:'go', placeholder:o.ph, ...o.attr, ...(bad ? { 'aria-invalid':'true', 'aria-describedby':id + '-e' } : {}) });
  i.value = S[key]; i.disabled = S.busy;
  i.addEventListener('input', () => {
    if(o.fix){ const v = o.fix(i.value); if(v !== i.value) i.value = v; }
    S[key] = i.value; if(S.err[key]){ delete S.err[key]; $('#' + id + '-e').textContent = ''; i.removeAttribute('aria-invalid'); i.parentNode.classList.remove('rv-bad'); }
  });
  return E('div', 'rv-fld', {}, E('label', '', { for:id, text:label }), E('div', 'rv-fbox rv-rope' + (bad ? ' rv-bad' : ''), {}, i), E('div', 'rv-err', { id:id + '-e', role:'alert', text:bad || '' }));
}
function form(join){
  const f = E('form', 'rv-in rv-form sv-scroll', { novalidate:'' }, E('p', 'rv-lead', { text:join ? 'کد اتاق رو از کسی که اتاق رو ساخته بگیر.' : 'اسمت رو بنویس. بعد از ساخت، یه کد ۵ حرفی می‌گیری که دوستات باهاش وارد می‌شن.' }),
    // a pasted code may carry spaces or a dash, so more than five letters are let in and then cleaned
    join && field('rv-code', 'code', 'کد اتاق', { cls:'rv-code', max:12, ph:'_____', attr:{ dir:'ltr', autocapitalize:'characters', spellcheck:'false', 'aria-label':'کد پنج‌حرفی اتاق' }, fix:v => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5) }),
    field('rv-name', 'name', 'نام تو', { ph:'مثلاً سارا' }), S.err.net && E('div', 'rv-err', { role:'alert', text:S.err.net }),
    E('button', 'rv-big rv-rope rv-gold sv-press', { type:'submit', text:join ? (S.busy ? 'در حال ورود…' : 'ورود به اتاق') : (S.busy ? 'در حال ساخت…' : 'ساخت اتاق'), ...(S.busy ? { disabled:'' } : {}) }));
  f.addEventListener('submit', e => { e.preventDefault(); send(join); });
  return [hero(join ? 'ورود به اتاق' : 'ساخت اتاق'), E('div', 'rv-panel rv-rope', {}, f), E('div', 'rv-tail', {}, pic('nakhi', 'rv-nk'))];
}
function send(join){
  if(S.busy) return;
  const name = S.name.trim(), at = page, me = root;
  S.err = {};
  if(join && S.code.length !== 5) S.err.code = 'کد اتاق پنج حرفیه';
  if(!name) S.err.name = 'لطفاً اسمت رو وارد کن'; else if(NBSafety.bad(name)) S.err.name = 'این اسم مناسب نیست. یه اسم دیگه بنویس.';
  const failed = () => { paint(true); const i = $('[aria-invalid]'); if(i) i.focus(); };
  if(S.err.code || S.err.name) return failed();
  if(document.activeElement) document.activeElement.blur();
  S.busy = true; paint(true);
  const say = m => { if(me === root) S.err[join && /پیدا نشد|قفل/.test(m) ? 'code' : 'net'] = m; };
  (join ? onlineJoinRoom(S.code, name, null, { say }) : onlineCreateRoom(name, { say })).then(ok => { if(ok && join) state.joinCode = ''; }).finally(() => {
    if(me !== root) return;      // the player went elsewhere meanwhile
    S.busy = false; if(state.screen === at && root.isConnected) failed();
  });
}

// ---- the room ----
const mine = () => (online.room.players || {})[online.playerId], full = () => onlineTeamsArray().filter(t => t.memberIds.length).length;
const put = (o, path) => window.FB.update(fbRoomRef(path), o);
function person(pid){
  const p = online.room.players[pid] || {}, name = NBSafety.clean(p.name || '؟');
  return E('div', 'rv-pl', { role:'listitem' }, E('span', 'rv-av', { 'aria-hidden':'true', html:avatarHtmlFor(p.av, name) }), E('b', Array.from(name).length > 9 ? 'rv-l' : '', { text:name, title:name }),
    pid === online.playerId && E('small', '', { text:'(تو)' }), pid === online.room.hostId && E('small', '', { text:'میزبان' }), p.ready && p.teamId && E('span', 'rv-chk', { role:'img', 'aria-label':'آماده' }));
}
function team(name, cloth, ids, own, foot){
  const rib = E('h3', 'rv-rib', { text:name }); rib.style.setProperty('--c', cloth);
  return E('section', 'rv-team rv-rope' + (own ? ' rv-me' : ''), { 'aria-label':name }, foot && E('i', 'rv-cor rv-cl'), foot && E('i', 'rv-cor rv-cr'), rib, E('span', 'rv-cnt', { text:faNum(ids.length) + ' نفر' }),
    ids.length ? E('div', '', { role:'list' }, ids.map(person)) : E('div', 'rv-nob', { text:'هنوز کسی نیست' }), foot);
}
const teamCard = (t, i) => {
  const own = (mine() || {}).teamId === t.id, c = TEAM_COLORS.indexOf(t.color);
  return team(faNum(t.name), CLOTH[c >= 0 ? c : i % CLOTH.length], t.memberIds, own, own ? E('div', 'rv-nob rv-own', { text:'✓ تیم توئه' })
    : E('div', 'rv-join', {}, B('rv-sm rv-rope', () => put({ teamId:t.id }, `players/${online.playerId}`), { text:'پیوستن به این تیم', 'data-k':t.id })));
};
// a short answer on the button itself («کپی شد»); it survives a redraw of the page
function answer(k, text){ flash = { k, text }; const f = flash; paint(true); setTimeout(() => { if(flash === f){ flash = null; if(root) paint(true); } }, 1500); }
const roomLink = () => gameLink() + '?room=' + online.roomCode, invite = () => `بیا توی اتاق «نخ بده»! کد اتاق: ${online.roomCode}`;
const toClip = (t, done) => { if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done).catch(() => {}); };
function share(){
  if(navigator.share) navigator.share({ title:'نخ بده', text:invite(), url:roomLink() }).catch(() => {});
  else toClip(invite() + '\n' + roomLink(), () => answer('share', 'لینک کپی شد ✓'));
}
const lab = (k, text, icon, on) => B('rv-sm rv-rope', on, { 'data-k':k, html:icon }, E('span', '', { text:flash && flash.k === k ? flash.text : text }));
function codeCard(){
  const L = [...online.roomCode];
  return [E('h2', 'rv-lab', {}, E('i'), E('span', '', { text:'کد اتاق' }), E('i')), E('div', 'rv-cod rv-rope', { role:'img', 'aria-label':'کد اتاق ' + L.join(' ') }, L.map(c => E('span', '', { text:c }))),
    E('div', 'rv-duo', {}, lab('copy', 'کپی کد', COPY, () => toClip(online.roomCode, () => answer('copy', 'کپی شد ✓'))), lab('share', 'دعوت دوستان', SHARE, share)),
    E('p', 'rv-hint', { text:`این کد رو به دوستات بده تا وارد بشن · ${faNum(Object.keys(online.room.players || {}).length)} نفر توی اتاقن` })];
}
// the group call: the host's link and the same ready-made ways as before, in a sheet
const callSig = () => (online.isHost ? 'h' : 'g') + (safeCallUrl(online.room.callUrl) || '');
function callSheet(){
  const h = online.isHost, u = safeCallUrl(online.room.callUrl), out = (text, href, c) => E('a', 'sv-g sv-press ' + c, { text, href, target:'_blank', rel:'noopener noreferrer' });
  const i = E('input', '', { type:'url', maxlength:300, placeholder:'https://…', 'aria-label':'لینک تماس', dir:'ltr', autocomplete:'off' }), er = E('div', 'rv-err', { role:'alert' });
  i.value = drafts.callUrl || ''; i.addEventListener('input', () => { drafts.callUrl = i.value; er.textContent = ''; });
  const f = h && E('form', 'rv-cform', { novalidate:'' }, E('div', 'rv-fbox rv-rope', {}, i), er, row(E('button', 'sv-g sv-press', { type:'submit', text:'ذخیره' }), u && G('حذف لینک تماس', 'sv-cream', () => { shut(); put({ callUrl:null }); })));
  if(f) f.addEventListener('submit', e => {
    e.preventDefault(); const v = safeCallUrl(i.value); if(!v){ er.textContent = 'لینک باید با https شروع بشه.'; return; }
    drafts.callUrl = ''; shut(); put({ callUrl:v }); toast('لینک تماس ذخیره شد');
  });
  sheet('تماس صوتی', E('p', '', { text:u ? 'میزبان یه تماس گروهی گذاشته. وارد شو تا همدیگه رو بشنوید.' : h ? 'بازی با حرف زدنه. یه تماس گروهی بساز (واتس‌اپ، تلگرام یا Google Meet) و لینکش رو اینجا بذار تا بقیه با یه دکمه وارد بشن.' : 'میزبان هنوز لینک تماسی نذاشته. می‌تونید خودتون هم تو واتس‌اپ یا تلگرام تماس بگیرید.' }),
    u && E('div', 'fv-msg', {}, E('bdi', '', { dir:'ltr', text:new URL(u).hostname.replace(/^www\./, '') })), u && out('پیوستن به تماس', u, ''),
    h && row(out('Google Meet', 'https://meet.google.com/new', 'sv-cream'), out('تلگرام', 'https://t.me/share/url?url=' + encodeURIComponent(roomLink()) + '&text=' + encodeURIComponent(invite()), 'sv-cream'), out('واتس‌اپ', 'https://wa.me/?text=' + encodeURIComponent(invite() + '\n' + roomLink()), 'sv-cream')),
    f, !h && !u && G('باشه', '', shut));
  call = callSig();
}
const lockBar = () => online.room.locked && E('div', 'rv-lockd rv-rope rv-green', { html:LOCK }, E('span', '', { text:'اتاق قفله؛ کس دیگه‌ای نمی‌تونه وارد بشه' }));
const wait = t => E('p', 'rv-wait', { text:t }), ttl = text => E('h2', 'rv-ttl', { text }), leaveB = () => E('button', 'rv-lnk', { type:'button', text:'خروج از اتاق', on:() => { if(!rvAskLeave()) onlineLeaveRoom(); } });
function step1(){
  const r = online.room, h = online.isHost, T = onlineTeamsArray(), un = Object.keys(r.players || {}).filter(id => !r.players[id].teamId);
  return [lockBar(), codeCard(), B('rv-sm rv-rope rv-call', callSheet, { text:safeCallUrl(r.callUrl) ? 'تماس صوتی · لینک آماده است' : 'تماس صوتی' }),
    !T.length && wait(h ? 'اول چند تا تیم بساز تا بقیه بتونن بپیوندن.' : 'میزبان هنوز تیمی نساخته.'), T.map(teamCard), un.length && team('بدون تیم', '#6b5138', un),
    h && T.length < 10 && B('rv-sm rv-rope rv-add', addRoomTeam, { text:'+ افزودن تیم' }),
    h && E('button', 'rv-sw rv-rope', { type:'button', role:'switch', 'aria-checked':String(!!r.locked), on:() => setRoomLock(!online.room.locked) }, E('span', '', { text:'قفل اتاق' }, E('small', '', { text:r.locked ? 'کس دیگه‌ای نمی‌تونه وارد بشه' : 'هنوز هر کسی با کد می‌تونه بیاد' })), E('i')),
    !h && wait('میزبان داره تیم‌ها رو آماده می‌کنه…'), leaveB()];
}
// a picture that fails to load gives its place to the emoji of the game
const face = (src, emoji) => { const i = pic(src); i.addEventListener('error', () => i.replaceWith(E('span', 'rv-em', { 'aria-hidden':'true', text:emoji }))); return i; };
const tile = (on, img, name, sub, act, c = '') => B('rv-tile rv-rope ' + c, act, { 'aria-pressed':String(!!on) }, img, E('b', '', { text:name }), sub && E('small', '', { text:sub }), on && E('span', 'rv-chk'));
const opts = (label, list, val, act) => E('div', 'rv-opt', { role:'group', 'aria-label':label }, list.map(([k, t]) => B('rv-rope', () => act(k), { text:t, 'aria-pressed':String(k === val) })));
const WAY = [['voice', '🎙️ صحبتی'], ['text', '⌨️ متنی']], modeArt = p => face(MODE_ART[p.id] || DIR + 'none', p.icon);
function step2(){
  const r = online.room, set = Array.isArray(r.packs) && r.packs.length ? r.packs : null, mode = r.mode === 'text' ? 'text' : 'voice', sec = onlineBaseSec(), way = WAY.find(x => x[0] === mode)[1];
  const note = E('p', 'rv-hint', { text:mode === 'text' ? 'توضیح‌دهنده سرنخ رو تایپ می‌کنه و هم‌تیمی‌ها حدسشون رو تایپ می‌کنن. حدس درست خودکار ثبت می‌شه و سرنخی که خود کلمه رو داشته باشه ارسال نمی‌شه.' : 'توضیح‌دهنده با صدا توضیح می‌ده (بهتره همه تو یه تماس باشید).' });
  if(!online.isHost) return [lockBar(), set && ttl('مودهای بازی'), set && E('div', 'rv-grid', {}, WORD_PACKS.filter(p => set.includes(p.id)).map(p => E('div', 'rv-tile rv-rope', {}, modeArt(p), E('b', '', { text:p.name })))), ttl('روش بازی: ' + way), note, ttl(`زمان هر راند: ${faNum(sec)} ثانیه`), wait('میزبان داره کلمه‌ها رو آماده می‌کنه…'), leaveB()];
  const cur = set || onlinePacks(), own = WORD_PACKS.filter(p => packOwned(p.id) && !p.fresh), save = ids => { savePacks(ids); sfxSelect(); put({ packs:ids }); };
  return [ttl('با چه کلمه‌هایی بازی کنیم؟'), E('div', 'rv-grid', {}, own.map(p => tile(cur.includes(p.id), modeArt(p), p.name, '', () => {
      const ids = cur.includes(p.id) ? cur.filter(x => x !== p.id) : cur.concat(p.id); if(!ids.length) return toast('حداقل یک مود باید انتخاب باشد'); save(ids);
    })), own.length > 1 && tile(0, face(MODE_ART.random, '🎲'), 'تصادفی', '', () => {
      let ids; do ids = own.map(p => p.id).sort(() => Math.random() - .5).slice(0, Math.random() < .5 ? 1 : 2); while(ids.length === cur.length && ids.every(x => cur.includes(x))); save(ids);
    }), WORD_PACKS.some(p => !packOwned(p.id)) && tile(0, face(MODE_ART.more, '🛍️'), 'مودهای بیشتر', '', () => openShopFrom('pack'))),
    ttl('روش بازی'), opts('روش بازی', WAY, mode, k => put(k === 'text' && sec < 120 ? { mode:k, roundSec:120 } : { mode:k })), note,      // typing is slower than talking
    ttl('زمان هر راند (ثانیه)'), opts('زمان هر راند', ROUND_CHOICES.map(n => [n, faNum(n)]), sec, k => put({ roundSec:k })), leaveB()];
}
function step3(){
  const r = online.room, art = m => { const i = pic(`assets/persian/setup/maps/${m.id}.webp`); i.addEventListener('error', () => { i.src = m.hero || m.preview || m.lite; }, { once:true }); return i; };
  if(!online.isHost){ const m = MAPS.find(x => x.id === r.mapId); return [lockBar(), m && ttl('نقشه‌ی بازی'), m && E('div', 'rv-grid rv-map rv-one', {}, E('div', 'rv-tile rv-rope', {}, art(m), E('b', '', { text:m.name }), E('small', '', { text:m.blurb }))), wait('میزبان داره نقشه رو آماده می‌کنه…'), leaveB()]; }
  const cur = mapOwned(r.mapId) ? r.mapId : selectedMapId(), own = MAPS.filter(m => mapOwned(m.id)), pickMap = id => { LS.set('mapId', id); setActiveMap(id); sfxSelect(); put({ mapId:id }); };
  return [ttl('سفر به کدوم شهر؟'), E('div', 'rv-grid rv-map' + (own.length === 1 ? ' rv-one' : ''), {}, own.map(m => tile(m.id === cur, art(m), m.name, m.blurb, () => { if(m.id !== cur) pickMap(m.id); })),
    own.length > 1 && tile(0, face(MODE_ART.random, '🎲'), 'تصادفی', '', () => { const o = own.filter(m => m.id !== cur); pickMap(o[Math.floor(Math.random() * o.length)].id); }, 'rv-ic'),
    own.length < MAPS.length && tile(0, face(MODE_ART.more, '🗺️'), 'شهرهای بیشتر', '', () => openShopFrom('map'), 'rv-ic')), leaveB()];
}
function dock(n){
  const r = online.room, h = online.isHost, me = mine(), inT = Object.values(r.players || {}).filter(p => p.teamId), ok = full() >= 2, k = [];
  const big = (text, on, off, c = '') => B('rv-big rv-rope rv-gold ' + c, on, { text, ...(off ? { disabled:'' } : {}) }), few = h && !ok && n !== 2 && E('p', 'rv-hint', { text:'حداقل ۲ تیم با عضو لازمه' });
  if(n === 1){
    const on = !!(me && me.ready), t = on ? '✓ آماده‌ام' : 'آماده‌ام', o = { 'aria-pressed':String(on), 'data-k':'ready' }, act = () => put({ ready:!(mine() || {}).ready }, `players/${online.playerId}`);
    const rb = me && me.teamId && (h ? B('rv-big rv-sub rv-rope' + (on ? ' rv-green' : ''), act, { ...o, text:t }) : B('rv-big rv-rope ' + (on ? 'rv-green' : 'rv-gold'), act, o, E('i', 'rv-ro'), E('span', 'rv-t', { text:t }), E('i', 'rv-ro')));
    if(inT.length) k.push(E('p', 'rv-rdy', { role:'status' }, E('i'), E('span', '', { text:`${faNum(inT.filter(p => p.ready).length)} از ${faNum(inT.length)} نفر آماده‌اند` }), E('i')));
    if(h) k.push(E('div', 'rv-duo', {}, big('تایید و ادامه', () => goRoomStep(2), !ok), rb), few); else k.push(rb || wait('یک تیم انتخاب کن تا بتونی آماده بشی.'));
  } else if(h) k.push(E('div', 'rv-duo', {}, n === 2 ? big('ادامه', () => goRoomStep(3)) : big('شروع بازی برای همه', () => startOnlineGame(), !ok, 'rv-s'), B('rv-big rv-sub rv-rope', () => goRoomStep(n - 1), { text:'قبلی' })), few);
  return k.length && E('div', 'rv-dock', {}, k);
}
function lobby(){
  const r = online.room, n = r ? Math.min(3, Math.max(1, (r.lobbyStep | 0) || 1)) : 0;
  return [hero('اتاق بازی'), E('div', 'rv-panel rv-room rv-rope', {}, r ? [E('div', 'rv-body sv-scroll', { tabindex:'-1' }, [step1, step2, step3][n - 1]()), dock(n)] : E('div', 'rv-body', {}, E('p', 'rv-wait rv-w2', { role:'status', text:'در حال اتصال به اتاق…' })))];
}
// the host leaves on purpose: asked first, and nothing changes until «خروج». Guests leave at once; so does a host whose room has not opened yet.
function rvAskLeave(){
  if(!rvOn() || state.screen !== 'online-lobby' || !online.room || !online.isHost || !root) return false;
  const others = Object.keys(online.room.players || {}).some(id => id !== online.playerId);
  nbUI.leave('از اتاق بیرون می‌ری؟', others ? 'تو میزبانی. اگه بری، اتاق می‌مونه و چند ثانیه بعد یکی دیگه از بازیکن‌ها میزبان می‌شه.' : 'تو میزبانی و کس دیگه‌ای توی اتاق نیست. اگه بری، اتاق بسته می‌شه.', onlineLeaveRoom, 'می‌مونم');
  return true;
}
// the bar follows the state of the live connection itself (.info/connected, see armPresence in app.js)
function rvNet(){
  if(!root || !root.isConnected || page !== 'online-lobby') return;
  const off = online.linked === false, bar = $('.rv-net');
  if(off && !bar) root.append(E('div', 'rv-net', { role:'status', text:'اتصال قطع شده؛ داریم دوباره وصل می‌شیم…' })); else if(!off && bar) bar.remove();
}

// ---- drawing ----
let down = 0, late = false;
// a redraw while a finger is on the page would swallow the tap, so it waits for the finger
addEventListener('pointerdown', e => { if(root && root.contains(e.target)) down = performance.now(); }, true);
for(const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { if(down) setTimeout(() => { down = 0; if(late){ late = false; if(root && root.isConnected && rvOn()) paint(); } }, 40); }, true);
const roomSig = () => online.room ? roomWithoutFeed(online.room) + online.isHost : '';
function paint(force){
  if(page === 'online-lobby'){
    if(down && !force){ late = true; return; }
    const s = roomSig(); if(!force && s === sig) return; sig = s;
  }
  const b = $('.rv-body'), n = online.room ? (online.room.lobbyStep | 0) || 1 : 0, y = b && n === step ? b.scrollTop : 0, a = document.activeElement, k = a && a.closest('.rv-page') && root.contains(a) ? [a.id || a.dataset.k, a.className, a.textContent] : null; step = n;
  $$('.rv-page').forEach(x => x.remove());
  const f = page === 'online-home' ? home() : page === 'online-lobby' ? lobby() : form(page === 'online-join');
  f.forEach(x => { x.classList.add('rv-page'); x.inert = !!veil; }); root.prepend(...f);
  if($('.rv-body')) $('.rv-body').scrollTop = y;
  if(k){ const e = $$('.rv-page button, .rv-page input').find(x => k[0] ? (x.id || x.dataset.k) === k[0] : x.textContent === k[2] && x.className === k[1]); if(e) e.focus({ preventScroll:true }); }
  if(veil && call && online.room && call !== callSig()) callSheet();      // the link was changed on another phone while the sheet is open
  rvNet(); size();
}

// ---- in the game ----
const typing = () => !!root && root.isConnected && innerWidth <= 600 && !!document.activeElement && document.activeElement.tagName === 'INPUT' && root.contains(document.activeElement);      // the keyboard may make the window look wide
// before a room has opened, only the way in tells a friends' room from a quick one
const friendsRoom = () => online.room ? !online.room.public : lastRenderedScreen === 'online-lobby' ? page === 'online-lobby' : lastRenderedScreen !== 'online-quick';
function rvOn(){ return PAGES.includes(state.screen) && (state.screen !== 'online-lobby' || friendsRoom()) && (MAP_PHONE.matches || typing()); }
function rvSame(){
  if(!(root && root.isConnected && page === state.screen && lastRenderedScreen === state.screen && rvOn())) return false;
  if(page === 'online-lobby') paint(); else if(page === 'online-home') paint(true);
  return true;
}
function rvBuild(){
  page = state.screen; veil = back = flash = null; call = sig = ''; step = 0; down = 0; late = false;
  S.busy = false; S.err = {}; if(page === 'online-create' || page === 'online-join'){ S.name = LS.get('name', '') || ''; S.code = state.joinCode || ''; }
  if(page === 'online-lobby') ensureOnlineTicker();
  root = E('div', `sv rv rv-at-${page.slice(7)}`); root.addEventListener('focusin', size);
  root.addEventListener('focusout', () => setTimeout(() => { size(); if(root && root.isConnected && page === state.screen && !rvOn()) render(); }, 350));
  paint(true); return root;
}
function rvMount(){ if(!rvOn()){ if(root) root = veil = back = null; page = ''; return; } size(); }
function rvShut(){ return rvOn() && shut(); }
let tall = 0;
function size(){
  if(!root || !root.isConnected) return; const v = window.visualViewport, h = Math.round(v ? v.height : innerHeight), a = document.activeElement;
  root.style.setProperty('--h', h + 'px'); root.style.top = (v ? v.offsetTop : 0) + 'px'; root.classList.toggle('rv-kb', h < 450 && !!a && a.tagName === 'INPUT' && root.contains(a)); root.classList.toggle('rv-short', h < 600);
  if(h < tall && a && a.tagName === 'INPUT' && root.contains(a)) a.scrollIntoView({ block:'nearest' });      // the keyboard has just come up over the field
  tall = h;
}
addEventListener('resize', size);
if(window.visualViewport) for(const e of ['resize', 'scroll']) visualViewport.addEventListener(e, size);
addEventListener('keydown', e => {
  if(!veil || !root || !root.isConnected) return; if(e.key === 'Escape') return void shut(); if(e.key !== 'Tab') return;
  const f = $$('button, a, input', veil), i = f.indexOf(document.activeElement), to = e.shiftKey ? (i <= 0 ? f.at(-1) : null) : i === f.length - 1 ? f[0] : null; if(to){ e.preventDefault(); to.focus(); }
});
if(MAP_PHONE.addEventListener) MAP_PHONE.addEventListener('change', () => { if(PAGES.includes(state.screen) && !typing()) render(); });
Object.assign(self, { rvOn, rvBuild, rvMount, rvSame, rvShut, rvAskLeave, rvNet });
})();
