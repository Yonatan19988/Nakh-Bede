// «کدوم درسته؟» — words that sound the same but are spelt differently (هم‌آواها), like حیاط and حیات.
// A sentence with a gap comes up with the two spellings under it; pick the right one before the time runs out.
// After every answer a note says what both words mean. Ten sentences a round.
// Needs: homodata.js (HOMO_PAIRS, HOMO_TYPOS), app.js (el, LS, faNum, state, render, loadProfile, saveProfile, sfx*, goBack, accountTouch)
// daily.js (wgConfetti) and ui.js (nbUI).

// Every question, built from js/homodata.js. Each is [word 0, its meaning, word 1, its meaning, sentence, sentence]
// (the sentence twice, so item[4 + ans] is it), with .ans the right word and .typo for a misspelling.
const HOMO_ITEMS = [];
HOMO_PAIRS.forEach(([a, ma, b, mb, sa, sb]) => {
  sa.forEach(t => { const it = [a, ma, b, mb, t, t]; it.ans = 0; HOMO_ITEMS.push(it); });
  sb.forEach(t => { const it = [a, ma, b, mb, t, t]; it.ans = 1; HOMO_ITEMS.push(it); });
});
HOMO_TYPOS.forEach(([right, wrong, ss]) => ss.forEach(t => {
  const it = [right, 'املای درست', wrong, 'غلط املایی', t, t]; it.ans = 0; it.typo = true; HOMO_ITEMS.push(it);
}));
// every question: [item, which word is right (0 or 1)]
const HOMO_QS = HOMO_ITEMS.map((it, i) => [i, it.ans]);
const HOMO_ROUND = 10, HOMO_SECS = 12;

// a shuffled order of the questions for this phone, so a sentence does not come back until all were asked
function homoNextQs(n){
  let o = LS.get('homoOrder', null);
  const out = [];
  while(out.length < n){
    if(!o || !Array.isArray(o.ix) || o.len !== HOMO_QS.length || o.at >= o.ix.length){
      const ix = HOMO_QS.map((_, i) => i);
      for(let i = ix.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [ix[i], ix[j]] = [ix[j], ix[i]]; }
      o = { len: HOMO_QS.length, ix, at: 0 };
    }
    out.push(o.ix[o.at++]);
  }
  LS.set('homoOrder', o);
  return out;
}
function homoStats(){ return Object.assign({ best: 0, played: 0, streak: 0 }, LS.get('homoStats', null) || {}); }

let ho = null;     // the round being played
function homoNewRound(){
  ho = { qs: homoNextQs(HOMO_ROUND), i: 0, right: 0, points: 0, run: 0, bestRun: 0, picked: -1, t0: 0, flip: Math.random() < .5, done: false, coins: 0 };
}
function homoQ(){ const [p, ans] = HOMO_QS[ho.qs[ho.i]]; return { p: HOMO_ITEMS[p], ans }; }

