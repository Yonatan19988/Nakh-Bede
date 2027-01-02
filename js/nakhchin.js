// «نخ‌چین»: one player picks up to ten clues out of fifty words for a hidden word; the clues then turn up one by one
// and the partner picks the word out of four close answers. The sooner the guess, the more points.
// Alone, Nakhi picks the clues and you guess. Needs: nakhchindata.js, daily.js (wg*), app.js.
// The rules and the rooms are here, for every screen; the pages of portrait phones are in js/nakhchinview.js, the others below.
if(!self.nvOn) self.nvOn = self.nvBuild = self.nvSame = self.nvBack = self.nvSay = self.nvTick = self.nvNet = self.nvPaint = self.nvMount = () => false;

const NC_ROUNDS = 5, NC_REVEAL_MS = 3000, NC_MAX = 10;

function ncSplit(s){ return String(s).split(' ').map(x => x.replace(/^‌+|‌+$/g, '')).filter(Boolean); }
// one word ready to play: its answer, clue lists and decoys, with the decoys kept off the board
function ncEntry(i){
  const [a, s, l, d] = NC_WORDS[i];
  const D = ncSplit(d).filter(x => x !== a).slice(0, 4);
  const ok = (x) => x !== a && !D.includes(x);
  const S = [...new Set(ncSplit(s).filter(ok))];
  const L = [...new Set(ncSplit(l).filter(ok))].filter(x => !S.includes(x));
  return { i, answer: a, strong: S, loose: L, decoys: D };
}
function ncShuffle(a){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// the fifty words on the board: every clue, then everyday words that have nothing to do with it
function ncBoard(e){
  const words = [...e.strong, ...e.loose];
  const pool = ncShuffle(NC_POOL.filter(x => x !== e.answer && !e.decoys.includes(x) && !words.includes(x)));
  return ncShuffle(words.concat(pool.slice(0, Math.max(0, 50 - words.length)))).slice(0, 50);
}
// four answers: the right one and three of the near ones
function ncOptions(e){ return ncShuffle([e.answer, ...ncShuffle([...new Set(e.decoys)]).slice(0, 3)]); }
// Nakhi's clues: three loose ones to warm up, then the strong ones from the least to the most telling
function ncNakhiClues(e){
  const loose = ncShuffle(e.loose).slice(0, 3);
  const strong = e.strong.slice(0, NC_MAX - loose.length).reverse();
  return loose.concat(strong).slice(0, NC_MAX);
}
// points for a right guess after n clues were shown; fewer clues picked earn a bonus
function ncPoints(shown, picked){ return Math.max(10, 100 - 10 * (shown - 1)) + 10 * Math.max(0, NC_MAX - picked); }

// a shuffled order of the words for this phone
function ncNextWords(n){
  let o = LS.get('ncOrder', null);
  const out = [];
  while(out.length < n){
    if(!o || !Array.isArray(o.ix) || o.len !== NC_WORDS.length || o.at >= o.ix.length){
      o = { len: NC_WORDS.length, ix: ncShuffle(NC_WORDS.map((_, i) => i)), at: 0 };
    }
    out.push(o.ix[o.at++]);
  }
  LS.set('ncOrder', o);
  return out;
}
function ncStats(){ return Object.assign({ best: 0, played: 0 }, LS.get('ncStats', null) || {}); }

// ---- the solo game ----
let nc = null, ncT = null;
function ncStop(){ clearTimeout(ncT); ncT = null; }
function ncNewGame(){
  ncStop();
  nc = { words: ncNextWords(NC_ROUNDS), r: 0, total: 0, rights: 0, log: [], done: false };
  ncStartRound();
}
function ncStartRound(){
  const e = ncEntry(nc.words[nc.r]);
  nc.e = e; nc.clues = ncNakhiClues(e); nc.opts = ncOptions(e);
  nc.phase = 'pick'; nc.shown = 0; nc.pick = null; nc.pts = 0;
  ncStop();
  ncT = setTimeout(() => { if(nc && nc.phase === 'pick'){ nc.phase = 'reveal'; ncReveal(); } }, 1700);
  if(state.screen === 'nakhchin') render();
}
function ncReveal(){
  if(!nc || nc.phase !== 'reveal') return;
  if(nc.shown < nc.clues.length){ nc.shown++; sfxTap(); }
  if(state.screen === 'nakhchin') ncPaint();
  if(nc.shown < nc.clues.length) ncT = setTimeout(ncReveal, NC_REVEAL_MS);
}
function ncGuess(w){
  if(!nc || nc.phase !== 'reveal') return;
  ncStop();
  nc.pick = w; nc.phase = 'res';
  if(w === nc.e.answer){ nc.pts = ncPoints(Math.max(1, nc.shown), nc.clues.length); nc.total += nc.pts; nc.rights++; sfxWin(); }
  else { nc.pts = 0; sfxWrong(); }
  nc.log.push({ w: nc.e.answer, pts: nc.pts });
  render();
}
function ncNextRound(){
  if(nc.r + 1 >= NC_ROUNDS){
    nc.done = true;
    nc.coins = Math.floor(nc.total / 25);
    try{ const p = loadProfile(); p.coins += nc.coins; saveProfile(p); }catch(e){}
    const st = ncStats(); st.played++; nc.newBest = nc.total > st.best; st.best = Math.max(st.best, nc.total);
    LS.set('ncStats', st);
    if(typeof accountTouch === 'function') accountTouch();
    nc.celebrate = true;
    render();
    return;
  }
  nc.r++;
  ncStartRound();
}
// redraw only the clues and the points line while they turn up
function ncPaint(){
  if(nvPaint()) return;
  const box = document.querySelector('.nc-thr');
  if(!box) return render();
  box.replaceWith(ncThreads());
  const pts = document.querySelector('.nc-pts b');
  if(pts) pts.textContent = `اگه الان حدس بزنی: ${faNum(ncPoints(Math.max(1, nc.shown), nc.clues.length))} امتیاز`;
  const n = document.querySelector('.nc-pts .wg-streak span');
  if(n) n.textContent = `${faNum(nc.shown)} از ${faNum(nc.clues.length)} نخ`;
}
function ncThreads(){
  const box = el(`<div class="nc-thr"></div>`);
  nc.clues.forEach((w, i) => {
    const on = i < nc.shown || nc.phase === 'res';
    const t = el(`<div class="nc-th ${on ? 'is-on' : ''}${nc.phase === 'res' && i >= nc.shown ? ' is-late' : ''}"><em>${faNum(i + 1)}</em><span></span></div>`);
    t.querySelector('span').textContent = on ? w : '…';
    if(i === nc.shown - 1 && nc.phase === 'reveal') t.classList.add('is-new');
    box.appendChild(t);
  });
  return box;
}

// the rules, for the «؟» of every page of this mode
const ncRules = () => [ncOn ? `هر دور یکی از تیم تا یک دقیقه وقت داره از بین ۵۰ کلمه حداکثر ${faNum(NC_MAX)} نخ (سرنخ) بچینه و هم‌تیمی‌هاش کلمهٔ پنهان رو حدس می‌زنن.` : `نخی چند کلمهٔ مربوط به کلمهٔ پنهان می‌چینه و یکی‌یکی رو می‌کنه؛ ${faNum(NC_ROUNDS)} دور، هر دور یک حدس.`,
  'نخ‌ها که رو می‌شن، جواب رو از بین گزینه‌ها انتخاب کن.', `با نخ اول ۱۰۰ امتیاز؛ هر نخ تازه که رو بشه ۱۰ امتیاز کم می‌شه. هر نخ کمتر از ${faNum(NC_MAX)} تا هم ۱۰ امتیاز اضافه داره.`];
// what leaving the room really does
function ncLeaveText(){
  const r = ncOn.room, p = r.phase;
  return Object.keys(r.players || {}).length < 2 ? 'کسی جز تو نیست؛ این اتاق بسته می‌شه.' : p === 'lobby' ? 'بقیه توی اتاق می‌مونن' + (ncIsHost() ? ' و میزبانی به یکی از اون‌ها می‌رسه.' : '.') : p === 'end' ? 'این بازی تموم شده.' : 'بازی برای بقیه ادامه داره و وسط بازی نمی‌تونی با این کد برگردی.';
}
function ncAskLeave(){
  if(!ncOn.room) return ncLeaveRoom();      // still on the way in: it is simply called off
  nbUI.leave('از اتاق بیرون بری؟', ncLeaveText(), () => { if(ncOn) ncLeaveRoom(); }, ['lobby', 'end'].includes(ncOn.room.phase) ? 'می‌مونم' : 'ادامهٔ بازی');
}
// alone: the clues stop while the rules are open; gives back what lets them go on
function ncHold(){
  const g = nc, on = !ncOn && g && !g.done && ncT; if(!on) return null;
  ncStop();
  return () => { if(nc !== g || ncT) return; ncT = setTimeout(() => { if(nc !== g) return; if(g.phase === 'pick') g.phase = 'reveal'; ncReveal(); }, g.phase === 'pick' ? 1700 : NC_REVEAL_MS); };
}
function ncHud(title, back){
  return wgHud(title, back, () => nbUI.help('نخ‌چین', ncRules(), ncHold()));
}
function renderNakhchin(){
  if(nvOn()) return nvBuild();
  if(ncOn) return renderNcOnline();
  if(!nc) return renderNcChoose();
  const wrap = el(`<div class="wg nc"><div class="wg-bg" aria-hidden="true"></div></div>`);
  wrap.appendChild(ncHud(nc.done ? 'نتیجه' : `دور ${faNum(nc.r + 1)} از ${faNum(NC_ROUNDS)}`, () => { ncStop(); nc = null; render(); }));
  if(nc.done){ wrap.appendChild(ncFinal()); return wrap; }
  if(nc.phase === 'pick'){
    wrap.appendChild(el(`<div class="nc-wait"><img src="assets/mascot.webp" alt="" aria-hidden="true"><h2>نخی داره نخ می‌چینه…</h2><p>آماده باش! نخ‌ها یکی‌یکی رو می‌شن.<br>هرچی زودتر حدس بزنی امتیاز بیشتری می‌گیری.</p></div>`));
    return wrap;
  }
  const stage = el(`<div class="nc-stage"></div>`);
  if(nc.phase === 'reveal'){
    const pts = el(`<div class="nc-pts"><b></b><span class="wg-streak"><span></span></span></div>`);
    pts.querySelector('b').textContent = `اگه الان حدس بزنی: ${faNum(ncPoints(Math.max(1, nc.shown), nc.clues.length))} امتیاز`;
    pts.querySelector('.wg-streak span').textContent = `${faNum(nc.shown)} از ${faNum(nc.clues.length)} نخ`;
    stage.appendChild(pts);
  } else {
    const ok = nc.pick === nc.e.answer;
    const res = el(`<div class="nc-res ${ok ? 'is-ok' : 'is-bad'}"><img src="assets/${ok ? 'mascot-laugh' : 'mascot'}.webp" alt="" aria-hidden="true"><div><b></b><small></small></div></div>`);
    res.querySelector('b').textContent = ok ? `آفرین! +${faNum(nc.pts)} امتیاز` : 'اِی… اشتباه بود!';
    res.querySelector('small').textContent = ok ? `با ${faNum(nc.shown)} نخ پیداش کردی.` : `جواب «${nc.e.answer}» بود.`;
    stage.appendChild(res);
  }
  stage.appendChild(ncThreads());
  wrap.appendChild(stage);
  // the answers
  const five = el(`<div class="nc-five"></div>`);
  nc.opts.forEach(w => {
    const b = el(`<button type="button" class="hm-opt nc-opt"><b></b></button>`);
    b.querySelector('b').textContent = w;
    if(nc.phase === 'res'){
      b.disabled = true;
      if(w === nc.e.answer) b.classList.add('is-ok'); else if(w === nc.pick) b.classList.add('is-bad');
    }
    b.addEventListener('click', () => ncGuess(w));
    five.appendChild(b);
  });
  wrap.appendChild(five);
  if(nc.phase === 'res'){
    const foot = el(`<div class="hm-foot"><button type="button" class="wg-btn wg-btn--next"><b>${nc.r + 1 >= NC_ROUNDS ? 'نتیجه‌ی بازی' : 'دور بعد'}</b></button></div>`);
    foot.querySelector('button').addEventListener('click', ncNextRound);
    wrap.appendChild(foot);
  }
  return wrap;
}
function ncFinal(){
  const st = ncStats();
  const box = el(`<div class="hm-res">
    <img class="hm-res__nk" src="assets/${nc.rights >= 3 ? 'mascot-laugh' : 'mascot'}.webp" alt="" aria-hidden="true">
    <div class="hm-res__card"><div class="wg-res__t"></div><div class="hm-res__big"></div>
      <div class="wg-res__sub"><span class="wg-res__coin">${wgIcon('coin')}<b></b></span></div><div class="hm-res__best"></div></div>
    <div class="wg-res__btns"></div></div>`);
  box.querySelector('.wg-res__t').textContent = nc.rights >= 5 ? 'حرف نداری!' : nc.rights >= 3 ? 'آفرین، خوب بود!' : 'دفعه‌ی بعد بهتر می‌شه!';
  box.querySelector('.hm-res__big').textContent = `${faNum(nc.total)} امتیاز`;
  box.querySelector('.wg-res__coin b').textContent = `+${faNum(nc.coins)} سکه · ${faNum(nc.rights)} از ${faNum(NC_ROUNDS)} درست`;
  box.querySelector('.hm-res__best').textContent = nc.newBest ? 'رکورد تازه!' : `رکورد ${faNum(st.best)}`;
  const again = el(`<button type="button" class="wg-btn wg-btn--next"><b>یه بازی دیگه</b></button>`);
  again.addEventListener('click', () => { ncNewGame(); render(); });
  const back = el(`<button type="button" class="wg-btn wg-btn--share" aria-label="برگشت">${wgIcon('back')}</button>`);
  back.addEventListener('click', () => { nc = null; render(); });
  box.querySelector('.wg-res__btns').append(again, back);
  if(nc.celebrate){ nc.celebrate = false; if(nc.rights >= 3) setTimeout(() => { const w = document.querySelector('.wg'); if(w) wgConfetti(w); }, 60); }
  return box;
}

// ---- first: alone or with friends ----
function renderNcChoose(){
  const wrap = el(`<div class="wg hm"><div class="wg-bg" aria-hidden="true"></div></div>`);
  wrap.appendChild(ncHud('نخ‌چین', goBack));
  const st = ncStats();
  const box = el(`<div class="hm-choose">
    <div class="hm-say"><img src="assets/mascot.webp" alt="" aria-hidden="true"><div class="wg-bub">از بین ۵۰ کلمه، بهترین نخ‌ها رو بچین!</div></div>
    <button type="button" class="hm-pick hm-pick--solo"><b>تک‌نفره</b><small></small></button>
    <button type="button" class="hm-pick hm-pick--duel"><b>آنلاین با دوستان</b><small>اتاق بساز، لینکش رو بفرست؛ هر دور یکی نخ می‌چینه و هم‌تیمی‌هاش حدس می‌زنن.</small></button>
    <form class="nc-join"><input class="nc-join__in" maxlength="5" placeholder="کد اتاق دوستت" autocomplete="off" dir="ltr"><button type="submit" class="nc-mini">ورود</button></form>
  </div>`);
  box.querySelector('.hm-pick--solo small').textContent = `نخی نخ‌ها رو می‌چینه، تو حدس بزن. ${faNum(NC_ROUNDS)} دور؛ زودتر حدس بزنی امتیاز بیشتری می‌گیری.${st.best ? ` رکوردت ${faNum(st.best)}ه.` : ''}`;
  box.querySelector('.hm-pick--solo').addEventListener('click', () => { ncNewGame(); render(); });
  box.querySelector('.hm-pick--duel').addEventListener('click', ncCreateRoom);
  const inp = box.querySelector('.nc-join__in');
  if(state.ncPending){ inp.value = state.ncPending; state.ncPending = null; }
  box.querySelector('.nc-join').addEventListener('submit', (e) => { e.preventDefault(); ncJoinRoom(inp.value); });
  wrap.appendChild(box);
  return wrap;
}

function openNakhchin(){
  ncStop(); nc = null;
  if(ncOn && !ncOn.room) ncCancel();
  state.screen = 'nakhchin';
  render();
}

// ======================= online with friends =======================
// A room lives at ncrooms/CODE (apart from the board game's rooms):
//   hostId, createdAt, phase: lobby | pick | guess | res | end, r (round), rounds, score {a, b},
//   players {uid: {name, team: 'a' | 'b', av, off (when the connection dropped; gone once the player is back)}},
//   turn {team, picker, w (word), board [50], opts [4], pickEnd, clues [..], revealAt, guess {by, w, shown}, pts}
// Every turn one player of a team picks the clues; the other players of that team guess. Teams take turns.
const NC_TEAMS = { a: { name: 'تیم آبی', cls: 'a' }, b: { name: 'تیم نارنجی', cls: 'b' } };
const NC_PICK_MS = 60000, NC_TURNS_EACH = 3;
// A player whose connection drops keeps the seat, the team, the turn and the score, and is only marked «off»: the rules let
// nobody back into a game that has started, so the record must not go. The host passes on after NC_HOST_MS.
const NC_HOST_MS = 5000, NC_BACK_MS = 20000, NC_LOBBY_MS = 15000;
let ncOn = null;      // { code, room, unsub, key, sel: [], linked, undo }; each try at a room is a new object, so a late answer finds itself outdated
let ncTick = null;

function ncRefOf(my, path){ return window.FB.ref(window.FB.db, 'ncrooms/' + my.code + (path ? '/' + path : '')); }
function ncRef(path){ return ncRefOf(ncOn, path); }
function ncMyName(){ try{ return (loadProfile().name || LS.get('name', '') || 'بازیکن').slice(0, 20); }catch(e){ return 'بازیکن'; } }
function ncMe(){ return window.FB && window.FB.uid; }
function ncIsHost(){ return !!(ncOn && ncOn.room && ncOn.room.hostId === ncMe()); }
function ncPlayers(team){
  const pl = (ncOn.room && ncOn.room.players) || {};
  return Object.keys(pl).filter(id => pl[id] && (!team || pl[id].team === team)).sort();
}
// those who are connected now
function ncLive(team){ return ncPlayers(team).filter(id => !ncOn.room.players[id].off); }
function ncActiveTeams(){ return ['a', 'b'].filter(t => ncPlayers(t).length); }

const ncSay = t => { if(!nvSay(t)) toastHome(t); };
function ncFail(err){
  const denied = /permission/i.test(String((err && (err.code || err.message)) || ''));
  if(!nvSay(denied ? 'ساخت یا ورود به اتاق ممکن نشد: دسترسی سرور به این بخش هنوز فعال نشده.' : fbErrorText(err))) wrFail(err);
}
function ncReady(){
  if(!fbReadyOrWarn(nvOn() ? nvSay : undefined)) return false;
  if(navigator.onLine !== false) return true;
  ncFail(new Error('offline')); return false;
}
// a try at a room that is given up: nothing may open afterwards, and only what this try itself wrote is taken back
// (writes reach the database in order, so this also undoes one still on its way)
function ncCancel(){
  const my = ncOn; ncOn = null; if(!my) return;
  ncDrop(my);
  if(my.undo) my.undo().catch(() => {});
}
function ncDrop(my){ for(const k of ['unsub', 'unlink']){ const f = my[k]; my[k] = null; try{ if(typeof f === 'function') f(); }catch(e){} } }
function ncTry(code){ const my = ncOn = { code, room: null, sel: [], linked: true }; if(nvOn()) render(); return my; }

function ncCreateRoom(){
  if(!ncReady()) return;
  const me = ncMe(), my = ncTry(genRoomCode());
  const data = { hostId: me, createdAt: srvNow(), phase: 'lobby', r: 0, rounds: 0, score: { a: 0, b: 0 },
    players: { [me]: { name: ncMyName(), team: 'a', av: myAvatarPayload() } } };
  my.undo = () => window.FB.remove(ncRefOf(my));      // the room is this try's own, and its code has not been shown to anyone
  window.FB.set(ncRefOf(my), data).then(() => ncSubscribe(my)).catch(err => { if(ncOn !== my) return; ncOn = null; if(nvOn()) render(); ncFail(err); });
}
function ncJoinRoom(code){
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  if(code.length < 5){ ncSay('کد اتاق ۵ حرفیه'); return; }
  if(!ncReady()) return;
  const me = ncMe(), my = ncTry(code);
  const no = t => { if(ncOn !== my) return; ncOn = null; if(nvOn()) render(); ncSay(t); };
  const NONE = 'اتاقی با این کد پیدا نشد', LATE = 'این بازی شروع شده؛ صبر کن تموم بشه';
  window.FB.get(ncRefOf(my)).then(snap => {
    if(ncOn !== my) return;
    const r = snap.exists() ? snap.val() : null;
    if(!r || !r.hostId || !r.players || r.phase === 'shut') return no(NONE);
    if(r.players[me]) return ncSubscribe(my);
    if(r.phase !== 'lobby') return no(LATE);
    const cnt = { a: 0, b: 0 };
    Object.values(r.players).forEach(p => { if(p && cnt[p.team] !== undefined) cnt[p.team]++; });
    const team = cnt.b < cnt.a ? 'b' : 'a';
    my.undo = () => window.FB.remove(ncRefOf(my, 'players/' + me));      // never more than this player's own seat
    return window.FB.set(ncRefOf(my, 'players/' + me), { name: ncMyName(), team, av: myAvatarPayload() }).then(() => ncSubscribe(my), err => {
      if(ncOn !== my) return;
      if(!/permission/i.test(String((err && (err.code || err.message)) || ''))) throw err;
      return window.FB.get(ncRefOf(my)).then(s => no(s.exists() && s.val().phase && s.val().phase !== 'shut' ? LATE : NONE));      // it started or closed a moment ago
    });
  }).catch(err => { if(ncOn !== my) return; ncOn = null; if(nvOn()) render(); ncFail(err); });
}
function ncSubscribe(my){
  if(ncOn !== my) return;
  const F = window.FB, me = ncMe(), seat = ncRefOf(my, 'players/' + me);
  const back = () => { if(my.room && my.room.players[me] && my.room.players[me].off && my.linked) F.update(seat, { off: null }).catch(() => {}); };
  my.unlink = F.onValue(F.ref(F.db, '.info/connected'), s => {
    if(ncOn !== my) return;
    my.linked = s.val() === true;
    if(my.linked){
      try{ my.bye = F.onDisconnect(seat); my.bye.update({ off: { '.sv': 'timestamp' } }).catch(() => {}); }catch(e){}
      if(my.was){ my.was = false; if(my.room) F.update(seat, { off: null }).catch(() => {}); }      // the mark may reach this phone only after this
    } else { my.was = !!my.room; my.good = null; my.noHost = 0; }
    nvNet();
  });
  const un = F.onValue(ncRefOf(my), snap => {
    if(ncOn !== my) return;
    const r = snap.exists() ? snap.val() : null, prev = my.room;
    if(!r || !r.players || !r.players[me]){
      // taken out of the waiting room while the connection was down: the same seat again, once for each time
      if(r && r.phase === 'lobby' && r.players && prev && prev.players[me] && my.linked && !my.again){
        const p = prev.players[me]; my.again = true;
        F.set(seat, Object.assign({ name: p.name, team: p.team }, p.av ? { av: p.av } : {})).catch(() => { if(ncOn === my) ncOut(); });
        return;
      }
      return ncOut();
    }
    my.again = false; my.undo = null;      // in: from here on, going away is leaving
    if(!ncKeep(my, r)) return;
    my.room = r;
    back();
    if(!prev || !prev.turn || !r.turn || prev.turn.w !== r.turn.w || prev.r !== r.r) my.sel = [];
    ncHostDuties();
    if(ncOn !== my || my.room !== r) return;
    const t = r.turn || {}, pl = {};
    for(const id in r.players){ const p = r.players[id]; pl[id] = [p.name, p.team, p.av, r.phase === 'lobby' && !!p.off]; }
    const key = JSON.stringify([r.phase, r.r, r.hostId, r.score, pl, t.w, t.opts, t.clues, t.guess, t.pts]);
    if(key !== my.key){ my.key = key; if(state.screen === 'nakhchin') render(); }
  });
  if(ncOn !== my){ un(); return; }
  my.unsub = un;
  state.screen = 'nakhchin';
  ncStartTick();
  render();
}
function ncOut(){ const on = state.screen === 'nakhchin'; ncLeaveLocal(); if(on) ncSay('از اتاق بیرون اومدی'); }
function ncLeaveLocal(){
  if(!ncOn) return;
  const my = ncOn; ncOn = null;
  ncDrop(my); ncStopTick();
  if(state.screen === 'nakhchin') render();
}
function ncLeaveRoom(){
  if(!ncOn) return;
  if(!ncOn.room){ ncCancel(); ncStopTick(); if(state.screen === 'nakhchin') render(); return; }
  const F = window.FB, my = ncOn, r = my.room, me = ncMe(), others = Object.keys(r.players).filter(id => id !== me).sort(), seat = 'players/' + me;
  const heir = ids => ids.find(id => !r.players[id] || !r.players[id].off) || ids[0], lost = () => {};
  ncLeaveLocal();
  try{ if(my.bye) my.bye.cancel().catch(lost); }catch(e){}
  if(others.length){ F.update(ncRefOf(my), Object.assign({ [seat]: null }, r.hostId === me ? { hostId: heir(others) } : {})).catch(lost); return; }
  // the last one takes the room away. In the waiting room somebody may be coming in at this very moment: it is closed first, then looked at again
  if(r.phase !== 'lobby'){ F.remove(ncRefOf(my)).catch(lost); return; }
  F.update(ncRefOf(my), { phase: 'shut' }).then(() => F.get(ncRefOf(my))).then(s => {
    const in_ = Object.keys((s.val() || {}).players || {}).filter(id => id !== me).sort();
    return in_.length ? F.update(ncRefOf(my), { phase: 'lobby', [seat]: null, hostId: heir(in_) }) : F.remove(ncRefOf(my));
  }).catch(lost);
}

// ---- the host looks after the room ----
// Is «r» a step the game can take from «p»? A phone that was cut off sends what it still had when it comes back, and that
// must not be laid over a later turn or counted again.
function ncFits(p, r){
  const a = p.turn || {}, b = r.turn || {}, same = p.r === r.r && a.w === b.w && a.picker === b.picker, eq = (x, y) => JSON.stringify(x || null) === JSON.stringify(y || null);
  if(p.phase === r.phase) return p.phase === 'lobby' || (same && eq(a.clues, b.clues) && eq(a.guess, b.guess) && eq(a.pts, b.pts) && eq(p.score, r.score));
  if(p.phase === 'pick' && r.phase === 'guess') return same && (b.clues || []).length > 0 && b.clues.every(w => (b.board || []).includes(w));
  if(p.phase === 'pick' && r.phase === 'res') return same && !b.guess && !b.clues && srvNow() >= b.pickEnd - 1500;
  if(p.phase === 'guess' && r.phase === 'res') return same && eq(a.clues, b.clues) && !!b.guess && (b.opts || []).includes(b.guess.w);
  return false;      // every other step is the host's own
}
function ncKeep(my, r){
  if(my.good && !my.mine && r.hostId === ncMe() && my.linked && !ncFits(my.good, r)){
    const g = my.good;
    ncWrite({ phase: g.phase, r: g.r, turn: g.turn || null, score: g.score || { a: 0, b: 0 } }).catch(() => {});
    return false;
  }
  my.good = JSON.parse(JSON.stringify(r));
  return true;
}
// what this phone writes itself is always taken as it is (the listener hears it before this returns)
function ncWrite(up){ const my = ncOn; my.mine = true; try{ return window.FB.update(ncRefOf(my), up); } finally { my.mine = false; } }
// the host is gone: the first of those still here takes over; the next ones only if that one does not (an older version, say)
function ncHostGone(){
  const my = ncOn, r = my.room, me = ncMe(), h = r.players[r.hostId], now = srvNow();
  if(!my.linked || (h && !h.off)){ my.noHost = 0; return; }
  if(!my.noHost) my.noHost = now;
  const i = ncLive().indexOf(me), from = h ? Math.max(h.off + NC_HOST_MS, 0) : my.noHost;
  if(i < 0 || now < from + i * 2500) return;
  my.noHost = 0; ncWrite({ hostId: me }).catch(() => {});
}

// ---- the host runs the turns ----
function ncBeginTurn(r, more){
  const now = srvNow(), all = ncActiveTeams(), here = all.filter(t => ncPlayers(t).some(id => { const o = ncOn.room.players[id].off; return !o || now - o < NC_BACK_MS; }));
  const teams = here.length ? here : all, team = teams[r % teams.length], mem = ncPlayers(team), live = ncLive(team);
  // the usual turn; whoever is cut off just now is passed over
  let k = Math.floor(r / teams.length) % mem.length;
  for(let i = 0; live.length && i < mem.length && !live.includes(mem[k]); i++) k = (k + 1) % mem.length;
  const picker = mem[k], w = ncNextWords(1)[0], e = ncEntry(w);
  return ncWrite(Object.assign({
    phase: 'pick', r,
    turn: { team, picker, w, board: ncBoard(e), opts: ncOptions(e), pickEnd: now + NC_PICK_MS, clues: null, revealAt: null, guess: null, pts: null }
  }, more));
}
const ncCan = phase => !!(ncOn && ncOn.room && ncOn.linked && ncOn.room.phase === phase);      // a second tap, or one without a connection, does nothing
function ncTeamsReady(){ const teams = ncActiveTeams(); return teams.length > 0 && teams.every(t => ncLive(t).length >= 2); }
function ncStartGame(){
  if(!ncCan('lobby')) return;
  if(!ncTeamsReady()){ ncSay('هر تیم حداقل ۲ نفر لازم داره'); return; }
  ncBeginTurn(0, { rounds: ncActiveTeams().length * NC_TURNS_EACH, score: { a: 0, b: 0 }, paid: null });
}
function ncNextTurn(){
  if(!ncCan('res')) return;
  const r = ncOn.room;
  if(r.r + 1 >= r.rounds) ncWrite({ phase: 'end' });
  else ncBeginTurn(r.r + 1);
}
function ncAgain(){ if(ncCan('end')) ncWrite({ phase: 'lobby', r: 0, turn: null, score: { a: 0, b: 0 } }); }
// clues are sent by the picker; if the picker is gone the host closes the turn with none
function ncSendClues(clues){
  const t = ncOn.room.turn;
  if(!t || !ncCan('pick') || t.clues) return;
  const list = (clues || []).slice(0, NC_MAX);
  if(!list.length) return ncFinish(null, 0);
  ncWrite({ 'turn/clues': list, 'turn/revealAt': srvNow() + 600, phase: 'guess' });
}
function ncShown(t){
  if(!t || !t.clues || !t.revealAt) return 0;
  return Math.max(0, Math.min(t.clues.length, Math.floor((srvNow() - t.revealAt) / NC_REVEAL_MS) + 1));
}
function ncFinish(guess, pts){
  const r = ncOn.room, t = r.turn;
  const up = { phase: 'res', 'turn/guess': guess, 'turn/pts': pts };
  if(pts) up['score/' + t.team] = ((r.score && r.score[t.team]) || 0) + pts;
  return ncWrite(up);
}
function ncGuessOnline(w){
  const r = ncOn.room, t = r && r.turn;
  if(!t || !ncCan('guess') || t.guess) return;
  const shown = Math.max(1, ncShown(t));
  const ok = w === NC_WORDS[t.w][0];
  ok ? sfxWin() : sfxWrong();
  ncFinish({ by: ncMe(), w, shown }, ok ? ncPoints(shown, t.clues.length) : 0);
}
let ncDutyT = 0;
function ncHostDuties(){
  if(!ncOn || !ncOn.room || !ncOn.linked) return;
  const r = ncOn.room, t = r.turn, now = srvNow(), away = id => { const p = r.players[id]; return !p ? Infinity : p.off ? now - p.off : 0; };
  ncHostGone();
  // the picker's own phone sends what was picked when the minute is up
  if(r.phase === 'pick' && t && t.picker === ncMe() && now >= t.pickEnd && !t.clues) ncSendClues(ncOn.sel);
  if(!ncIsHost() || now - ncDutyT < 1500) return;
  if(r.phase === 'lobby'){
    const gone = Object.keys(r.players).filter(id => away(id) > NC_LOBBY_MS);
    if(gone.length){ ncDutyT = now; ncWrite(Object.fromEntries(gone.map(id => ['players/' + id, null]))).catch(() => {}); return; }
  }
  if(r.phase === 'pick' && t && !t.clues && (now > t.pickEnd + 4000 || away(t.picker) > NC_BACK_MS)){ ncDutyT = now; ncFinish(null, 0); }
  if(r.phase === 'guess' && t && !t.guess && t.clues && now > t.revealAt + t.clues.length * NC_REVEAL_MS + 12000){ ncDutyT = now; ncFinish(null, 0); }
}
function ncStartTick(){
  ncStopTick();
  ncTick = setInterval(() => {
    if(!ncOn || state.screen !== 'nakhchin') return;
    ncHostDuties();
    const r = ncOn && ncOn.room; if(!r) return;
    if(nvTick()) return;
    const t = r.turn || {};
    const left = Math.max(0, Math.ceil(((t.pickEnd || 0) - srvNow()) / 1000));
    document.querySelectorAll('.nc-ring').forEach(el => {
      el.style.setProperty('--p', Math.max(0, Math.min(1, left / 60)));
      const s = el.querySelector('span'); if(s) s.textContent = faNum(left);
    });
    if(r.phase === 'guess'){
      const n = ncShown(t);
      if(n !== ncOn.shown){ ncOn.shown = n; const box = document.querySelector('.nc-thr'); if(box) box.replaceWith(ncThreadsOnline()); ncPaintPts(); if(n) sfxTap(); }
    }
  }, 250);
}
function ncStopTick(){ clearInterval(ncTick); ncTick = null; }

// ---- screens ----
function ncName(id){ const p = ncOn.room.players[id]; return p ? p.name : 'بازیکن'; }
function ncRing(){ return el(`<span class="nc-ring" style="--p:1"><span>۶۰</span></span>`); }
function ncThreadsOnline(){
  const t = ncOn.room.turn, res = ncOn.room.phase === 'res' || ncOn.room.phase === 'end';
  const shown = res ? (t.guess ? t.guess.shown : (t.clues || []).length) : ncShown(t);
  const box = el(`<div class="nc-thr"></div>`);
  (t.clues || []).forEach((w, i) => {
    const on = i < shown || res;
    const th = el(`<div class="nc-th ${on ? 'is-on' : ''}${res && i >= shown ? ' is-late' : ''}"><em>${faNum(i + 1)}</em><span></span></div>`);
    th.querySelector('span').textContent = on ? w : '…';
    if(!res && i === shown - 1) th.classList.add('is-new');
    box.appendChild(th);
  });
  return box;
}
function ncPaintPts(){
  const t = ncOn.room.turn, b = document.querySelector('.nc-pts b'), s = document.querySelector('.nc-pts .wg-streak span');
  const n = Math.max(1, ncShown(t));
  if(b) b.textContent = `اگه الان حدس بزنی: ${faNum(ncPoints(n, (t.clues || []).length))} امتیاز`;
  if(s) s.textContent = `${faNum(ncShown(t))} از ${faNum((t.clues || []).length)} نخ`;
}
function ncScores(){
  const r = ncOn.room, box = el(`<div class="nc-teams"></div>`);
  ncActiveTeams().forEach(k => {
    const tm = el(`<div class="nc-team nc-team--${k}"><span></span><b></b></div>`);
    tm.querySelector('span').textContent = NC_TEAMS[k].name;
    tm.querySelector('b').textContent = faNum((r.score && r.score[k]) || 0);
    box.appendChild(tm);
  });
  return box;
}

function renderNcOnline(){
  const r = ncOn.room;
  const wrap = el(`<div class="wg nc nc-on"><div class="wg-bg" aria-hidden="true"></div></div>`);
  const titles = { lobby: 'اتاق نخ‌چین', pick: r && r.turn && r.turn.picker === ncMe() ? 'نوبت تو' : 'نخ‌چین', guess: 'حدس بزن!', res: 'نتیجه‌ی دور', end: 'پایان بازی' };
  wrap.appendChild(ncHud(r ? (titles[r.phase] || 'نخ‌چین') : 'نخ‌چین', ncAskLeave));
  if(!r){ wrap.appendChild(el(`<div class="nc-wait"><img src="assets/mascot.webp" alt=""><h2>در حال اتصال…</h2></div>`)); return wrap; }
  const t = r.turn || {};
  if(r.phase === 'lobby') wrap.appendChild(ncLobby());
  else if(r.phase === 'pick') wrap.appendChild(t.picker === ncMe() ? ncPickScreen() : ncWaitScreen());
  else if(r.phase === 'guess' || r.phase === 'res') ncGuessScreen(wrap);
  else if(r.phase === 'end') wrap.appendChild(ncEndScreen());
  return wrap;
}

function ncLobby(){
  const r = ncOn.room, me = ncMe();
  const box = el(`<div class="nc-lobby">
    <div class="nc-code"><small>کد اتاق</small><b></b><div class="nc-code__btns"><button type="button" class="nc-mini">کپی کد</button><button type="button" class="nc-mini nc-mini--share">دعوت دوستان</button></div></div>
    <div class="nc-cols"></div>
    <p class="nc-hint">روی تیم دیگه بزن تا عوض بشی. هر تیم حداقل ۲ نفر لازم داره؛ با ۲ نفر هم می‌تونید با هم یه تیم باشید.</p>
  </div>`);
  box.querySelector('.nc-code b').textContent = ncOn.code;
  const [copy, share] = box.querySelectorAll('.nc-mini');
  copy.addEventListener('click', () => { if(navigator.clipboard) navigator.clipboard.writeText(ncOn.code).then(() => { copy.textContent = 'کپی شد ✓'; }).catch(() => {}); });
  share.addEventListener('click', () => {
    const link = gameLink() + '?nc=' + ncOn.code, text = `بیا «نخ‌چین» بازی کنیم! کد اتاق: ${ncOn.code}`;
    if(navigator.share) navigator.share({ title: 'نخ بده', text, url: link }).catch(() => {});
    else if(navigator.clipboard) navigator.clipboard.writeText(text + '\n' + link).then(() => { share.textContent = 'لینک کپی شد ✓'; }).catch(() => {});
  });
  const cols = box.querySelector('.nc-cols');
  ['a', 'b'].forEach(k => {
    const col = el(`<button type="button" class="nc-col nc-col--${k}"><b></b><div class="nc-col__list"></div></button>`);
    col.querySelector('b').textContent = NC_TEAMS[k].name;
    ncPlayers(k).forEach(id => {
      const p = r.players[id];
      const row = el(`<div class="nc-pl${id === me ? ' is-me' : ''}">${avatarHtmlFor(p.av, p.name)}<span class="nc-pl__n"></span>${id === r.hostId ? '<i>میزبان</i>' : ''}</div>`);
      row.querySelector('.nc-pl__n').textContent = p.name + (id === me ? ' (تو)' : '');
      col.querySelector('.nc-col__list').appendChild(row);
    });
    if(!ncPlayers(k).length) col.querySelector('.nc-col__list').appendChild(el(`<div class="nc-empty">هنوز کسی نیست</div>`));
    col.addEventListener('click', () => { if(r.players[me].team !== k) window.FB.update(ncRef('players/' + me), { team: k }); });
    cols.appendChild(col);
  });
  if(ncIsHost()){
    const ok = ncTeamsReady();
    const go = el(`<button type="button" class="wg-btn wg-btn--next nc-go"${ok ? '' : ' disabled'}><b>شروع بازی</b></button>`);
    go.addEventListener('click', ncStartGame);
    box.appendChild(go);
    if(!ok) box.appendChild(el(`<p class="nc-hint">منتظر بقیه‌ایم… هر تیم حداقل ۲ نفر.</p>`));
  } else box.appendChild(el(`<p class="nc-hint nc-hint--big">منتظر میزبانیم که بازی رو شروع کنه…</p>`));
  return box;
}

// the picker: the word, the minute, fifty words to pick from
function ncPickScreen(){
  const r = ncOn.room, t = r.turn;
  const box = el(`<div class="nc-pick">
    <div class="nc-target"><div><small>کلمه‌ی تو (فقط تو می‌بینی)</small><b></b></div></div>
    <div class="nc-grid"></div>
    <div class="nc-tray"><div class="nc-tray__row"><span class="nc-cnt"></span><span class="nc-bonus"></span></div><button type="button" class="wg-btn wg-btn--next"><b>بفرست برای یارم</b></button></div>
  </div>`);
  box.querySelector('.nc-target b').textContent = NC_WORDS[t.w][0];
  box.querySelector('.nc-target').appendChild(ncRing());
  const grid = box.querySelector('.nc-grid');
  const paint = () => {
    grid.querySelectorAll('.nc-ch').forEach(c => {
      const i = ncOn.sel.indexOf(c.dataset.w);
      c.classList.toggle('is-on', i >= 0);
      const n = c.querySelector('i'); n.textContent = i >= 0 ? faNum(i + 1) : '';
    });
    box.querySelector('.nc-cnt').textContent = `${faNum(ncOn.sel.length)} از ${faNum(NC_MAX)} نخ چیدی`;
    box.querySelector('.nc-bonus').textContent = ncOn.sel.length && ncOn.sel.length < NC_MAX ? `+${faNum(10 * (NC_MAX - ncOn.sel.length))} امتیاز اضافه` : '';
    box.querySelector('.nc-tray button').disabled = !ncOn.sel.length;
  };
  (t.board || []).forEach(w => {
    const c = el(`<button type="button" class="nc-ch"><i></i><span></span></button>`);
    c.dataset.w = w; c.querySelector('span').textContent = w;
    c.addEventListener('click', () => {
      const i = ncOn.sel.indexOf(w);
      if(i >= 0) ncOn.sel.splice(i, 1);
      else if(ncOn.sel.length < NC_MAX) ncOn.sel.push(w);
      paint();
    });
    grid.appendChild(c);
  });
  box.querySelector('.nc-tray button').addEventListener('click', () => ncSendClues(ncOn.sel));
  paint();
  return box;
}
function ncWaitScreen(){
  const t = ncOn.room.turn, mine = ncOn.room.players[ncMe()].team === t.team;
  const box = el(`<div class="nc-wait"><img src="assets/mascot.webp" alt="" aria-hidden="true"><h2></h2><p></p></div>`);
  box.querySelector('h2').textContent = `${ncName(t.picker)} داره نخ می‌چینه…`;
  box.querySelector('p').textContent = mine ? 'آماده باش! نخ‌ها یکی‌یکی رو می‌شن؛ هرچی زودتر حدس بزنی امتیاز بیشتری می‌گیری.' : `نوبت ${NC_TEAMS[t.team].name}ه. تو فقط تماشا می‌کنی.`;
  box.insertBefore(ncRing(), box.querySelector('p'));
  box.appendChild(ncScores());
  return box;
}
function ncGuessScreen(wrap){
  const r = ncOn.room, t = r.turn, me = ncMe();
  const canGuess = r.phase === 'guess' && t.picker !== me && r.players[me] && r.players[me].team === t.team;
  const answer = NC_WORDS[t.w][0];
  const stage = el(`<div class="nc-stage"></div>`);
  if(r.phase === 'guess'){
    const pts = el(`<div class="nc-pts"><b></b><span class="wg-streak"><span></span></span></div>`);
    stage.appendChild(pts);
    const who = el(`<div class="nc-who"></div>`);
    who.textContent = canGuess ? `نخ‌های ${ncName(t.picker)} — حدس بزن!` : (t.picker === me ? 'یارت داره حدس می‌زنه…' : `${NC_TEAMS[t.team].name} داره حدس می‌زنه…`);
    stage.appendChild(who);
  } else {
    const ok = t.guess && t.guess.w === answer;
    const res = el(`<div class="nc-res ${ok ? 'is-ok' : 'is-bad'}"><img src="assets/${ok ? 'mascot-laugh' : 'mascot'}.webp" alt="" aria-hidden="true"><div><b></b><small></small></div></div>`);
    res.querySelector('b').textContent = ok ? `${NC_TEAMS[t.team].name}: +${faNum(t.pts)} امتیاز` : (t.guess ? 'اِی… اشتباه بود!' : (t.clues ? 'وقت تموم شد!' : 'نخی نرسید!'));
    res.querySelector('small').textContent = `کلمه «${answer}» بود${t.guess ? ` · ${ncName(t.guess.by)} زد «${t.guess.w}»` : ''}.`;
    stage.appendChild(res);
  }
  stage.appendChild(ncThreadsOnline());
  stage.appendChild(ncScores());
  wrap.appendChild(stage);
  const five = el(`<div class="nc-five"></div>`);
  (t.opts || []).forEach(w => {
    const b = el(`<button type="button" class="hm-opt nc-opt"><b></b></button>`);
    b.querySelector('b').textContent = w;
    if(r.phase === 'res'){ if(w === answer) b.classList.add('is-ok'); else if(t.guess && w === t.guess.w) b.classList.add('is-bad'); }
    if(!canGuess) b.disabled = true;
    b.addEventListener('click', () => ncGuessOnline(w));
    five.appendChild(b);
  });
  wrap.appendChild(five);
  if(r.phase === 'res'){
    const foot = el(`<div class="hm-foot"></div>`);
    if(ncIsHost()){
      const b = el(`<button type="button" class="wg-btn wg-btn--next"><b>${r.r + 1 >= r.rounds ? 'نتیجه‌ی بازی' : 'دور بعد'}</b></button>`);
      b.addEventListener('click', ncNextTurn);
      foot.appendChild(b);
    } else foot.appendChild(el(`<p class="nc-hint nc-hint--big">منتظر میزبان برای دور بعد…</p>`));
    wrap.appendChild(foot);
  }
  if(r.phase === 'guess') setTimeout(() => { ncOn && (ncOn.shown = -1); }, 0);
  setTimeout(ncPaintPts, 0);
}
// how the game ended; its coins are paid once per game on this phone
function ncResult(){
  const r = ncOn.room, sc = r.score || {}, teams = ncActiveTeams(), myTeam = r.players[ncMe()].team;
  const best = Math.max(...teams.map(k => sc[k] || 0)), winners = teams.filter(k => (sc[k] || 0) === best), won = winners.includes(myTeam);
  const tag = ncOn.code + ':' + r.createdAt + ':' + (r.rounds || 0) + ':' + JSON.stringify(sc);
  const coins = Math.floor((sc[myTeam] || 0) / 25) + (won && teams.length > 1 ? 10 : 0);
  if(LS.get('ncPaid', '') !== tag){ LS.set('ncPaid', tag); try{ const p = loadProfile(); p.coins += coins; saveProfile(p); }catch(e){} }
  return { sc, teams, myTeam, winners, won, coins };
}
function ncEndScreen(){
  const { sc, teams, myTeam, winners, won, coins } = ncResult();
  const box = el(`<div class="hm-res"><img class="hm-res__nk" src="assets/${won ? 'mascot-laugh' : 'mascot'}.webp" alt="" aria-hidden="true">
    <div class="hm-res__card"><div class="wg-res__t"></div><div class="hm-res__big"></div><div class="nc-end-teams"></div><div class="hm-res__best"></div></div><div class="wg-res__btns"></div></div>`);
  box.querySelector('.wg-res__t').textContent = teams.length < 2 ? 'آفرین به تیمتون!' : winners.length > 1 ? 'مساوی شد!' : `${NC_TEAMS[winners[0]].name} برد!`;
  box.querySelector('.hm-res__big').textContent = `${faNum(sc[myTeam] || 0)} امتیاز`;
  box.querySelector('.nc-end-teams').appendChild(ncScores());
  box.querySelector('.hm-res__best').textContent = `+${faNum(coins)} سکه`;
  const btns = box.querySelector('.wg-res__btns');
  if(ncIsHost()){
    const again = el(`<button type="button" class="wg-btn wg-btn--next"><b>یه بازی دیگه</b></button>`);
    again.addEventListener('click', ncAgain);
    btns.appendChild(again);
  }
  const out = el(`<button type="button" class="wg-btn wg-btn--share" aria-label="خروج">${wgIcon('back')}</button>`);
  out.addEventListener('click', ncLeaveRoom);
  btns.appendChild(out);
  if(won) setTimeout(() => { const w = document.querySelector('.wg'); if(w && !w.dataset.conf){ w.dataset.conf = 1; wgConfetti(w); } }, 60);
  return box;
}
