// «حدس کلمه» — a race with friends. A room lives at wgrooms/CODE:
//   hostId, createdAt, phase: lobby | play | res | end, r, rounds, word (index in dailyPool()), startAt,
//   players {uid: {name, av, score, off (when the connection dropped; gone once the player is back), left (on the way out by choice, for a moment)}},
//   prog {uid: {rows: ['gyx..'], done, won, t, k (the startAt of the word these rows belong to)}}, res {uid: points}
// Everyone guesses the same word on their own board; the others' rows show only as colours.
// The rooms are here, for every screen; the pages of portrait phones are in js/dailyview.js, the others below.
// Needs: daily.js (the board, dl, dailyPool…), nakhchin.js (the join form styles), app.js.
const WR_ROUNDS = 5, WR_ROUND_MS = 180000;
// A player whose connection drops keeps the seat, the guesses and the score, and is only marked «off»: the rules let nobody
// back into a race that has started, so the record must not go. The host passes on after WR_HOST_MS; a word does not wait
// for somebody who has been away for WR_BACK_MS.
const WR_HOST_MS = 5000, WR_BACK_MS = 20000, WR_LOBBY_MS = 15000;
let wr = null;        // { code, room, unsub, local, mem, key, linked, live, good, undo }; each try at a room is a new object, so a late answer finds itself outdated
let wrTick = null;

function wrRefOf(my, path){ return window.FB.ref(window.FB.db, 'wgrooms/' + my.code + (path ? '/' + path : '')); }
function wrRef(path){ return wrRefOf(wr, path); }
function wrMe(){ return window.FB && window.FB.uid; }
function wrIsHost(){ return !!(wr && wr.room && wr.room.hostId === wrMe()); }
function wrPlayers(){ const pl = (wr.room && wr.room.players) || {}; return Object.keys(pl).filter(id => pl[id]).sort(); }
// those who are connected now
function wrLive(){ return wrPlayers().filter(id => !wr.room.players[id].off); }
function wrName(id){ const p = wr.room.players[id]; return p ? p.name : 'بازیکن'; }
function wrMyName(){ try{ return (loadProfile().name || LS.get('name', '') || 'بازیکن').slice(0, 20); }catch(e){ return 'بازیکن'; } }
// the rows of a player for the word being played; what belongs to another word (sent late after a cut) counts for nothing
function wrProg(r, id){ const p = r.prog && r.prog[id]; return p && (!p.k || p.k === r.startAt) ? p : null; }
const wrSay = t => { if(!dvSay(t)) toastHome(t); };
// a clear word when the database refuses: usually its rules for these rooms are not published yet
function wrFail(err){
  const code = String((err && (err.code || err.message)) || '').toLowerCase();
  const t = code.includes('permission') ? 'ساخت یا ورود به اتاق ممکن نشد: دسترسی سرور به این بخش هنوز فعال نشده.' : fbErrorText(err);
  if(!dvSay(t)) nbUI.open({ kind:'err', title:'نشد!', text:t });
}
function wrReady(){
  if(!fbReadyOrWarn(dvOn() ? dvSay : undefined)) return false;
  if(navigator.onLine !== false) return true;
  wrFail(new Error('offline')); return false;
}
// a try at a room that is given up: nothing may open afterwards, and only what this try itself wrote is taken back
// (writes reach the database in order, so this also undoes one still on its way)
function wrCancel(){
  const my = wr; wr = null; if(!my) return;
  wrDrop(my);
  if(my.undo) my.undo().catch(() => {});
}
function wrDrop(my){ for(const k of ['unsub', 'unlink']){ const f = my[k]; my[k] = null; try{ if(typeof f === 'function') f(); }catch(e){} } }
function wrTry(code){ if(wr) wrCancel(); const my = wr = { code, room: null, local: null, mem: {}, linked: true, live: true }; if(dvOn()) render(); return my; }