// the seconds left come from the clock, so a redraw never gives them back; they stand still (hold) under an open window
let homoTimer = null;
function homoStopTimer(){ clearInterval(homoTimer); homoTimer = null; }
function homoLeft(){ return ho.hold != null ? ho.hold : ho.t0 ? Math.max(0, HOMO_SECS * 1000 - (Date.now() - ho.t0)) : HOMO_SECS * 1000; }
function homoStartTimer(ms = HOMO_SECS * 1000){
  homoStopTimer();
  ho.hold = null;
  ho.t0 = Date.now() - (HOMO_SECS * 1000 - ms);
  homoTimer = setInterval(homoTick, 100);
}
function homoTick(){
  if(state.screen !== 'homo' || !ho || ho.picked !== -1){ homoStopTimer(); return; }
  const left = homoLeft();
  if(!left){ homoPick(-2); return; }
  homoShowTime(document.querySelector('.kd'), left);
}
function homoShowTime(root, left){
  const b = root && root.querySelector('.kd-sec b'), bar = root && root.querySelector('.kd-bar i');
  if(!b) return;
  const t = faNum(Math.ceil(left / 1000));
  if(b.textContent !== t) b.textContent = t;
  bar.style.width = (left / HOMO_SECS / 10) + '%';
}
// what runs (the seconds of a question, the pause of a duel) stops, and goes on from there when the function it gives is called
function homoHold(){
  const g = ho, d = hd;
  if(g && !g.done && g.picked === -1 && homoTimer){ g.hold = homoLeft(); homoStopTimer(); }
  if(d && d.due){ d.wait = Math.max(0, d.due - Date.now()); d.due = 0; clearTimeout(hdT); }
  return () => {
    if(state.screen !== 'homo') return;
    if(g && ho === g && g.hold != null && g.picked === -1) homoStartTimer(g.hold);
    if(d && hd === d && d.wait != null) homoDuelWait(d.wait);
  };
}
// -2: the time ran out
function homoPick(k){
  if(!ho || ho.picked !== -1 || ho.done) return;
  const { ans } = homoQ(), left = homoLeft() / 1000;
  homoStopTimer();
  ho.picked = k; ho.hold = null; ho.leftAt = left * 1000;
  if(k === ans){
    ho.right++; ho.run++; ho.bestRun = Math.max(ho.bestRun, ho.run);
    ho.points += 10 + Math.ceil(left);
    sfxWin();
  } else {
    ho.run = 0;
    sfxWrong();
  }
  render();
}
function homoNext(){
  if(!ho || ho.done || ho.picked === -1) return;      // the prize of a round is given once
  if(ho.i + 1 >= HOMO_ROUND){
    ho.done = true;
    ho.coins = ho.right * 2 + (ho.right === HOMO_ROUND ? 10 : 0);
    try{ const p = loadProfile(); p.coins += ho.coins; saveProfile(p); }catch(e){}
    const st = homoStats();
    st.played++; ho.newBest = ho.points > st.best; st.best = Math.max(st.best, ho.points);
    LS.set('homoStats', st);
    if(typeof accountTouch === 'function') accountTouch();
    ho.celebrate = true;
  } else {
    ho.i++; ho.picked = -1; ho.t0 = 0; ho.hold = null; ho.flip = Math.random() < .5;
  }
  render();
}

// ---- the page (design approved by the owner, GPT-design-167): Nakhi and Mir Emad in the workshop of the calligrapher ----
const KD_ICON = {
  pen: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 26l5-14L24 4l4 4-8 15-15 3Zm0 0 9-10M12 11l9 9"/><circle cx="15" cy="15" r="2"/></svg>',
  two: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="10" cy="10" r="5"/><circle cx="23" cy="10" r="5"/><path d="M2 26q0-9 8-9t8 9M18 18q11-4 12 8"/></svg>',
};
const KD_NAKHI = '<img class="kd-nk" src="assets/persian/characters/nakhi-b-front.webp" width="350" height="412" alt="" aria-hidden="true">';
let kdAt = 0;      // when this page came up: the second tap of a double tap on the last one is not meant for it
const kdTap = (b, f) => { b.addEventListener('click', () => { if(performance.now() - kdAt > 260) f(); }); return b; };
const kdBtn = (words, gold, f) => { const b = el(`<button type="button" class="kd-b${gold ? ' kd-gold' : ''}"></button>`); b.textContent = words; return kdTap(b, f); };
const kdHelp = () => { const b = nbUI.round('help', 'روش بازی', homoHelp); b.innerHTML = '<b aria-hidden="true">؟</b>'; return b; };
// the page, its bar (the logo on the first page, the name on the others) and what follows
function kdPage(kind, back){
  const pg = el(`<div class="kd-pg"><main class="kd kd--${kind}"></main></div>`), m = pg.firstElementChild;
  if(back){
    const bar = el(`<header class="kd-hd">${kind === 'home' ? '<img src="assets/logo.webp" width="640" height="324" alt="نخ بده">' : '<h1>کدوم درسته؟</h1>'}</header>`);
    bar.prepend(nbUI.round('back', 'برگشت', back)); bar.append(kdHelp()); m.append(bar);
  }
  kdAt = performance.now();
  return [pg, m];
}
const kdOrn = t => el(`<div class="kd-orn">${t}</div>`);

