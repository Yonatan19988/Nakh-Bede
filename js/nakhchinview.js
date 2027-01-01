// «نخ‌چین» on a portrait phone: the first page, alone and with friends (approved page Nakhchin-151, in Vazirmatn).
// Every other view keeps the pages of js/nakhchin.js, and so do the rules, the rooms and what is saved: they are only used from here.
// Loaded before nakhchin.js and app.js; their helpers are used at call time. Every class of these pages gets «nv-» in h().
(function(){
const ART = 'assets/persian/mode-cards/card-nakhchin-rumi.webp';
let root = null, M = null, veil = null, from = null, cls = '', down = 0, late = false, drew = false;
const S = { err:'', code:'' };
const $ = (s, r = root) => r && r.querySelector(s);
const names = c => c.split(' ').filter(Boolean).map(x => 'nv-' + x).join(' ');
// element maker: text only ever goes in as text
function h(tag, c, ...kids){ const e = document.createElement(tag); if(c) e.className = names(c); e.append(...kids.flat().filter(k => k != null && k !== false)); return e; }
function btn(c, text, on, k){ const b = h('button', c, text); b.type = 'button'; if(on) b.addEventListener('click', on); if(k) b.dataset.k = k; return b; }
const ball = (i, t) => h('i', 'ball y' + i % 5, t ?? '');
const art = () => { const i = h('img', 'art'); i.src = ART; i.alt = 'مولانا و نخی در باغ'; i.draggable = false; return i; };
const focusK = k => { const b = $(`[data-k="${CSS.escape(k)}"]:not(:disabled)`, M); if(b) b.focus({ preventScroll:true }); };

// ---- the page ----
function page(title, c, ...kids){
  const act = document.activeElement && M.contains(document.activeElement) ? document.activeElement.dataset.k : null, old = $('.nv-grid,.nv-scroll', M), top = old ? old.scrollTop : 0, was = cls;
  const back = btn('', '‹', () => { if(!ask()) goBack(); }, 'back'); back.setAttribute('aria-label', 'برگشت');
  cls = c; M.className = 'nv ' + names(c === 'home' ? 'home' : 'app ' + c);
  M.replaceChildren(h('header', '', h('span', '', title), back), ...(c === 'home' ? [art()] : []), h('section', '', ...kids));
  const now = $('.nv-grid,.nv-scroll', M); if(now && was === c) now.scrollTop = top;
  if(act) focusK(act);
}
function home(){
  const st = ncStats(), again = $('input', M);
  if(state.ncPending){ S.code = state.ncPending; state.ncPending = null; }
  if(again && cls === 'home') S.code = again.value;
  const solo = btn('gold', h('b', '', 'تک‌نفره'), () => { S.err = ''; ncNewGame(); }, 'solo');
  solo.append(h('small', '', `نخی نخ می‌چینه، تو حدس بزن · ${faNum(NC_ROUNDS)} دور${st.best ? ` · رکورد ${faNum(st.best)}` : ''}`));
  const friends = btn('green', h('b', '', 'آنلاین با دوستان'), () => { S.err = ''; ncCreateRoom(); }, 'friends');
  friends.append(h('small', '', 'اتاق بساز و با دوستات بازی کن'));
  const inp = h('input', ''), er = h('small', 'err', S.err);
  Object.assign(inp, { placeholder:'کد اتاق دوستت', maxLength:5, dir:'ltr', autocomplete:'off', autocapitalize:'characters', spellcheck:false, value:S.code }); inp.dataset.k = 'code';
  inp.setAttribute('aria-label', 'کد اتاق'); inp.setAttribute('aria-describedby', 'nv-err'); er.id = 'nv-err'; er.setAttribute('role', 'alert');
  inp.addEventListener('input', () => { S.code = inp.value; S.err = er.textContent = ''; });
  const f = h('form', '', inp, h('button', '', 'ورود'));
  f.addEventListener('submit', e => { e.preventDefault(); S.code = inp.value; S.err = er.textContent = ''; ncJoinRoom(inp.value); });
  page('✧ نخ‌چین ✧', 'home', h('p', '', 'هر نخ، یه سرنخ برای حدس کلمه‌ست!'), solo, friends, f, er);
}

// ---- pieces ----
function threads(clues, shown, res, anim){
  return h('div', 'thr', clues.map((w, i) => { const on = i < shown || res; return h('div', 'th' + (on ? ' on' : '') + (res && i >= shown ? ' late' : '') + (anim && i === shown - 1 ? ' new' : ''), ball(i, faNum(i + 1)), h('span', '', on ? w : '…')); }));
}
const ptsText = (n, all) => `الان حدس بزنی: ${faNum(ncPoints(Math.max(1, n), all))} امتیاز`, cntText = (n, all) => `${faNum(n)} از ${faNum(all)} نخ`;
const wait = (head, mid, text) => h('div', 'wait', art(), h('h2', '', head), mid, text && h('p', '', text));
const spin = () => h('div', 'spin', ball(0), ball(1), ball(2), ball(3));
function bits(){
  if(!root || wgReduced()) return;
  for(let i = 0; i < 16; i++){ const b = h('i', 'bit y' + i % 5); b.style.left = 4 + i * 6 + '%'; b.style.animationDelay = (i * 7 % 10) / 14 + 's'; root.append(b); setTimeout(() => b.remove(), 3000); }
}
function resCard(ok, a, b){ const c = h('div', 'card res' + (ok ? ' win' : ''), h('i', 'nk'), h('div', '', h('b', '', a), h('small', '', b))); c.setAttribute('role', 'status'); return c; }
function answers(list, can, res, answer, picked, fn){
  return h('div', 'four' + (!can && !res ? ' dim' : ''), list.map(w => {
    const b = btn(res ? (w === answer ? 'ok' : w === picked ? 'bad' : '') : '', w, () => fn(w), 'o' + w); b.disabled = !can;
    if(res && (w === answer || w === picked)) b.setAttribute('aria-label', w + (w === answer ? '، جواب درست' : '، اشتباه'));
    return b;
  }));
}
const tag = (id, t) => { const e = h('span', id === 'cnt' ? 'tag' : '', t); e.dataset.p = id; return e; };
const put = (id, t) => { const e = $(`[data-p="${id}"]`, M); if(e) e.textContent = t; };

// ---- alone ----
function solo(){
  const all = nc.clues.length, head = nc.done ? 'نتیجه' : `دور ${faNum(nc.r + 1)} از ${faNum(NC_ROUNDS)}`, last = nc.r + 1 >= NC_ROUNDS;
  if(nc.done){
    const st = ncStats();
    page(head, 'e', art(), h('div', 'scroll', h('div', 'card end',
      h('h2', '', nc.rights >= 5 ? 'حرف نداری!' : nc.rights >= 3 ? 'آفرین، خوب بود!' : 'دفعه‌ی بعد بهتر می‌شه!'), h('div', 'sum', `${faNum(nc.total)} امتیاز`),
      h('div', 'co', `+${faNum(nc.coins)} سکه · ${faNum(nc.rights)} از ${faNum(NC_ROUNDS)} درست · ${nc.newBest ? 'رکورد تازه!' : `رکورد ${faNum(st.best)}`}`),
      h('div', 'rd', nc.log.map((l, i) => h('div', '', ball(i, faNum(i + 1)), h('span', '', l.w), h('b', '', l.pts ? `+${faNum(l.pts)}` : '۰')))))),
      btn('gold big', 'یه بازی دیگه', () => ncNewGame(), 'again'), btn('big', 'برگشت', goBack, 'out'));
    if(nc.celebrate){ nc.celebrate = false; if(nc.rights >= 3) bits(); focusK('again'); }
    return;
  }
  if(nc.phase === 'pick') return page(head, 'w', wait('نخی داره نخ می‌چینه…', spin(), 'نخ‌ها یکی‌یکی رو می‌شن؛ هرچی زودتر حدس بزنی امتیاز بیشتری می‌گیری.'));
  if(nc.phase === 'reveal') return page(head, 'g', art(), h('div', 'bar', tag('pts', ptsText(nc.shown, all)), tag('cnt', cntText(nc.shown, all))), threads(nc.clues, nc.shown, false, true), h('p', 'ask', 'کدوم کلمه‌ست؟'), answers(nc.opts, true, false, null, null, ncGuess));
  const ok = nc.pick === nc.e.answer, first = cls !== 'r';
  page(head, 'r', art(), resCard(ok, ok ? `آفرین! +${faNum(nc.pts)} امتیاز` : 'اِی… اشتباه بود!', ok ? `با ${faNum(nc.shown)} نخ پیداش کردی.` : `جواب «${nc.e.answer}» بود.`),
    h('div', 'bar', h('span', '', `امتیازت تا اینجا: ${faNum(nc.total)}`), tag('cnt', cntText(nc.shown, all))), threads(nc.clues, nc.shown, true), answers(nc.opts, false, true, nc.e.answer, nc.pick),
    btn('gold big', last ? 'نتیجه‌ی بازی' : 'دور بعد', ncNextRound, 'next'));
  if(first){ if(ok) bits(); focusK('next'); }
}
// the next clue of the game alone, without redrawing the page under the finger
function nvPaint(){
  if(!nvOn() || !alive() || !nc || ncOn) return false;
  const box = $('.nv-thr', M); if(!box || cls !== 'g'){ paint(); return true; }
  box.replaceWith(threads(nc.clues, nc.shown, false, true)); put('pts', ptsText(nc.shown, nc.clues.length)); put('cnt', cntText(nc.shown, nc.clues.length));
  return true;
}

// ---- with friends ----
const TEAM = { a:'ta', b:'tb' };
function ring(t){ const e = h('span', 'ring', h('span', '')); e.setAttribute('role', 'timer'); wind(e, t); return e; }
function wind(e, t){ const l = Math.max(0, Math.ceil(((t.pickEnd || 0) - srvNow()) / 1000)); e.style.setProperty('--p', Math.min(1, l / 60)); e.classList.toggle('nv-low', l <= 10); e.firstChild.textContent = faNum(l); }
const scores = () => h('div', 'teams', ncActiveTeams().map(k => h('div', 'team ' + TEAM[k], h('span', '', NC_TEAMS[k].name), h('b', '', faNum((ncOn.room.score && ncOn.room.score[k]) || 0)))));
function friends(){
  const r = ncOn.room;
  if(!r || r.phase === 'shut') return page('نخ‌چین', 'w', wait('در حال اتصال…', spin()));
  const t = r.turn || {}, me = ncMe();
  if(r.phase === 'lobby') return lobby(r, me);
  if(r.phase === 'pick') return t.picker === me ? picker(t) : waiting(t, r.players[me].team === t.team);
  if(r.phase === 'end') return ending();
  const mine = r.players[me].team === t.team;
  if(r.phase === 'guess'){
    const can = t.picker !== me && mine, n = ncShown(t), all = t.clues.length; ncOn.shown = n;
    return page(can ? 'حدس بزن!' : 'نخ‌چین', 'g', art(), h('p', 'ask', can ? `نخ‌های ${ncName(t.picker)}؛ حدس بزن!` : t.picker === me ? 'یارت داره حدس می‌زنه…' : `${NC_TEAMS[t.team].name} داره حدس می‌زنه…`),
      h('div', 'bar', tag('pts', ptsText(n, all)), tag('cnt', cntText(n, all))), threads(t.clues, n, false, false), scores(), answers(t.opts || [], can, false, null, null, ncGuessOnline));
  }
  const word = NC_WORDS[t.w][0], ok = !!t.guess && t.guess.w === word, first = ncOn.bits !== r.r;
  page('نتیجه‌ی دور', 'r', art(), resCard(ok, ok ? `${NC_TEAMS[t.team].name}: +${faNum(t.pts)} امتیاز` : t.guess ? 'اِی… اشتباه بود!' : t.clues ? 'وقت تموم شد!' : 'نخی نرسید!', `کلمه «${word}» بود${t.guess ? ` · ${ncName(t.guess.by)} زد «${t.guess.w}»` : ''}.`),
    t.clues && threads(t.clues, t.guess ? t.guess.shown : t.clues.length, true), scores(), answers(t.opts || [], false, true, word, t.guess && t.guess.w),
    ncIsHost() ? btn('gold big', r.r + 1 >= r.rounds ? 'نتیجه‌ی بازی' : 'دور بعد', ncNextTurn, 'next') : h('p', 'hint', 'منتظر میزبان برای دور بعد…'));
  ncOn.bits = r.r; if(first && ok && mine) bits();
}
function lobby(r, me){
  ncOn.bits = null;
  const copy = btn('', 'کپی کد', () => { if(navigator.clipboard) navigator.clipboard.writeText(ncOn.code).then(() => { copy.textContent = 'کپی شد ✓'; }).catch(() => {}); }, 'copy');
  const call = btn('green', 'دعوت دوستان', () => {
    const link = gameLink() + '?nc=' + ncOn.code, text = `بیا «نخ‌چین» بازی کنیم! کد اتاق: ${ncOn.code}`;
    if(navigator.share) navigator.share({ title:'نخ بده', text, url:link }).catch(() => {});
    else if(navigator.clipboard) navigator.clipboard.writeText(text + '\n' + link).then(() => { call.textContent = 'لینک کپی شد ✓'; }).catch(() => {});
  }, 'invite');
  const cols = h('div', 'two cols', ['a', 'b'].map(k => {
    const mine = r.players[me].team === k, c = btn('col ' + TEAM[k] + (mine ? ' mine' : ''), h('b', '', NC_TEAMS[k].name), () => { if(!mine && ncCan('lobby')) window.FB.update(ncRef('players/' + me), { team:k }); }, 't' + k), list = ncPlayers(k);
    c.setAttribute('aria-pressed', mine);
    c.append(...(list.length ? list.map(id => { const p = r.players[id], av = h('i', 'av'); av.innerHTML = avatarHtmlFor(p.av, p.name); av.setAttribute('aria-hidden', 'true'); return h('div', 'pl' + (id === me ? ' me' : ''), av, h('span', '', p.name + (id === me ? ' (تو)' : '')), id === r.hostId && h('em', '', 'میزبان')); }) : [h('span', 'hint', 'هنوز کسی نیست')]));
    return c;
  }));
  const host = ncIsHost(), ok = ncTeamsReady(), go = btn('gold big', 'شروع بازی', ncStartGame, 'start'); go.disabled = !ok;
  page('اتاق نخ‌چین', 'l', art(), h('div', 'scroll', h('div', 'card code', h('small', '', 'کد اتاق'), h('b', '', ncOn.code), h('div', 'two', copy, call)), cols, h('p', 'hint', 'روی تیم دیگه بزن تا عوض بشی. با ۲ نفر هم می‌تونید با هم یه تیم باشید.')),
    host && !ok && h('p', 'hint', 'منتظر بقیه‌ایم… هر تیم حداقل ۲ نفر.'), host ? go : h('p', 'ask', 'منتظر میزبانیم که بازی رو شروع کنه…'));
}
// the one who picks: the word, the minute, fifty words, and the picked ones in their order
function picker(t){
  const my = ncOn, grid = h('div', 'grid'), sel = h('div', 'sel'), cnt = h('span', ''), bonus = h('span', 'tag'), send = btn('gold big', 'بفرست برای یارم', () => ncSendClues(my.sel), 'send');
  const flip = w => {
    const i = my.sel.indexOf(w);
    if(i >= 0) my.sel.splice(i, 1); else if(my.sel.length < NC_MAX) my.sel.push(w);
    else { bonus.textContent = 'پر شد؛ یکی رو بردار'; bonus.classList.remove('nv-shake'); void bonus.offsetWidth; bonus.classList.add('nv-shake'); return; }
    draw(i < 0);
  };
  const cells = (t.board || []).map(w => { const c = btn('ch' + (w.replace(/‌/g, '').length > 7 ? ' long' : ''), h('i', 'ball'), () => flip(w), 'w' + w); c.append(h('span', '', w)); grid.append(c); return [w, c]; });
  const draw = added => {
    const n = my.sel.length, at = sel.contains(document.activeElement);
    cells.forEach(([w, c]) => { const i = my.sel.indexOf(w); c.classList.toggle('nv-on', i >= 0); c.setAttribute('aria-pressed', i >= 0); c.firstChild.className = names('ball y' + Math.max(0, i) % 5); c.firstChild.textContent = i >= 0 ? faNum(i + 1) : ''; });
    sel.replaceChildren(...(n ? my.sel.map((w, i) => { const b = btn('', ball(i, faNum(i + 1)), () => flip(w)); b.append(w, h('i', 'x', '×')); b.setAttribute('aria-label', `برداشتن ${w}`); return b; }) : [h('p', '', 'به همون ترتیبی که می‌چینی، برای یارت رو می‌شن.')]));
    if(added) sel.scrollLeft = -sel.scrollWidth; if(at && sel.querySelector('button')) sel.querySelector('button').focus({ preventScroll:true });
    cnt.textContent = `${faNum(n)} از ${faNum(NC_MAX)} نخ چیدی`; bonus.hidden = !n; bonus.textContent = n < NC_MAX ? `+${faNum(10 * (NC_MAX - n))} امتیاز اضافه` : `${faNum(NC_MAX)} نخ کامل شد`; send.disabled = !n;
  };
  page('نوبت تو', 'p', h('div', 'card target', h('div', '', h('small', '', 'کلمه‌ی تو (فقط تو می‌بینی)'), h('b', '', NC_WORDS[t.w][0])), ring(t)), grid, h('div', 'bar', cnt, bonus), sel, send);
  draw();
}
function waiting(t, mine){ page('نخ‌چین', 'w', wait(`${ncName(t.picker)} داره نخ می‌چینه…`, ring(t), mine ? 'آماده باش! نخ‌ها یکی‌یکی رو می‌شن؛ هرچی زودتر حدس بزنی امتیاز بیشتری می‌گیری.' : `نوبت ${NC_TEAMS[t.team].name}ه. تو فقط تماشا می‌کنی.`), scores()); }
function ending(){
  const { sc, teams, myTeam, winners, won, coins } = ncResult(), first = ncOn.bits !== 'end';
  page('پایان بازی', 'e', art(), h('div', 'scroll', h('div', 'card end', h('h2', '', teams.length < 2 ? 'آفرین به تیمتون!' : winners.length > 1 ? 'مساوی شد!' : `${NC_TEAMS[winners[0]].name} برد!`), h('div', 'sum', `${faNum(sc[myTeam] || 0)} امتیاز`), h('div', 'co', `${NC_TEAMS[myTeam].name} · +${faNum(coins)} سکه`)), scores()),
    ncIsHost() ? btn('gold big', 'یه بازی دیگه', ncAgain, 'again') : h('p', 'hint', 'میزبان می‌تونه یه بازی دیگه شروع کنه.'), btn('big', 'خروج از اتاق', () => ask(), 'out'));
  ncOn.bits = 'end'; if(first && won) bits();
}
// four times a second while in a room: the minute and the clues that turn up
function nvTick(){
  if(!nvOn() || !alive()) return false;
  const r = ncOn.room, t = r.turn || {}, g = $('.nv-ring', M); if(g) wind(g, t);
  if(r.phase === 'guess' && cls === 'g' && t.clues){
    const n = ncShown(t);
    if(n !== ncOn.shown){ ncOn.shown = n; const b = $('.nv-thr', M); if(b) b.replaceWith(threads(t.clues, n, false, true)); put('pts', ptsText(n, t.clues.length)); put('cnt', cntText(n, t.clues.length)); if(n) sfxTap(); }
  }
  return true;
}
// the connection of this phone: a line on top, and nothing can be pressed until it is back
function nvNet(){
  if(!alive() || !nvOn()) return;
  const off = !!(ncOn && ncOn.room && ncOn.linked === false), bar = $('.nv-off', M);
  if(!off){ if(bar) paint(); return; }
  if(!bar){ const b = h('div', 'off', 'اینترنتت قطع شده… منتظر وصل شدنیم.'); b.setAttribute('role', 'alert'); $('section', M).prepend(b); }
  M.querySelectorAll('section button').forEach(b => { b.disabled = true; });
}

// ---- questions and messages ----
function shut(){ if(!veil) return false; veil.remove(); veil = null; M.inert = false; if(from) focusK(from); return true; }
function dialog(q, list){
  shut(); from = document.activeElement && M.contains(document.activeElement) ? document.activeElement.dataset.k : null;
  const c = h('div', 'card', h('p', '', q), list.map(([t, k, f]) => btn(k, t, f))); c.setAttribute('role', 'alertdialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', q);
  veil = h('div', 'dlg', c); root.append(veil); M.inert = true; c.querySelector('button:last-child').focus();
}
// leaving a room is asked first; true when there was a room to ask about
function ask(){
  if(!ncOn) return false;
  if(!ncOn.room){ ncLeaveRoom(); return true; }      // still on the way in: it is simply called off
  dialog('از اتاق بیرون بری؟', [['آره، می‌رم', 'gold', () => { shut(); if(ncOn) ncLeaveRoom(); }], ['می‌مونم', '', shut]]); return true;
}
// the button on the page and the phone's own; outside a game it is app.js that goes back to the modes
function nvBack(){
  if(!alive() || !nvOn()) return false;
  if(shut() || ask()) return true;
  if(nc){ ncStop(); nc = null; S.err = ''; render(); return true; }
  return false;
}
function goBack(){ if(!nvBack()) self.goBack(); }
let msgT = 0;
// true when it was said here: under the code box on the first page, otherwise over the page
function nvSay(t){
  if(!nvOn()) return false;
  if(!alive() || (!ncOn && !nc)){ S.err = t; if(alive()){ if(cls !== 'home') paint(); else { const e = $('.nv-err', M); e.textContent = ''; e.textContent = t; } } return true; }
  let m = $('.nv-msg'); if(!m){ m = h('div', 'msg'); m.setAttribute('role', 'status'); root.append(m); }
  m.replaceChildren(h('div', '', t)); clearTimeout(msgT); msgT = setTimeout(() => m.remove(), 2600); return true;
}

// ---- in the game ----
const alive = () => !!(root && root.isConnected);
const typing = () => alive() && innerWidth <= 600 && !!document.activeElement && document.activeElement.tagName === 'INPUT' && root.contains(document.activeElement);      // the keyboard may make the window look wide
function nvOn(){ return state.screen === 'nakhchin' && (MAP_PHONE.matches || typing()); }
// a redraw while a finger is on the page would swallow the tap, so it waits for the finger
addEventListener('pointerdown', e => { if(root && root.contains(e.target)) down = performance.now(); }, true);
for(const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { if(down) setTimeout(() => { down = 0; if(late){ late = false; if(alive() && nvOn()) paint(); } }, 40); }, true);
function paint(){
  const held = down && performance.now() - down < 3000;
  if(held && ncOn && ncOn.room && cls !== 'w'){ late = true; return; }
  late = false;
  for(const b of root.querySelectorAll('.nv-bit')) b.remove();
  if(veil && !(ncOn && ncOn.room)) shut();
  if(ncOn){ S.err = ''; friends(); } else if(nc) solo(); else home();
  nvNet();
}
function nvSame(){ if(!(alive() && nvOn() && lastRenderedScreen === 'nakhchin')) return false; paint(); return true; }
function nvBuild(){
  down = 0; late = false; cls = ''; veil = null; if(!drew){ S.err = ''; S.code = ''; }
  M = h('main', ''); root = h('div', 'root', M); drew = true; paint();
  root.addEventListener('focusout', () => setTimeout(() => { if(alive() && state.screen === 'nakhchin' && !nvOn()) render(); }, 350));
  return root;
}
function nvMount(){ if(!nvOn() && root){ root = M = veil = null; cls = ''; if(state.screen !== 'nakhchin') drew = false; } }
// the code box stays in sight when the phone's keyboard comes up
addEventListener('resize', () => { const a = document.activeElement; if(alive() && a && a.tagName === 'INPUT' && root.contains(a)) a.scrollIntoView({ block:'center' }); });
addEventListener('keydown', e => {
  if(!alive() || !veil) return; if(e.key === 'Escape') return void shut(); if(e.key !== 'Tab') return;
  const f = [...veil.querySelectorAll('button')], i = f.indexOf(document.activeElement), to = e.shiftKey ? (i <= 0 ? f.at(-1) : null) : i === f.length - 1 ? f[0] : null; if(to){ e.preventDefault(); to.focus(); }
});
if(MAP_PHONE.addEventListener) MAP_PHONE.addEventListener('change', () => { if(state.screen === 'nakhchin' && !typing()) render(); });
Object.assign(self, { nvOn, nvBuild, nvSame, nvBack, nvSay, nvTick, nvNet, nvPaint, nvMount });
})();