function wrCreateRoom(){
  if(!wrReady()) return;
  const me = wrMe(), my = wrTry(genRoomCode());
  my.undo = () => window.FB.remove(wrRefOf(my));      // the room is this try's own, and its code has not been shown to anyone
  window.FB.set(wrRefOf(my), { hostId: me, createdAt: srvNow(), phase: 'lobby', r: 0, rounds: WR_ROUNDS,
    players: { [me]: { name: wrMyName(), av: myAvatarPayload(), score: 0 } } })
    .then(() => wrSubscribe(my)).catch(err => { if(wr !== my) return; wr = null; if(dvOn()) render(); wrFail(err); });
}
function wrJoinRoom(code){
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  if(code.length < 5){ wrSay('کد اتاق ۵ حرفیه'); return; }
  if(!wrReady()) return;
  const me = wrMe(), my = wrTry(code);
  const no = t => { if(wr !== my) return; wr = null; if(dvOn()) render(); wrSay(t); };
  const NONE = 'اتاقی با این کد پیدا نشد', LATE = 'این مسابقه شروع شده؛ صبر کن تموم بشه';
  const read = () => window.FB.get(wrRefOf(my));
  (wrGoing[code] ? wrGoing[code].then(read) : read()).then(snap => {
    if(wr !== my) return;
    const r = snap.exists() ? snap.val() : null;
    if(!r || !r.hostId || !r.players || r.phase === 'shut') return no(NONE);
    if(r.players[me] && !r.players[me].left) return wrSubscribe(my);
    if(r.phase !== 'lobby') return no(LATE);
    my.undo = () => wrGo(my);      // only this player's own seat, or a room that everybody else has left as well
    return window.FB.set(wrRefOf(my, 'players/' + me), { name: wrMyName(), av: myAvatarPayload(), score: 0 }).then(() => wrSubscribe(my), err => {
      if(wr !== my) return;
      if(!/permission/i.test(String((err && (err.code || err.message)) || ''))) throw err;
      return window.FB.get(wrRefOf(my)).then(s => no(s.exists() && s.val().phase && s.val().phase !== 'shut' ? LATE : NONE));      // it started or closed a moment ago
    });
  }).catch(err => { if(wr !== my) return; wr = null; if(dvOn()) render(); wrFail(err); });
}
function wrSubscribe(my){
  if(wr !== my) return;
  const F = window.FB, me = wrMe(), seat = wrRefOf(my, 'players/' + me);
  my.unlink = F.onValue(F.ref(F.db, '.info/connected'), s => {
    if(wr !== my) return;
    my.linked = s.val() === true;
    if(my.linked){
      try{ my.bye = F.onDisconnect(seat); my.bye.update({ off: { '.sv': 'timestamp' } }).catch(() => {}); }catch(e){}
      // what this phone shows may be old until the database has answered once; nothing is decided from it before that
      if(my.was){ const n = my.cut = (my.cut || 0) + 1, ok = () => { if(wr === my && my.cut === n && my.linked){ my.live = true; wrHostDuties(); dvNet(); } }; my.was = false; F.update(seat, { off: null }).then(ok, ok); }
    } else { my.was = !!my.room; my.live = false; my.good = null; my.noHost = 0; }
    dvNet();
  });
  const un = F.onValue(wrRefOf(my), snap => {
    if(wr !== my) return;
    const r = snap.exists() ? snap.val() : null, prev = my.room;
    if(!r || !r.players || !r.players[me] || !r.players[me].name){
      // taken out of the waiting room while the connection was down: the same seat again, once for each time
      if(r && r.phase === 'lobby' && r.players && prev && prev.players[me] && my.linked && !my.again){
        const p = prev.players[me]; my.again = true;
        F.set(seat, Object.assign({ name: p.name, score: 0 }, p.av ? { av: p.av } : {})).catch(() => { if(wr === my) wrOut(); });
        return;
      }
      return wrOut();
    }
    // somebody on the way out by choice is no longer one of us; the host sweeps up a seat whose phone was closed half-way
    my.left = {};
    for(const id in r.players) if(id !== me && r.players[id].left){ my.left[id] = r.players[id].left; delete r.players[id]; }
    my.again = false; my.undo = null;      // in: from here on, going away is leaving
    if(!wrKeep(my, r)) return;
    my.room = r;
    if(r.players[me].off && my.linked && !my.was) F.update(seat, { off: null }).catch(() => {});      // the mark of the old connection may come after the new one is made
    wrBoardFor(my, r);
    wrHostDuties();
    if(wr !== my || my.room !== r) return;
    const pl = {};
    for(const id in r.players){ const p = r.players[id]; pl[id] = [p.name, p.av, p.score, (r.phase === 'lobby' || dvOn()) && !!p.off]; }
    const key = JSON.stringify([r.phase, r.r, r.startAt, r.hostId, pl, r.prog, r.res]);
    if(key !== my.key){
      const onlyProg = my.key && r.phase === 'play' && my.lastPhase === 'play' && my.lastR === r.r;
      my.key = key; my.lastPhase = r.phase; my.lastR = r.r;
      if(state.screen === 'daily'){
        // during play, the others' progress only redraws the strip, not the board under the player's thumbs
        if(onlyProg && document.querySelector('.wr-strip')){
          document.querySelector('.wr-strip').replaceWith(wrStrip());
          const wp = document.querySelector('.wr-wait'); if(wp) wp.replaceWith(wrWaitPanel());
        } else if(!dl.revealing || dvOn()) render();
      }
    }
  });
  if(wr !== my){ un(); return; }
  my.unsub = un;
  dl.choose = false;
  state.screen = 'daily';
  wrStartTick();
  render();
}
// our own board: a fresh one for a new word, the same one when a word we have begun is shown again (after a cut, or the page was opened anew)
function wrBoardFor(my, r){
  if(r.phase !== 'play' || typeof r.word !== 'number'){ if(r.phase !== 'res') my.local = null; return; }
  if(my.k === r.startAt && my.local) return;
  const w = dailyPool()[r.word % dailyPool().length];
  my.k = r.startAt; my.local = my.mem[my.k];
  if(!my.local){
    const s = LS.get('wrBoard', null), g = s && s.c === my.code && s.k === my.k && Array.isArray(s.g) ? s.g.filter(x => dailyLetters(x).length === dailyLetters(w).length).slice(0, DAILY_TRIES) : [];
    const won = g.length > 0 && g[g.length - 1] === nbNorm(w);
    my.local = my.mem[my.k] = { word: w, guesses: g, done: won || g.length >= DAILY_TRIES, won, t: s && g.length ? s.t : null };
  }
  wgResetRow(); dl.say = ''; dl.revealing = false;
}
function wrOut(){ const on = state.screen === 'daily'; wrLeaveLocal(); if(on) wrSay('از اتاق بیرون اومدی'); }
function wrLeaveLocal(){
  if(!wr) return;
  const my = wr; wr = null;
  wrDrop(my);
  clearInterval(wrTick); wrTick = null;
  dl.choose = true;
  if(state.screen === 'daily') render();
}
// leaving on purpose: the seat goes, and with it the way back into a race that has started
function wrLeaveRoom(){
  if(!wr) return;
  if(!wr.room){ wrCancel(); dl.choose = true; if(state.screen === 'daily') render(); return; }      // still on the way in: it is simply called off
  const my = wr, r = my.room, others = wrPlayers().filter(id => id !== wrMe());
  const alone = !others.length && r.phase !== 'lobby' && my.live, up = others.length && wrIsHost() ? { hostId: wrHeir(r, others) } : {};
  wrLeaveLocal();
  try{ if(my.bye) my.bye.cancel().catch(() => {}); }catch(e){}
  (alone ? window.FB.remove(wrRefOf(my)) : wrGo(my, up)).catch(() => {});      // nobody can come into a race that runs, so the last one takes the room away at once
}
const wrHeir = (r, ids) => ids.find(id => r.players[id] && !r.players[id].off) || ids[0];
// Going out in two steps, because the rules let only a player take a room away. The seat is marked «left» first and the
// room is looked at afterwards: when several go at the same moment, the last mark sees all the others, and that phone
// removes the room. Somebody who is only cut off has no such mark, so the room stays for them.
const wrGoing = {};
function wrGo(my, up){
  const F = window.FB, me = wrMe(), room = wrRefOf(my), t = srvNow();
  const step = s => {
    const r = s.val(), p = r && r.players && r.players[me];
    if(!p || p.left !== t) return;      // already gone, or in again with a new seat
    const rest = Object.keys(r.players).filter(id => id !== me && !r.players[id].left).sort();
    if(rest.length) return F.update(room, Object.assign({ ['players/' + me]: null, ['prog/' + me]: null }, rest.includes(r.hostId) ? {} : { hostId: wrHeir(r, rest) }, r.phase === 'shut' ? { phase: 'lobby' } : {}));
    // in the waiting room somebody may be coming in at this very moment: it is closed first, then looked at again
    return r.phase === 'lobby' ? F.update(room, { phase: 'shut' }).then(() => F.get(room)).then(step) : F.remove(room);
  };
  const look = n => F.get(room).then(step).catch(err => {
    if(n && !/permission/i.test(String((err && (err.code || err.message)) || ''))) return new Promise(ok => setTimeout(ok, 3000)).then(() => look(n - 1));
  });
  // coming in again with the same code waits until this is done
  const p = F.update(room, Object.assign({ ['players/' + me + '/left']: t }, up)).then(() => look(5)).catch(() => {}).then(() => { if(wrGoing[my.code] === p) delete wrGoing[my.code]; });
  return wrGoing[my.code] = p;
}
// our rows go up as colours only, so nobody sees the letters
function wrMyRows(){
  const s = wr.local;
  return { rows: s.guesses.map(g => dailyFeedback(g, s.word).join('')), done: !!s.done, won: !!s.won, t: s.done ? s.t || 0 : null, k: wr.k };
}
function wrPushProgress(){
  if(!wr || !wr.local || !wr.room) return;
  const s = wr.local;
  if(s.done && typeof s.t !== 'number') s.t = Math.max(0, srvNow() - (wr.room.startAt || srvNow()));
  LS.set('wrBoard', { c: wr.code, k: wr.k, g: s.guesses, t: typeof s.t === 'number' ? s.t : null });
  if(wr.live && wr.room.phase === 'play' && wr.room.startAt === wr.k) window.FB.set(wrRef('prog/' + wrMe()), wrMyRows()).catch(() => {});
}
// what was guessed during a cut goes up afterwards, and the rows of another word that came late are taken away
function wrCatchUp(){
  const r = wr.room;
  if(!wr.live || r.phase !== 'play' || !wr.local || wr.k !== r.startAt) return;
  const p = r.prog && r.prog[wrMe()], n = wr.local.guesses.length;
  if(n ? !wrProg(r, wrMe()) || ((p.rows || []).length < n) : !!(p && p.k && p.k !== r.startAt)) window.FB.set(wrRef('prog/' + wrMe()), n ? wrMyRows() : null).catch(() => {});
}

