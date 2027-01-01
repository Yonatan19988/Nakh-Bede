// «حدس کلمه» on a portrait phone: the first page, alone and the race with friends (approved sample CL-0235, in Vazirmatn).
// Every other view keeps the pages of js/daily.js and js/wordrace.js, and so do the rules, the rooms and what is saved: they are only used from here.
// Loaded before daily.js, wordrace.js and app.js; their helpers are used at call time. Every class of these pages gets «dv-» in h().
(function(){
const ART = 'assets/persian/mode-cards/card-daily-ferdowsi.webp';
const KEYS = ['ضصثقفغعهخحجچ', 'شسیبلاتنمکگ', 'ظطژزرذدپو'];
let root = null, M = null, veil = null, from = null, cls = '', drawn = '', down = 0, late = false, drew = false;
const S = { err:'', code:'' };
const $ = (s, r = root) => r && r.querySelector(s);
const names = c => c.split(' ').filter(Boolean).map(x => 'dv-' + x).join(' ');
// element maker: text only ever goes in as text
function h(tag, c, ...kids){ const e = document.createElement(tag); if(c) e.className = names(c); e.append(...kids.flat().filter(k => k != null && k !== false)); return e; }
function btn(c, text, on, k){ const b = h('button', c, text); b.type = 'button'; if(on) b.addEventListener('click', on); if(k) b.dataset.k = k; return b; }
const art = c => { const i = h('img', 'art' + (c ? ' ' + c : '')); i.src = ART; i.alt = 'فردوسی و نخی در کتابخانه'; i.draggable = false; return i; };
const focusK = k => { const b = $(`[data-k="${CSS.escape(k)}"]:not(:disabled)`, M); if(b) b.focus({ preventScroll:true }); };
const me = () => wrMe(), playing = () => !!(wr && wr.room && wr.room.phase === 'play' && wr.local);
const ofAll = () => `کلمهٔ ${faNum(wr.room.r + 1)} از ${faNum(wr.room.rounds)}`;

// ---- the page ----
function page(c, title, ...kids){
  const act = document.activeElement && M.contains(document.activeElement) ? document.activeElement.dataset.k : null, old = $('.dv-fill', M), top = old ? old.scrollTop : 0, was = cls;
  const q = btn('', '؟', help, 'help'), back = btn('', '‹', () => { if(!ask()) goBack(); }, 'back'); q.setAttribute('aria-label', 'راهنما'); back.setAttribute('aria-label', 'برگشت');
  cls = c; M.className = 'dv ' + names(c);
  M.replaceChildren(h('header', '', q, h('span', '', `✧ ${title} ✧`), back), ...kids.flat().filter(Boolean));
  const now = $('.dv-fill', M); if(now && was === c) now.scrollTop = top;
  if(act) focusK(act);
}
function home(){
  const st = dailyStats(), again = $('input', M);
  if(state.wrPending){ S.code = state.wrPending; state.wrPending = null; }
  if(again && cls === 'home') S.code = again.value;
  const solo = btn('big gold', h('b', '', 'تک‌نفره'), () => { S.err = ''; dl.choose = false; render(); }, 'solo');
  solo.append(h('small', '', st.best ? `رکوردت ${faNum(st.best)} کلمه پشت‌همه` : 'رکورد پشت‌سرهمت رو بهتر کن'));
  const duel = btn('big red', h('b', '', 'مسابقه با دوستان'), () => { S.err = ''; wrCreateRoom(); }, 'friends');
  duel.append(h('small', '', 'یک کلمه برای همه، کی زودتر پیداش می‌کنه؟'));
  const inp = h('input', ''), er = h('small', 'msg', S.err);
  Object.assign(inp, { placeholder:'کد اتاق دوستت', maxLength:5, dir:'ltr', autocomplete:'off', autocapitalize:'characters', spellcheck:false, value:S.code }); inp.dataset.k = 'code';
  inp.setAttribute('aria-label', 'کد اتاق'); inp.setAttribute('aria-describedby', 'dv-err'); er.id = 'dv-err'; er.setAttribute('role', 'alert');
  inp.addEventListener('input', () => { S.code = inp.value; S.err = er.textContent = ''; });
  const f = h('form', 'join', inp, h('button', '', 'ورود'));
  f.addEventListener('submit', e => { e.preventDefault(); S.code = inp.value; S.err = er.textContent = ''; wrJoinRoom(inp.value); });
  page('home', 'حدس کلمه', art(), h('p', '', 'با ', h('em', '', `${faNum(DAILY_TRIES)} حدس`), ' کلمهٔ پنهان رو پیدا کن!'), solo, duel, f, er);
}

// ---- the board and the keys, for both ways of playing ----
const nice = t => t.replace(/ه‌ی(?=[\s:؛،.!]|$)/g, 'هٔ');
function say(){
  if(dl.say) return nice(dl.say);
  const s = dailyLoad(), n = dailyLetters(s.word).length;
  if(s.done) return s.won ? 'ایول! پیداش کردی!' : wr ? wgSay() : 'این بار نشد';
  if(!s.guesses.length) return `یه کلمهٔ ${faNum(n)} حرفی بنویس`;
  const f = dailyFeedback(s.guesses[s.guesses.length - 1], s.word), g = f.filter(c => c === 'g').length, y = f.filter(c => c === 'y').length;
  if(DAILY_TRIES - s.guesses.length === 1) return 'آخرین شانس! دقت کن…';
  if(g === n - 1) return 'وای! فقط یکی مونده…';
  if(g + y === 0) return 'هیچ‌کدوم نبود! حرف‌های دیگه رو بزن';
  return 'سبز یعنی جای درست، طلایی یعنی جای دیگه';
}
const MEAN = { g:'جای درست', y:'جای دیگه', x:'نیست' };
function board(rev = -1, joy){
  const s = dailyLoad(), A = dailyLetters(s.word), b = h('div', 'board'), R = s.done || dl.revealing ? [] : wgRow();
  for(let r = 0; r < DAILY_TRIES; r++){
    const g = s.guesses[r], f = g && dailyFeedback(g, s.word), live = r === s.guesses.length && !s.done && !dl.revealing, L = g ? Array.from(g) : [], line = h('div', 'line' + (joy && r === s.guesses.length - 1 ? ' hop' : ''));
    line.dataset.r = r;
    for(let i = 0; i < A.length; i++){
      const ch = g ? L[i] : live ? R[i] || '' : '', ghost = live && !ch && (s.hints || []).includes(i), t = h('div', 'tile' + (ghost ? ' ghost' : '') + (live && i === dl.at ? ' here' : '') + (live && i === dl.pop ? ' pop' : ''), ghost ? A[i] : ch);
      if(g && r !== rev) t.classList.add('is-' + f[i]); else if(g || live) t.classList.add('has');
      if(joy) t.style.animationDelay = i * .07 + 's';
      if(live){ t.dataset.i = i; t.setAttribute('role', 'button'); t.setAttribute('aria-label', `خونهٔ ${faNum(i + 1)}${ch ? '، ' + ch : ghost ? '، راهنما ' + A[i] : ''}`); }
      else if(g && r !== rev) t.setAttribute('aria-label', `${ch}، ${MEAN[f[i]]}`);
      line.append(t);
    }
    b.append(line);
  }
  if(dl.shake){ b.classList.add('dv-shake'); dl.shake = false; }
  dl.pop = -1;
  // one listener for the row; at once, as the keys
  b.addEventListener('pointerdown', e => { const t = e.target.closest('[data-i]'); if(t){ e.preventDefault(); wgMoveCaret(+t.dataset.i); } });
  return b;
}
function keys(){
  const best = wgKeyColours(), box = h('div', 'keys');
  const key = (c, t, fn, label) => { const b = btn(c, t); b.setAttribute('aria-label', label || t); b.addEventListener('pointerdown', e => { if(e.button) return; e.preventDefault(); fn(); }); b.addEventListener('click', e => { if(!e.detail) fn(); }); return b; };
  KEYS.forEach((r, i) => box.append(h('div', 'kr', i === 2 && key('wide gold', 'ثبت', dailySubmitGuess), Array.from(r).map(ch => { const b = key('', ch, () => dailyAddLetter(ch)); if(best[ch]) b.classList.add('is-' + best[ch]); return b; }), i === 2 && key('wide', '⌫', dailyBackspace, 'پاک کردن'))));
  return box;
}
const put = (k, t) => { const e = $(`[data-p="${k}"]`, M); if(e && e.textContent !== t) e.textContent = t; };
const tag = (k, c) => { const e = h('span', c || ''); e.dataset.p = k; return e; };
function texts(rev = -1){
  const s = dailyLoad(), n = s.guesses.length;
  put('msg', rev >= 0 || dl.revealing ? '' : say()); put('coins', faNum(loadProfile().coins) + ' سکه');
  put('turn', s.done && !dl.revealing ? `${faNum(n)} حدس زدی` : `حدس ${faNum(Math.min(n + (rev >= 0 || dl.revealing ? 0 : 1), DAILY_TRIES))} از ${faNum(DAILY_TRIES)}`);
}
// which board is on the page: the word, and whether the panel under it is there
const which = () => { const s = dailyLoad(); return [wr ? 'r' + wr.k : 's' + dailyStats().played, s.word, s.done && !dl.revealing].join('|'); };
function play(){
  const s = dailyLoad(), end = s.done && !dl.revealing, joy = end && s.won && dl.celebrate;
  if(!wr && dl.k !== s.word){ dl.k = s.word; wgResetRow(); dl.say = ''; }
  if(wr) dl.k = null;
  const msg = tag('msg', 'msg'); msg.setAttribute('role', 'status');
  const row = h('div', 'row', wr ? tag('clock', 'clock') : tag('coins'), tag('turn'), !wr && !end && btn('', `راهنما · ${faNum(WORDS_HINT_PRICE)} سکه`, dailyHint, 'hint'));
  page(wr ? 'play race' : 'play', wr ? ofAll() : `کلمهٔ ${faNum(Math.max(1, dailyStats().played + (s.done ? 0 : 1)))}`, h('div', 'top', art(), row), wr && h('div', 'strip'), board(-1, joy), msg, end ? (wr ? waiting(s) : result(s)) : keys());
  M.style.setProperty('--n', dailyLetters(s.word).length);
  drawn = which(); texts(); live(); if(end) dl.celebrate = false; if(joy) bits();
}
function result(s){
  const st = dailyStats(), next = btn('gold', 'کلمهٔ بعدی', () => { dailyNewWord(); wgResetRow(); dl.say = ''; render(); }, 'next');
  const share = btn('', 'اشتراک نتیجه', () => {
    const text = dailyShareText(dailyLoad());
    if(navigator.share) navigator.share({ text }).catch(() => {});
    else if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => { dl.say = 'نتیجه کپی شد؛ برای دوستات بفرست!'; if(alive()) texts(); }).catch(() => {});
  }, 'share');
  return h('div', 'paper pan', h('b', '', s.won ? `آفرین! با ${faNum(s.guesses.length)} حدس` : 'این بار نشد!'), !s.won && h('div', 'letters', dailyLetters(s.word).map(c => h('i', '', c))),
    h('div', '', (s.won ? `پاداش ${faNum(s.coins || 0)} سکه · ${faNum(st.n)} پشت‌هم` : `کلمه «${s.word}» بود`) + ` · رکورد ${faNum(st.best)}`), next, h('div', 'two', share, btn('', 'بازگشت', goBack, 'out')));
}
// what the game asks for when something on the board changes; true when it was drawn here
function dvPaint(rev = -1){
  if(!dvOn() || !alive() || (wr ? !playing() : dl.choose)) return false;
  if(drawn !== which()){ play(); return true; }
  const b = $('.dv-board', M); if(b) b.replaceWith(board(rev)); texts(rev);
  const k = $('.dv-keys', M); if(k && rev < 0 && !dl.revealing) tint(k);
  return true;
}
// the keys stay where they are under the thumbs; only their colours change
function tint(box){ const best = wgKeyColours(); for(const b of box.querySelectorAll('button:not(.dv-wide)')) b.className = best[b.textContent] ? 'is-' + best[b.textContent] : ''; }
function bits(){
  if(!root || wgReduced()) return;
  const C = ['#ffd681', '#28834d', '#187974', '#af3e42', '#fff0cc'], b = h('div', 'bits');
  for(let i = 0; i < 30; i++){ const x = h('i', ''); x.style.cssText = `right:${Math.floor(Math.random() * 100)}%;animation-delay:${Math.random() / 2}s;background:${C[i % 5]}`; b.append(x); }
  root.append(b); setTimeout(() => b.remove(), 2900);
}

// ---- the race ----
const mini = (rows, n) => { const m = h('span', 'mini', Array.from({ length:DAILY_TRIES }, (_, r) => h('i', '', Array.from({ length:n }, (_, c) => h('u', rows && rows[r] ? 'm' + rows[r][c] : ''))))); m.setAttribute('aria-hidden', 'true'); return m; };
const size = () => dailyLetters(dailyPool()[(wr.room.word || 0) % dailyPool().length]).length;
const secs = () => Math.ceil(((wr.room.startAt || 0) + WR_ROUND_MS - srvNow()) / 1000);
const left = () => { const s = Math.max(0, Math.min(WR_ROUND_MS / 1000, secs())); return `${faNum(Math.floor(s / 60))}:${faNum(String(s % 60).padStart(2, '0'))}`; };
const hostAway = () => { const p = wr.room.players[wr.room.hostId]; return !p || !!p.off; };
// the clock, the others and the line of who is still at it
function live(){
  if(!playing() || !alive()) return;
  const c = $('.dv-clock', M); if(!c) return;
  put('clock', left()); c.classList.toggle('dv-hot', secs() <= 20);
  const box = $('.dv-strip', M), r = wr.room, n = size(), list = wrPlayers().filter(id => id !== me()).map(id => {
    const p = wrProg(r, id) || {}, k = (p.rows || []).length, off = !!r.players[id].off;
    return [off ? 'off' : p.done ? (p.won ? 'won' : 'lost') : '', wrName(id), off ? 'قطع شده' : p.done ? (p.won ? `✓ با ${faNum(k)} حدس` : '✕ پیدا نکرد') : k ? `${faNum(k)} حدس` : 'شروع کرد', p.rows || []];
  }), key = JSON.stringify(list);
  if(box && box.dataset.k !== key){
    const x = box.scrollLeft; box.dataset.k = key;
    box.replaceChildren(...(list.length ? list.map(([c, name, t, rows]) => h('div', 'chip ' + c, h('span', '', h('bdi', '', name), h('small', '', t)), mini(rows, n))) : [h('div', 'chip', h('span', '', 'کسی جز تو نمونده'))])); box.scrollLeft = x;
  }
  put('wait', waitText());
}
function waitText(){ const k = wrOpen().length; return k ? `منتظر ${faNum(k)} نفر دیگه… ${left()}` : hostAway() ? 'منتظر میزبان…' : 'الان نتیجه میاد…'; }
function waiting(s){ const t = tag('wait'); t.setAttribute('role', 'status'); return h('div', 'paper pan', h('b', '', s.won ? `آفرین! با ${faNum(s.guesses.length)} حدس` : 'این بار نشد!'), t); }
const face = p => { const a = h('i', 'av'); a.innerHTML = avatarHtmlFor(p.av, p.name); a.setAttribute('aria-hidden', 'true'); return a; };
const person = (id, ...rest) => { const p = wr.room.players[id]; return h('div', 'pl' + (id === me() ? ' me' : '') + (p.off ? ' off' : ''), rest[0], face(p), h('span', 'nm', h('bdi', '', p.name), id === me() && h('small', '', ' (تو)')), rest.slice(1)); };
const connecting = () => page('room', 'مسابقه با دوستان', art(), h('div', 'fill', h('div', 'spin'), h('p', 'wait', 'در حال اتصال…')));
function lobby(r){
  const copy = btn('', 'کپی کد', () => { if(navigator.clipboard) navigator.clipboard.writeText(wr.code).then(() => { copy.textContent = 'کپی شد ✓'; }).catch(() => {}); }, 'copy');
  const call = btn('', 'دعوت دوستان', () => {
    const link = gameLink() + '?wg=' + wr.code, text = `بیا «حدس کلمه» مسابقه بدیم! کد اتاق: ${wr.code}`;
    if(navigator.share) navigator.share({ title:'نخ بده', text, url:link }).catch(() => {});
    else if(navigator.clipboard) navigator.clipboard.writeText(text + '\n' + link).then(() => { call.textContent = 'لینک کپی شد ✓'; }).catch(() => {});
  }, 'invite');
  const host = wrIsHost(), n = wrLive().length, go = btn('big gold', h('b', '', 'شروع مسابقه'), wrStart, 'start'); go.disabled = n < 2;
  const note = h('p', 'wait', host ? (n < 2 ? 'منتظر دوستاتیم… حداقل ۲ نفر' : `${faNum(n)} نفر آماده‌ان`) : 'منتظر میزبانیم که مسابقه رو شروع کنه…'); note.setAttribute('role', 'status');
  page('room lob', 'اتاق دوستان', art(), h('div', 'fill', h('div', 'paper', 'کد اتاق', h('b', 'code', wr.code), h('div', 'two', copy, call)),
    h('div', 'paper list', wrPlayers().map(id => person(id, null, r.players[id].off && h('span', 'tag', 'قطع'), id === r.hostId && h('span', 'tag', 'میزبان')))), host && go, note,
    h('p', 'hint', `${faNum(WR_ROUNDS)} کلمه، هر کدوم حداکثر ۳ دقیقه. حدس کمتر امتیاز بیشتر؛ نفر اول ۲۰ و نفر دوم ۱۰ امتیاز جایزه.`)));
}
function table(r, round){
  const res = r.res || {}, n = round && size();
  return h('div', 'paper list', wrPlayers().sort((a, b) => (r.players[b].score || 0) - (r.players[a].score || 0)).map((id, i) => person(id, h('em', '', faNum(i + 1)), round && mini((wrProg(r, id) || {}).rows, n), round && h('span', 'pts', res[id] ? `+${faNum(res[id])}` : '۰'), h('b', 'sum', faNum(r.players[id].score || 0)))));
}
function results(r){
  const last = r.r + 1 >= r.rounds;
  page('room', ofAll(), art('opt'), h('div', 'fill', h('div', 'paper', 'کلمه این بود', h('b', '', dailyPool()[r.word % dailyPool().length])), table(r, true),
    wrIsHost() ? btn('big gold', h('b', '', last ? 'نتیجهٔ مسابقه' : 'کلمهٔ بعدی'), wrNext, 'next') : h('p', 'wait', last ? 'منتظر میزبان برای نتیجهٔ مسابقه…' : 'منتظر میزبان برای کلمهٔ بعدی…')));
}
function ending(r){
  const { top, mine, won, winners, coins } = wrEnd(), first = wr.seen !== r.startAt; wr.seen = r.startAt;
  page('room fin', 'پایان مسابقه', art('opt'), h('div', 'fill', h('div', 'paper', h('b', '', !top ? 'هیچ‌کس کلمه‌ای پیدا نکرد!' : winners.length > 1 ? 'مساوی شد!' : winners[0] === me() ? 'تو بردی!' : `${wrName(winners[0])} برد!`), top > 0 && winners.length > 1 && h('div', '', winners.map(id => id === me() ? 'تو' : wrName(id)).join(' و ')), `${faNum(mine)} امتیاز · ${faNum(coins)} سکه پاداش`), table(r, false),
    wrIsHost() ? btn('big gold', h('b', '', 'یه مسابقهٔ دیگه'), wrAgain, 'again') : h('p', 'wait', 'اگه میزبان مسابقهٔ دیگه‌ای بذاره، همین‌جا می‌بینی'), btn('', 'خروج از اتاق', () => ask(), 'out')));
  if(first && won) bits();
}
// twice a second while in a room
function dvTick(){ if(!dvOn() || !alive()) return false; live(); return true; }
// the connection of this phone: a line on top; what is typed meanwhile is kept and goes up afterwards
function dvNet(){
  if(!alive() || !dvOn()) return;
  const off = !!(wr && wr.room && !wr.live), bar = $('.dv-net');
  if(!off){ if(bar) bar.remove(); return; }
  if(!bar){ const b = h('div', 'net', 'اینترنتت قطع شده؛ منتظر وصل شدنیم'); b.setAttribute('role', 'alert'); root.append(b); }
}

// ---- questions and messages ----
function shut(){ if(!veil) return false; veil.remove(); veil = null; M.inert = false; if(from) focusK(from); return true; }
function dialog(label, body, list){
  shut(); from = document.activeElement && M.contains(document.activeElement) ? document.activeElement.dataset.k : null;
  const c = h('div', 'paper', h('b', '', label), body, list.map(([t, k, f]) => btn(k, t, f))); c.setAttribute('role', 'alertdialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', label);
  veil = h('div', 'dlg', c); veil.dataset.room = wr ? '1' : ''; root.append(veil); M.inert = true; c.querySelector('button:last-child').focus();
}
function help(){
  const r = !!wr, leg = h('div', 'legend', ['g', 'y', 'x'].map(k => { const e = h('span', '', MEAN[k]); e.classList.add('is-' + k); return e; }));
  dialog(r ? 'مسابقه با دوستان' : 'حدس کلمه', [h('div', '', `در ${faNum(DAILY_TRIES)} تلاش کلمه رو پیدا کن. هر حرف تکراری فقط به تعداد دفعاتی که در جواب هست رنگ می‌گیره.`), leg,
    h('div', '', r ? `همه هم‌زمان یک کلمه رو حدس می‌زنن؛ ${faNum(WR_ROUNDS)} کلمه، هر کدوم حداکثر ۳ دقیقه. هر حدس کمتر ۱۰ امتیاز بیشتر؛ نفر اول ۲۰ و نفر دوم ۱۰ امتیاز جایزه.` : `برای ویرایش، روی خونه بزن. با ${faNum(WORDS_HINT_PRICE)} سکه جای یک حرف رو ببین.`)], [['فهمیدم', '', shut]]);
}
// leaving a room is asked first; true when there was a room to ask about
function ask(){
  if(!wr) return false;
  if(!wr.room){ wrLeaveRoom(); return true; }      // still on the way in: it is simply called off
  const p = wr.room.phase, t = wrPlayers().length < 2 ? 'کسی جز تو نیست؛ این اتاق بسته می‌شه.' : p === 'lobby' ? 'بقیه توی اتاق می‌مونن' + (wrIsHost() ? ' و میزبانی به یکی از اون‌ها می‌رسه.' : '.') : p === 'end' ? 'مسابقه تموم شده.' : 'وسط مسابقه نمی‌تونی با این کد برگردی.';
  dialog('از مسابقه بیرون بری؟', h('div', '', t), [['خروج', 'red', () => { shut(); if(wr) wrLeaveRoom(); }], [p === 'play' ? 'ادامهٔ بازی' : 'می‌مونم', '', shut]]); return true;
}
// the button on the page and the phone's own; outside a game it is app.js that goes back to the modes
function dvBack(){
  if(!alive() || !dvOn()) return false;
  if(shut() || ask()) return true;
  if(!dl.choose){ dl.choose = true; S.err = ''; render(); return true; }
  return false;
}
function goBack(){ if(!dvBack()) self.goBack(); }
let msgT = 0;
// true when it was said here: under the code box on the first page, in the line over the keys, otherwise over the page
function dvSay(t){
  if(!dvOn()) return false;
  if(!alive() || !wr){ S.err = t; if(alive()){ if(cls !== 'home') paint(); else { const e = $('.dv-msg', M); e.textContent = ''; e.textContent = t; } } return true; }
  let m = $('.dv-toast'); if(!m){ m = h('div', 'toast'); m.setAttribute('role', 'status'); root.append(m); }
  m.replaceChildren(h('div', '', t)); clearTimeout(msgT); msgT = setTimeout(() => m.remove(), 2600); return true;
}

// ---- in the game ----
const alive = () => !!(root && root.isConnected);
const typing = () => alive() && innerWidth <= 600 && !!document.activeElement && document.activeElement.tagName === 'INPUT' && root.contains(document.activeElement);      // the keyboard may make the window look wide
// (an old stored js/wordrace.js knows nothing of these pages: the former ones are used then)
function dvOn(){ return state.screen === 'daily' && (MAP_PHONE.matches || typing()) && typeof wrCatchUp === 'function'; }
// a redraw while a finger is on a button would swallow the tap, so it waits for the finger; the keys answer at once and need no wait
addEventListener('pointerdown', e => { if(root && root.contains(e.target)) down = performance.now(); }, true);
for(const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { if(down) setTimeout(() => { down = 0; if(late){ late = false; if(alive() && dvOn()) paint(); } }, 40); }, true);
function paint(){
  if(down && performance.now() - down < 3000 && wr && wr.room && /^room/.test(cls) && wr.room.phase !== 'play'){ late = true; return; }
  late = false;
  if(veil && veil.dataset.room && !(wr && wr.room)) shut();
  if(playing() ? dl.revealing && drawn === which() : wr && wr.room && dl.revealing && /^play/.test(cls)) live();      // the tiles are turning: the page follows when they are done
  else if(wr){
    S.err = ''; const r = wr.room, p = r && r.phase; if(!playing()) drawn = '';
    if(p === 'lobby') lobby(r); else if(p === 'res') results(r); else if(p === 'end') ending(r); else if(!playing()) connecting();
    else if(drawn === which() && !dl.celebrate) live(); else play();
  } else if(dl.choose){ drawn = ''; home(); } else play();
  dvNet();
}
function dvSame(){ if(!(alive() && dvOn() && lastRenderedScreen === 'daily')) return false; paint(); return true; }
function dvBuild(){
  down = 0; late = false; cls = drawn = ''; veil = null; dl.help = false; if(!drew){ S.err = ''; S.code = ''; }
  M = h('main', ''); root = h('div', 'root', M); drew = true; paint();
  root.addEventListener('focusout', () => setTimeout(() => { if(alive() && state.screen === 'daily' && !dvOn()) render(); }, 350));
  return root;
}
function dvMount(){ if(!dvOn() && root){ root = M = veil = null; cls = drawn = ''; if(state.screen !== 'daily') drew = false; } }
// the code box stays in sight when the phone's keyboard comes up
addEventListener('resize', () => { const a = document.activeElement; if(alive() && a && a.tagName === 'INPUT' && root.contains(a)) a.scrollIntoView({ block:'center' }); });
addEventListener('keydown', e => {
  if(!alive() || !veil) return; if(e.key === 'Escape') return void shut(); if(e.key !== 'Tab') return;
  const f = [...veil.querySelectorAll('button')], i = f.indexOf(document.activeElement), to = e.shiftKey ? (i <= 0 ? f.at(-1) : null) : i === f.length - 1 ? f[0] : null; if(to){ e.preventDefault(); to.focus(); }
});
if(MAP_PHONE.addEventListener) MAP_PHONE.addEventListener('change', () => { if(state.screen === 'daily' && !typing()) render(); });
Object.assign(self, { dvOn, dvBuild, dvSame, dvBack, dvSay, dvTick, dvNet, dvPaint, dvMount });
})();