const homoRules = () => ['جای خالی جمله رو با املای درست پر کن.',
  `تک‌نفره: ${faNum(HOMO_ROUND)} جمله و برای هر کدوم ${faNum(HOMO_SECS)} ثانیه. هر جواب درست ۱۰ امتیاز داره، به‌اضافهٔ ثانیه‌های مونده.`,
  `دوئل: گوشی رو بین دو نفر بذارید. اولین جواب درست ۱ امتیاز می‌گیره؛ جواب اشتباه ۱ امتیاز کم می‌کنه و نوبتت رو می‌سوزونه. امتیاز از صفر کمتر نمی‌شه. اول به ${faNum(HOMO_DUEL_TO)} برسی، بردی!`];
// the shared window, on the paper of this page and with the whole Nakhi
function kdWindow(d){ d.classList.add('kd-w'); d.querySelector('.nbq__nk img').src = 'assets/persian/characters/nakhi-b-front.webp'; }
function homoHelp(){ const go = homoHold(); kdWindow(nbUI.help('کدوم درسته؟', homoRules(), go)); }
function homoToChoice(){ homoStopTimer(); clearTimeout(hdT); ho = null; hd = null; render(); }
// back, on the page or the phone: a round that is being played asks first
function homoAskLeave(){
  if((ho && ho.done) || (hd && hd.done) || (!ho && !hd)){ homoToChoice(); return; }
  const go = homoHold();
  kdWindow(nbUI.open({ title: hd ? 'از این دوئل بیرون می‌ری؟' : 'از این دور بیرون می‌ری؟', done: go,
    text: hd ? 'با خروج، این دوئل تموم می‌شه و امتیازهاش پاک می‌شن.' : 'با خروج، این دور تموم می‌شه و امتیاز و سکه‌ای ازش ثبت نمی‌شه.',
    list: [['ادامهٔ بازی', 'gold'], ['خروج', 'out', homoToChoice]] }));
}

// the sentence; the gap is filled with the right word once it is known
function kdQuestion(p, ans, show){
  const card = el('<p class="kd-paper kd-q"></p>'), [before, after] = p[4 + ans].split('___');
  const gap = el('<span class="kd-gap"></span>');
  if(show) gap.textContent = p[ans * 2]; else { gap.innerHTML = '&nbsp;'; gap.setAttribute('role', 'img'); gap.setAttribute('aria-label', 'جای خالی'); }
  card.append(before, gap, after || '');
  return card;
}
// one spelling; mark: '' not yet, 'ok' or 'bad'
function kdOption(word, mark, off){
  const b = el(`<button type="button" class="kd-o${word.length > 4 ? ' is-long' : ''}${mark ? ' is-' + mark : ''}"><b></b>${mark ? `<small>${mark === 'ok' ? '✓ درست' : '✕ نادرست'}</small>` : ''}</button>`);
  b.querySelector('b').textContent = word; b.disabled = !!off;
  return b;
}

function renderHomo(){
  if(hd) return renderHomoDuel();
  if(!ho) return renderHomoChoose();
  if(ho.done) return homoResult();
  const [pg, m] = kdPage('solo', homoAskLeave);
  const { p, ans } = homoQ(), answered = ho.picked !== -1;
  const top = el('<div class="kd-line"><span></span><span class="kd-sec"><b></b> ثانیه</span><span></span></div>');
  top.firstChild.textContent = `سؤال ${faNum(ho.i + 1)} از ${faNum(HOMO_ROUND)}`;
  top.lastChild.textContent = `${faNum(ho.points)} امتیاز`;
  m.append(top, el('<div class="kd-bar" aria-hidden="true"><i></i></div>'));

  const body = el('<div class="kd-solo"></div>');
  body.append(kdOrn('جای خالی رو پر کن'), kdQuestion(p, ans, answered));
  if(!answered){
    const say = el(`<div class="kd-say">${KD_NAKHI}<span></span></div>`);
    say.lastChild.textContent = ho.run >= 3 ? `${faNum(ho.run)} تا پشت‌هم! ادامه بده…` : 'کدوم کلمه اینجا می‌شینه؟';
    body.append(say);
  }
  // the two spellings, in a random order
  const opts = el('<div class="kd-opts"></div>');
  (ho.flip ? [1, 0] : [0, 1]).forEach(k => opts.append(kdTap(kdOption(p[k * 2], answered ? (k === ans ? 'ok' : 'bad') : '', answered), () => homoPick(k))));
  body.append(opts);
  if(answered){
    const w = 1 - ans, note = el('<div class="kd-note" role="status"><b></b></div>');
    note.firstChild.textContent = ho.picked === ans ? 'آفرین!' : ho.picked === -2 ? 'وقت تموم شد!' : 'این یکی نشد!';
    (p.typo ? [`«${p[0]}» درسته. «${p[2]}» غلط املاییه.`] : [`${p[ans * 2]} یعنی ${p[ans * 2 + 1]}`, `${p[w * 2]} یعنی ${p[w * 2 + 1]}`]).forEach(t => { const d = el('<div></div>'); d.textContent = t; note.append(d); });
    body.append(note);
  }
  m.append(body);
  if(answered) m.append(kdBtn(ho.i + 1 >= HOMO_ROUND ? 'نتیجه' : 'بعدی', true, homoNext));
  else if(ho.hold == null && !homoTimer) homoStartTimer(homoLeft());
  homoShowTime(m, answered ? (ho.picked === -2 ? 0 : ho.leftAt || 0) : homoLeft());
  return pg;
}

