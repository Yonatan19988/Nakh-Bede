// «حدس کلمه» — a race with friends. A room lives at wgrooms/CODE:
//   hostId, createdAt, phase: lobby | play | res | end, r, rounds, word (index in dailyPool()), startAt,
//   players {uid: {name, av, score}}, prog {uid: {rows: ['gyx..'], done, won, t}}, res {uid: points}
// Everyone guesses the same word on their own board; the others' rows show only as colours.
// Needs: daily.js (the board, dl, dailyPool…), nakhchin.js (the join form styles), app.js.
const WR_ROUNDS = 5, WR_ROUND_MS = 180000;
let wr = null;        // { code, room, unsub, local, key, r }
let wrTick = null;

function wrRef(path){ return window.FB.ref(window.FB.db, 'wgrooms/' + wr.code + (path ? '/' + path : '')); }
function wrMe(){ return window.FB && window.FB.uid; }
function wrIsHost(){ return !!(wr && wr.room && wr.room.hostId === wrMe()); }
function wrPlayers(){ const pl = (wr.room && wr.room.players) || {}; return Object.keys(pl).filter(id => pl[id]).sort(); }
function wrName(id){ const p = wr.room.players[id]; return p ? p.name : 'بازیکن'; }
function wrMyName(){ try{ return (loadProfile().name || LS.get('name', '') || 'بازیکن').slice(0, 20); }catch(e){ return 'بازیکن'; } }
// a clear word when the database refuses: usually its rules for these rooms are not published yet
function wrFail(err){
  const code = String((err && (err.code || err.message)) || '').toLowerCase();
  alert(code.includes('permission') ? 'ساخت یا ورود به اتاق ممکن نشد: دسترسی سرور به این بخش هنوز فعال نشده.' : fbErrorText(err));
}

function wrCreateRoom(){
  if(!fbReadyOrWarn()) return;
  wr = { code: genRoomCode(), room: null, local: null };
  const me = wrMe();
  window.FB.set(wrRef(), { hostId: me, createdAt: srvNow(), phase: 'lobby', r: 0, rounds: WR_ROUNDS,
    players: { [me]: { name: wrMyName(), av: myAvatarPayload(), score: 0 } } })
    .then(wrSubscribe).catch(err => { wr = null; wrFail(err); });
}
function wrJoinRoom(code){
  if(!fbReadyOrWarn()) return;
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  if(code.length < 5){ toastHome('کد اتاق ۵ حرفیه'); return; }
  wr = { code, room: null, local: null };
  window.FB.get(wrRef()).then(snap => {
    const r = snap.exists() ? snap.val() : null;
    if(!r || !r.hostId){ wr = null; toastHome('اتاقی با این کد پیدا نشد'); return; }
    if(r.players && r.players[wrMe()]) return wrSubscribe();
    if(r.phase !== 'lobby'){ wr = null; toastHome('این مسابقه شروع شده؛ صبر کن تموم بشه'); return; }
    return window.FB.set(wrRef('players/' + wrMe()), { name: wrMyName(), av: myAvatarPayload(), score: 0 }).then(wrSubscribe);
  }).catch(err => { wr = null; wrFail(err); });
}
function wrSubscribe(){
  try{ window.FB.onDisconnect(wrRef('players/' + wrMe())).remove(); }catch(e){}
  wr.unsub = window.FB.onValue(wrRef(), snap => {
    if(!wr) return;
    const r = snap.exists() ? snap.val() : null;
    if(!r || !r.players || !r.players[wrMe()]){ wrLeaveLocal(); return; }
    wr.room = r;
    // a new word: a fresh board of our own
    if(r.phase === 'play' && (wr.r !== r.r || !wr.local) && typeof r.word === 'number'){
      const w = dailyPool()[r.word % dailyPool().length];
      wr.r = r.r; wr.local = { word: w, guesses: [], done: false, won: false };
      wgResetRow(); dl.say = ''; dl.revealing = false;
    }
    if(r.phase !== 'play') wr.local = r.phase === 'res' && wr.local ? wr.local : null;
    wrHostDuties();
    const key = JSON.stringify([r.phase, r.r, r.hostId, r.players, r.prog, r.res]);
    if(key !== wr.key){
      const onlyProg = wr.key && r.phase === 'play' && wr.lastPhase === 'play' && wr.lastR === r.r;
      wr.key = key; wr.lastPhase = r.phase; wr.lastR = r.r;
      if(state.screen === 'daily'){
        // during play, the others' progress only redraws the strip, not the board under the player's thumbs
        if(onlyProg && document.querySelector('.wr-strip')){
          document.querySelector('.wr-strip').replaceWith(wrStrip());
          const wp = document.querySelector('.wr-wait'); if(wp) wp.replaceWith(wrWaitPanel());
        } else if(!dl.revealing) render();
      }
    }
  });
  dl.choose = false;
  state.screen = 'daily';
  wrStartTick();
  render();
}
function wrLeaveLocal(){
  if(!wr) return;
  try{ if(typeof wr.unsub === 'function') wr.unsub(); }catch(e){}
  wr = null;
  clearInterval(wrTick); wrTick = null;
  dl.choose = true;
  if(state.screen === 'daily') render();
}
function wrLeaveRoom(){
  if(!wr) return;
  const r = wr.room || {}, me = wrMe(), others = Object.keys(r.players || {}).filter(id => id !== me);
  const done = () => wrLeaveLocal();
  if(!others.length){ window.FB.remove(wrRef()).then(done, done); return; }
  const up = { ['players/' + me]: null, ['prog/' + me]: null };
  if(r.hostId === me) up.hostId = others.sort()[0];
  window.FB.update(wrRef(), up).then(done, done);
}
// our rows go up as colours only, so nobody sees the letters
function wrPushProgress(){
  if(!wr || !wr.local || !wr.room) return;
  const s = wr.local;
  window.FB.set(wrRef('prog/' + wrMe()), {
    rows: s.guesses.map(g => dailyFeedback(g, s.word).join('')),
    done: !!s.done, won: !!s.won, t: s.done ? Math.max(0, srvNow() - (wr.room.startAt || srvNow())) : null
  });
}