// ---- the host looks after the room ----
// Is «r» a step the race can take from «p» without the host? A phone that was cut off sends what it still had when it
// comes back, and that must not be laid over a later word or counted again.
function wrFits(p, r){
  const eq = (x, y) => JSON.stringify(x || null) === JSON.stringify(y || null);
  if(p.phase !== r.phase) return false;      // every step is the host's own
  return p.phase === 'lobby' || (p.r === r.r && p.word === r.word && p.startAt === r.startAt && eq(p.res, r.res) && Object.keys(p.players).every(id => !r.players[id] || (p.players[id].score || 0) === (r.players[id].score || 0)));
}
function wrKeep(my, r){
  if(my.good && !my.mine && r.hostId === wrMe() && my.live && (my.bad || 0) < 4 && !wrFits(my.good, r)){
    const g = my.good, up = { phase: g.phase, r: g.r, word: g.word === undefined ? null : g.word, startAt: g.startAt || null, res: g.res || null, prog: g.prog || null };
    for(const id in g.players) if(r.players[id]) up['players/' + id + '/score'] = g.players[id].score || 0;
    wrWrite(up).catch(() => {});
    return false;
  }
  my.good = r.phase === 'shut' ? null : JSON.parse(JSON.stringify(r));      // a room closed for a moment is opened again by the one who left
  return true;
}
// what this phone writes itself is always taken as it is (the listener hears it before this returns)
function wrWrite(up){
  const my = wr; my.mine = true;
  try{ const p = window.FB.update(wrRefOf(my), up); p.then(() => { my.bad = 0; }, () => { my.bad = (my.bad || 0) + 1; }); return p; } finally { my.mine = false; }
}
// the host is gone: the first of those still here takes over; the next ones only if that one does not (an older version, say)
function wrHostGone(){
  const my = wr, r = my.room, h = r.players[r.hostId], now = srvNow();
  if(h && !h.off){ my.noHost = 0; return; }
  if(!my.noHost) my.noHost = now;
  const i = wrLive().indexOf(wrMe()), from = h ? h.off + WR_HOST_MS : my.noHost;
  if(i < 0 || now < from + i * 2500) return;
  my.noHost = 0; wrWrite({ hostId: wrMe() }).catch(() => {});
}