function kdResult(title, big, lines, again){
  const [pg, m] = kdPage('result', homoAskLeave);
  const card = el(`<div class="kd-paper kd-res">${KD_NAKHI}<h2></h2><strong></strong></div>`);
  card.querySelector('h2').textContent = title; card.querySelector('strong').textContent = big;
  lines.forEach(t => { const d = el('<div></div>'); d.textContent = t; card.append(d); });
  m.append(card, kdBtn('یک دور دیگه', true, again), kdBtn('انتخاب بازی', false, homoToChoice));
  return pg;
}
function kdCheer(){ setTimeout(() => { const w = document.querySelector('.kd--result'); if(w) wgConfetti(w); }, 60); }
function homoResult(){
  const st = homoStats();
  const pg = kdResult(ho.right >= 9 ? 'استاد املا!' : 'پایان دور', `${faNum(ho.right)} از ${faNum(HOMO_ROUND)}`, [
    `${faNum(ho.points)} امتیاز · ${faNum(ho.bestRun)} پاسخ درست پیاپی`,
    ho.newBest ? 'رکورد تازه زدی!' : `رکورد: ${faNum(st.best)} امتیاز`,
    `${faNum(ho.coins)} سکه گرفتی · موجودی: ${faNum(loadProfile().coins)}`,
  ], () => { homoNewRound(); render(); });
  if(ho.celebrate){ ho.celebrate = false; if(ho.right >= 7) kdCheer(); }
  return pg;
}

function openHomo(){
  homoStopTimer(); clearTimeout(hdT);
  ho = null; hd = null;
  state.screen = 'homo';
  render();
}

// ---- first: alone, or a duel on one phone ----
function renderHomoChoose(){
  const [pg, m] = kdPage('home', goBack), best = homoStats().best;
  m.append(el(`<div class="kd-hero"><img class="kd-scene" src="assets/persian/homo/cover.webp" width="1320" height="880" alt="نخی و میرعماد در کارگاه خوشنویسی"><div class="kd-rug"></div><div class="kd-cap"><h1>کدوم درسته؟</h1>با نخی و میرعماد، املای درست رو پیدا کن.</div></div>`), kdOrn('شیوهٔ بازی رو انتخاب کن'));
  const pick = (c, icon, name, text, f) => { const b = el(`<button type="button" class="kd-pick kd-pick--${c}">${icon}<span><b></b><small></small></span></button>`); b.querySelector('b').textContent = name; b.querySelector('small').textContent = text; m.append(kdTap(b, f)); };
  pick('solo', KD_ICON.pen, 'تک‌نفره', `${faNum(HOMO_ROUND)} جمله، هر کدوم ${faNum(HOMO_SECS)} ثانیه${best ? ` · رکورد ${faNum(best)}` : ''}`, () => { homoNewRound(); render(); });
  pick('duel', KD_ICON.two, 'دوئل دونفره', `روی همین گوشی، تا ${faNum(HOMO_DUEL_TO)} امتیاز`, () => { homoNewDuel(); render(); });
  return pg;
}