// ---- the host runs the words ----
function wrNewWord(r){
  const pool = dailyPool();
  return window.FB.update(wrRef(), { phase: 'play', r, word: Math.floor(Math.random() * pool.length), startAt: srvNow() + 800, prog: null, res: null });
}
function wrStart(){
  if(wrPlayers().length < 2){ toastHome('حداقل ۲ نفر لازمه'); return; }
  const up = {};
  wrPlayers().forEach(id => { up['players/' + id + '/score'] = 0; });
  window.FB.update(wrRef(), up).then(() => wrNewWord(0));
}
// points: a solved word is worth 10 for every try left, the fastest solvers get 20 and 10 more
function wrScore(){
  const r = wr.room, prog = r.prog || {}, ids = wrPlayers();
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
  return window.FB.update(wrRef(), up);
}
function wrNext(){
  const r = wr.room;
  if(r.r + 1 >= r.rounds) window.FB.update(wrRef(), { phase: 'end' });
  else wrNewWord(r.r + 1);
}
let wrDutyT = 0;
function wrHostDuties(){
  if(!wr || !wr.room || !wrIsHost()) return;
  const r = wr.room, now = srvNow();
  if(r.phase !== 'play' || now - wrDutyT < 1500) return;
  const prog = r.prog || {}, ids = wrPlayers();
  if(ids.every(id => prog[id] && prog[id].done) || now > (r.startAt || now) + WR_ROUND_MS){ wrDutyT = now; wrScore(); }
}
function wrStartTick(){
  clearInterval(wrTick);
  wrTick = setInterval(() => {
    if(!wr || state.screen !== 'daily') return;
    wrHostDuties();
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
  const r = wr.room, prog = r.prog || {}, me = wrMe();
  const box = el(`<div class="wr-strip"><span class="wr-time"></span></div>`);
  box.querySelector('.wr-time').textContent = wrLeftText();
  wrPlayers().filter(id => id !== me).forEach(id => {
    const p = prog[id] || {};
    const chip = el(`<span class="wr-chip${p.done ? (p.won ? ' is-won' : ' is-lost') : ''}"><span class="wr-chip__n"></span></span>`);
    chip.querySelector('.wr-chip__n').textContent = wrName(id) + (p.done ? (p.won ? ' ✓' : ' ✕') : '');
    chip.appendChild(wrMini(p.rows));
    box.appendChild(chip);
  });
  return box;
}
// in the tray, once our own word is done
function wrWaitPanel(){
  const s = wr.local, prog = (wr.room && wr.room.prog) || {};
  const left = wrPlayers().filter(id => !(prog[id] && prog[id].done)).length;
  const box = el(`<div class="wg-res wr-wait"><div class="wg-res__t"></div><div class="wg-res__sub"></div></div>`);
  box.querySelector('.wg-res__t').textContent = s.won ? `آفرین! با ${faNum(s.guesses.length)} حدس` : 'این بار نشد!';
  box.querySelector('.wg-res__sub').textContent = left ? `منتظر ${faNum(left)} نفر دیگه… (${wrLeftText()})` : 'الان نتیجه میاد…';
  return box;
}
function wrHud(title){
  const hud = el(`<div class="wg-hud"><span class="wg-coin">${wgIcon('coin')}<b></b></span>${wgRibbonText(title)}<button type="button" class="wg-back" aria-label="بازگشت">${wgIcon('back')}</button></div>`);
  hud.querySelector('.wg-coin b').textContent = faNum(loadProfile().coins);
  hud.querySelector('.wg-back').addEventListener('click', () => { if(confirm('از مسابقه بیرون بری؟')) wrLeaveRoom(); });
  return hud;
}
function wrTable(withRound){
  const r = wr.room, res = r.res || {}, prog = r.prog || {};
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
      const g = prog[id] || {};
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
  const ids = wrPlayers(), top = Math.max(...ids.map(id => r.players[id].score || 0));
  const won = (r.players[wrMe()].score || 0) === top && top > 0;
  const box = el(`<div class="nc-lobby"><div class="hm-res__card wr-end"><img class="hm-res__nk" src="assets/${won ? 'mascot-laugh' : 'mascot'}.webp" alt=""><div class="wg-res__t"></div><div class="hm-res__best"></div></div></div>`);
  const winners = ids.filter(id => (r.players[id].score || 0) === top);
  box.querySelector('.wg-res__t').textContent = !top ? 'هیچ‌کس کلمه‌ای پیدا نکرد!' : winners.length > 1 ? 'مساوی شد!' : `${wrName(winners[0])} برد!`;
  const mine = r.players[wrMe()].score || 0, coins = Math.floor(mine / 20) + (won ? 10 : 0);
  const tag = wr.code + ':' + r.createdAt + ':' + JSON.stringify(ids.map(id => r.players[id].score || 0));
  if(LS.get('wrPaid', '') !== tag){ LS.set('wrPaid', tag); try{ const p = loadProfile(); p.coins += coins; saveProfile(p); }catch(e){} }
  box.querySelector('.hm-res__best').textContent = `${faNum(mine)} امتیاز · +${faNum(coins)} سکه`;
  box.appendChild(wrTable(false));
  const btns = el(`<div class="wg-res__btns"></div>`);
  if(wrIsHost()){
    const again = el(`<button type="button" class="wg-btn wg-btn--next"><b>یه مسابقه‌ی دیگه</b></button>`);
    again.addEventListener('click', () => window.FB.update(wrRef(), { phase: 'lobby', r: 0, prog: null, res: null }));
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
    const ok = wrPlayers().length >= 2;
    const go = el(`<button type="button" class="wg-btn wg-btn--next nc-go"${ok ? '' : ' disabled'}><b>شروع مسابقه</b></button>`);
    go.addEventListener('click', wrStart);
    box.appendChild(go);
    if(!ok) box.appendChild(el(`<p class="nc-hint">منتظر دوستاتیم… حداقل ۲ نفر.</p>`));
  } else box.appendChild(el(`<p class="nc-hint nc-hint--big">منتظر میزبانیم که مسابقه رو شروع کنه…</p>`));
  return box;
}