// ---- the host runs the words ----
// a second tap, or one without a connection, does nothing
function wrCan(phase){
  if(!wr || !wr.room || !wrIsHost()) return false;
  if(!wr.live){ wrSay('اینترنتت قطع شده؛ بعد از وصل شدن دوباره بزن'); return false; }
  return wr.room.phase === phase;
}
function wrNewWord(r, more){
  const pool = dailyPool();
  return wrWrite(Object.assign({ phase: 'play', r, word: Math.floor(Math.random() * pool.length), startAt: srvNow() + 800, prog: null, res: null }, more)).catch(() => {});
}
function wrStart(){
  if(!wrCan('lobby')) return;
  if(wrLive().length < 2){ wrSay('حداقل ۲ نفر لازمه'); return; }
  const up = {};
  wrPlayers().forEach(id => { up['players/' + id + '/score'] = 0; });
  wrNewWord(0, up);
}
// points: a solved word is worth 10 for every try left, the fastest solvers get 20 and 10 more
function wrScore(){
  const r = wr.room, ids = wrPlayers(), prog = {};
  ids.forEach(id => { prog[id] = wrProg(r, id); });
  const solved = ids.filter(id => prog[id] && prog[id].won).sort((a, b) => (prog[a].t || 0) - (prog[b].t || 0));
  const res = {}, up = { phase: 'res' };
  ids.forEach(id => {
    const p = prog[id];
    let pts = 0;
    if(p && p.won){ const i = solved.indexOf(id); pts = 10 * (DAILY_TRIES + 1 - p.rows.length) + (i === 0 ? 20 : i === 1 ? 10 : 0); }
    res[id] = pts;
    up['players/' + id + '/score'] = ((r.players[id] && r.players[id].score) || 0) + pts;
  });
  up.res = res;
  return wrWrite(up);
}
function wrNext(){
  if(!wrCan('res')) return;
  const r = wr.room;
  if(r.r + 1 >= r.rounds) wrWrite({ phase: 'end' }).catch(() => {});
  else wrNewWord(r.r + 1);
}
function wrAgain(){ if(wrCan('end')) wrWrite({ phase: 'lobby', r: 0, prog: null, res: null }).catch(() => {}); }
// those the word still waits for: not done, and not away for long
function wrOpen(){ const r = wr.room, now = srvNow(); return wrPlayers().filter(id => { const p = wrProg(r, id), off = r.players[id].off; return !(p && p.done) && !(off && now - off > WR_BACK_MS); }); }
let wrDutyT = 0;
function wrHostDuties(){
  if(!wr || !wr.room || !wr.live) return;
  wrHostGone();
  const r = wr.room, now = srvNow();
  if(!wrIsHost() || now - wrDutyT < 1500) return;
  const left = Object.keys(wr.left || {}).filter(id => now - wr.left[id] > 8000);
  if(left.length){ wrDutyT = now; wrWrite(Object.fromEntries(left.flatMap(id => [['players/' + id, null], ['prog/' + id, null]]))).catch(() => {}); return; }
  if(r.phase === 'lobby'){
    const gone = Object.keys(r.players).filter(id => r.players[id].off && now - r.players[id].off > WR_LOBBY_MS);
    if(gone.length){ wrDutyT = now; wrWrite(Object.fromEntries(gone.map(id => ['players/' + id, null]))).catch(() => {}); }
    return;
  }
  if(r.phase !== 'play') return;
  if(!wrOpen().length || now > (r.startAt || now) + WR_ROUND_MS){ wrDutyT = now; wrScore().catch(() => {}); }
}
// the coins of a race that has ended, once for this phone however often the page is drawn or whoever leaves afterwards
function wrEnd(){
  const r = wr.room, me = wrMe(), ids = wrPlayers(), score = id => r.players[id].score || 0, top = Math.max(...ids.map(score));
  const mine = score(me), won = mine === top && top > 0, tag = wr.code + ':' + r.createdAt + ':' + (r.startAt || 0);
  if(!wr.pay || wr.pay.tag !== tag) wr.pay = { tag, coins: Math.floor(mine / 20) + (won ? 10 : 0) };
  if(LS.get('wrPaid', '') !== tag){ LS.set('wrPaid', tag); try{ const p = loadProfile(); p.coins += wr.pay.coins; saveProfile(p); }catch(e){} }
  return { ids, top, mine, won, winners: ids.filter(id => score(id) === top), coins: wr.pay.coins };
}
function wrStartTick(){
  clearInterval(wrTick);
  wrTick = setInterval(() => {
    if(!wr || state.screen !== 'daily') return;
    wrHostDuties();
    if(!wr || !wr.room) return;
    wrCatchUp();
    if(dvTick()) return;
    const t = document.querySelector('.wr-time');
    if(t && wr.room) t.textContent = wrLeftText();
  }, 500);
}
function wrLeftText(){
  const left = Math.max(0, Math.ceil(((wr.room.startAt || 0) + WR_ROUND_MS - srvNow()) / 1000));
  return `${faNum(Math.floor(left / 60))}:${faNum(String(left % 60).padStart(2, '0'))}`;
}