// ---- the duel: the phone lies between two players, the top half turned to face the one across ----
const HOMO_DUEL_TO = 7;
let hd = null, hdT = null;
function homoNewDuel(){
  clearTimeout(hdT);
  hd = { qs: homoNextQs(40), i: 0, sc: [0, 0], lock: [false, false], res: null, done: false, flip: Math.random() < .5 };
}
function hdQ(){ const [p, ans] = HOMO_QS[hd.qs[hd.i % hd.qs.length]]; return { p, ans: ans, pair: HOMO_ITEMS[p] }; }
function homoDuelWait(ms){ clearTimeout(hdT); hd.wait = null; hd.due = Date.now() + ms; hdT = setTimeout(homoDuelNext, ms); }
// player 0 (turquoise) is at the bottom, player 1 (orange) at the top
function homoDuelTap(who, k){
  if(!hd || hd.res || hd.done || hd.lock[who]) return;
  const { ans } = hdQ();
  if(k === ans){
    hd.sc[who]++; hd.res = { who, k };
    sfxWin();
    render();
    homoDuelWait(1500);
  } else {
    hd.sc[who] = Math.max(0, hd.sc[who] - 1); hd.lock[who] = k + 1;
    sfxWrong();
    if(hd.lock[0] && hd.lock[1]){ hd.res = { who: -1 }; render(); homoDuelWait(1900); }
    else render();
  }
}
function homoDuelNext(){
  if(!hd || hd.done || state.screen !== 'homo') return;
  hd.due = 0; hd.wait = null;
  if(hd.sc[0] >= HOMO_DUEL_TO || hd.sc[1] >= HOMO_DUEL_TO){
    hd.done = true; hd.celebrate = true;
  } else {
    hd.i++; hd.lock = [false, false]; hd.res = null; hd.flip = Math.random() < .5;
  }
  render();
}
function homoDuelHalf(who){
  const { ans, pair } = hdQ();
  const half = el(`<section class="kd-half kd-half--${who ? 'top' : 'bot'}"><div class="kd-line kd-sc"><b>${who ? 'نارنجی' : 'فیروزه‌ای'}</b><span role="status"></span></div></section>`);
  half.querySelector('span').textContent = hd.lock[who] && !hd.res ? 'نوبت حریف' : `${faNum(hd.sc[who])} از ${faNum(HOMO_DUEL_TO)}`;
  const opts = el('<div class="kd-opts"></div>');
  (hd.flip ? [1, 0] : [0, 1]).forEach(k => {
    const mark = hd.res ? (k === ans ? 'ok' : 'bad') : hd.lock[who] === k + 1 ? 'bad' : '';
    const b = kdOption(pair[k * 2], mark, hd.res || hd.lock[who]);
    // pointerdown: both players can tap at the same moment; a click without a finger is the keyboard's
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); homoDuelTap(who, k); });
    b.addEventListener('click', (e) => { if(!e.detail) homoDuelTap(who, k); });
    opts.append(b);
  });
  half.append(kdQuestion(pair, ans, !!hd.res), opts);
  return half;
}
function renderHomoDuel(){
  if(hd.done){
    const pg = kdResult(`${hd.sc[0] > hd.sc[1] ? 'فیروزه‌ای' : 'نارنجی'} برنده شد!`, `${faNum(Math.max(...hd.sc))} به ${faNum(Math.min(...hd.sc))}`, [], () => { homoNewDuel(); render(); });
    if(hd.celebrate){ hd.celebrate = false; kdCheer(); }
    return pg;
  }
  const [pg, m] = kdPage('duel');
  const mid = el(`<div class="kd-mid"><span>دوئل</span>${KD_NAKHI}<span>تا ${faNum(HOMO_DUEL_TO)}</span></div>`);
  mid.prepend(nbUI.round('back', 'برگشت', homoAskLeave)); mid.append(kdHelp());
  m.append(homoDuelHalf(1), mid, homoDuelHalf(0));
  return pg;
}