// ---- pieces of the screens ----
function wrMini(rows){
  const box = el(`<span class="wr-mini" aria-hidden="true"></span>`);
  for(let i = 0; i < DAILY_TRIES; i++){
    const row = (rows || [])[i];
    const line = el(`<i></i>`);
    if(row) Array.from(row).forEach(c => line.appendChild(el(`<b class="is-${c}"></b>`)));
    box.appendChild(line);
  }
  return box;
}
// the others, above the board: name, their rows as colours, and whether they are done
function wrStrip(){
  const r = wr.room, me = wrMe();
  const box = el(`<div class="wr-strip"><span class="wr-time"></span></div>`);
  box.querySelector('.wr-time').textContent = wrLeftText();
  wrPlayers().filter(id => id !== me).forEach(id => {
    const p = wrProg(r, id) || {};
    const chip = el(`<span class="wr-chip${p.done ? (p.won ? ' is-won' : ' is-lost') : ''}"><span class="wr-chip__n"></span></span>`);
    chip.querySelector('.wr-chip__n').textContent = wrName(id) + (p.done ? (p.won ? ' ✓' : ' ✕') : '');
    chip.appendChild(wrMini(p.rows));
    box.appendChild(chip);
  });
  return box;
}
// in the tray, once our own word is done
function wrWaitPanel(){
  const s = wr.local, left = wrOpen().length;
  const box = el(`<div class="wg-res wr-wait"><div class="wg-res__t"></div><div class="wg-res__sub"></div></div>`);
  box.querySelector('.wg-res__t').textContent = s.won ? `آفرین! با ${faNum(s.guesses.length)} حدس` : 'این بار نشد!';
  box.querySelector('.wg-res__sub').textContent = left ? `منتظر ${faNum(left)} نفر دیگه… (${wrLeftText()})` : 'الان نتیجه میاد…';
  return box;
}
// what leaving the room really does, as on the page of portrait phones
function wrAskLeave(){
  if(!wr.room) return wrLeaveRoom();
  const p = wr.room.phase, t = wrPlayers().length < 2 ? 'کسی جز تو نیست؛ این اتاق بسته می‌شه.' : p === 'lobby' ? 'بقیه توی اتاق می‌مونن' + (wrIsHost() ? ' و میزبانی به یکی از اون‌ها می‌رسه.' : '.') : p === 'end' ? 'مسابقه تموم شده.' : 'وسط مسابقه نمی‌تونی با این کد برگردی.';
  nbUI.leave('از مسابقه بیرون بری؟', t, () => { if(wr) wrLeaveRoom(); }, p === 'play' ? 'ادامهٔ بازی' : 'می‌مونم');
}
function wrHud(title){
  return wgHud(title, wrAskLeave, wgHelp);
}
function wrTable(withRound){
  const r = wr.room, res = r.res || {};
  const ids = wrPlayers().sort((a, b) => ((r.players[b].score || 0) - (r.players[a].score || 0)));
  const box = el(`<div class="wr-table"></div>`);
  ids.forEach((id, i) => {
    const p = r.players[id];
    const row = el(`<div class="wr-row${id === wrMe() ? ' is-me' : ''}"><em></em>${avatarHtmlFor(p.av, p.name)}<span class="wr-row__n"></span><b class="wr-row__s"></b></div>`);
    row.querySelector('em').textContent = faNum(i + 1);
    row.querySelector('.wr-row__n').textContent = p.name + (id === wrMe() ? ' (تو)' : '');
    const sc = row.querySelector('.wr-row__s');
    sc.textContent = faNum(p.score || 0);
    if(withRound){
      const g = wrProg(r, id) || {};
      row.insertBefore(wrMini(g.rows), sc);
      const pts = el(`<small></small>`); pts.textContent = res[id] ? `+${faNum(res[id])}` : (g.won ? '' : '۰');
      row.insertBefore(pts, sc);
    }
    box.appendChild(row);
  });
  return box;
}

function renderWordRace(){
  const r = wr.room;
  const wrap = el(`<div class="wg hm wr"><div class="wg-bg" aria-hidden="true"></div></div>`);
  if(!r){ wrap.appendChild(wrHud('مسابقه')); wrap.appendChild(el(`<div class="nc-wait"><img src="assets/mascot.webp" alt=""><h2>در حال اتصال…</h2></div>`)); return wrap; }
  if(r.phase === 'lobby'){ wrap.appendChild(wrHud('مسابقه با دوستان')); wrap.appendChild(wrLobby()); return wrap; }
  if(r.phase === 'play'){ wrap.appendChild(wrHud('مسابقه')); wrap.appendChild(el(`<div class="nc-wait"><img src="assets/mascot.webp" alt=""><h2>آماده باش…</h2></div>`)); return wrap; }
  if(r.phase === 'res'){
    wrap.appendChild(wrHud(`کلمه‌ی ${faNum(r.r + 1)} از ${faNum(r.rounds)}`));
    const box = el(`<div class="nc-lobby"><div class="nc-code"><small>کلمه این بود</small><b class="wr-word"></b></div></div>`);
    box.querySelector('.wr-word').textContent = dailyPool()[r.word % dailyPool().length];
    box.appendChild(wrTable(true));
    if(wrIsHost()){
      const b = el(`<button type="button" class="wg-btn wg-btn--next nc-go"><b>${r.r + 1 >= r.rounds ? 'نتیجه‌ی مسابقه' : 'کلمه‌ی بعدی'}</b></button>`);
      b.addEventListener('click', wrNext);
      box.appendChild(b);
    } else box.appendChild(el(`<p class="nc-hint nc-hint--big">منتظر میزبان برای کلمه‌ی بعدی…</p>`));
    wrap.appendChild(box);
    return wrap;
  }
  // the end: the table, coins once for this phone
  wrap.appendChild(wrHud('پایان مسابقه'));
  const { top, mine, won, winners, coins } = wrEnd();
  const box = el(`<div class="nc-lobby"><div class="hm-res__card wr-end"><img class="hm-res__nk" src="assets/${won ? 'mascot-laugh' : 'mascot'}.webp" alt=""><div class="wg-res__t"></div><div class="hm-res__best"></div></div></div>`);
  box.querySelector('.wg-res__t').textContent = !top ? 'هیچ‌کس کلمه‌ای پیدا نکرد!' : winners.length > 1 ? 'مساوی شد!' : `${wrName(winners[0])} برد!`;
  box.querySelector('.hm-res__best').textContent = `${faNum(mine)} امتیاز · +${faNum(coins)} سکه`;
  box.appendChild(wrTable(false));
  const btns = el(`<div class="wg-res__btns"></div>`);
  if(wrIsHost()){
    const again = el(`<button type="button" class="wg-btn wg-btn--next"><b>یه مسابقه‌ی دیگه</b></button>`);
    again.addEventListener('click', wrAgain);
    btns.appendChild(again);
  }
  const out = el(`<button type="button" class="wg-btn wg-btn--share" aria-label="خروج">${wgIcon('back')}</button>`);
  out.addEventListener('click', wrLeaveRoom);
  btns.appendChild(out);
  box.appendChild(btns);
  if(won) setTimeout(() => { const w = document.querySelector('.wg'); if(w && !w.dataset.conf){ w.dataset.conf = 1; wgConfetti(w); } }, 60);
  wrap.appendChild(box);
  return wrap;
}
function wrLobby(){
  const r = wr.room, me = wrMe();
  const box = el(`<div class="nc-lobby">
    <div class="nc-code"><small>کد اتاق</small><b></b><div class="nc-code__btns"><button type="button" class="nc-mini">کپی کد</button><button type="button" class="nc-mini nc-mini--share">دعوت دوستان</button></div></div>
    <div class="wr-list"></div>
    <p class="nc-hint">همه یه کلمه رو همزمان حدس می‌زنن. هر حدسِ کمتر امتیاز بیشتری داره و اولین کسی که پیداش کنه ۲۰ امتیاز جایزه می‌گیره. ${faNum(WR_ROUNDS)} کلمه، هر کدوم حداکثر ۳ دقیقه.</p>
  </div>`);
  box.querySelector('.nc-code b').textContent = wr.code;
  const [copy, share] = box.querySelectorAll('.nc-mini');
  copy.addEventListener('click', () => { if(navigator.clipboard) navigator.clipboard.writeText(wr.code).then(() => { copy.textContent = 'کپی شد ✓'; }).catch(() => {}); });
  share.addEventListener('click', () => {
    const link = gameLink() + '?wg=' + wr.code, text = `بیا «حدس کلمه» مسابقه بدیم! کد اتاق: ${wr.code}`;
    if(navigator.share) navigator.share({ title: 'نخ بده', text, url: link }).catch(() => {});
    else if(navigator.clipboard) navigator.clipboard.writeText(text + '\n' + link).then(() => { share.textContent = 'لینک کپی شد ✓'; }).catch(() => {});
  });
  const list = box.querySelector('.wr-list');
  wrPlayers().forEach(id => {
    const p = r.players[id];
    const row = el(`<div class="nc-pl${id === me ? ' is-me' : ''}">${avatarHtmlFor(p.av, p.name)}<span class="nc-pl__n"></span>${id === r.hostId ? '<i>میزبان</i>' : ''}</div>`);
    row.querySelector('.nc-pl__n').textContent = p.name + (id === me ? ' (تو)' : '');
    list.appendChild(row);
  });
  if(wrIsHost()){
    const ok = wrLive().length >= 2;
    const go = el(`<button type="button" class="wg-btn wg-btn--next nc-go"${ok ? '' : ' disabled'}><b>شروع مسابقه</b></button>`);
    go.addEventListener('click', wrStart);
    box.appendChild(go);
    if(!ok) box.appendChild(el(`<p class="nc-hint">منتظر دوستاتیم… حداقل ۲ نفر.</p>`));
  } else box.appendChild(el(`<p class="nc-hint nc-hint--big">منتظر میزبانیم که مسابقه رو شروع کنه…</p>`));
  return box;
}
