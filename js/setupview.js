// LOCAL-SETUP-PACKS-MAP: on a portrait phone, one page after the teams of a local game: the word modes above, the board below.
// Every other view (landscape, large screens, the online lobby) keeps its own pickers in app.js. Loaded before app.js; its helpers are used at call time.
const SU_DIR = 'assets/persian/setup/';
const SU_OBJ = { general:'mode-general', food:'mode-food', proverbs:'mode-proverbs' };      // the three pictures of the approved page; other modes use their own icon
const SU_SHORT = { general:'عمومی', food:'غذای ایرانی' };                                  // the short names on the cards
const SU_LINES = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" aria-hidden="true"><path d="M5 6.5h14M5 12h14M5 17.5h14"/></svg>';
const suImg = (n, c) => `<img class="${c || ''}" src="${SU_DIR}${n}.webp" alt="" draggable="false">`;
const suCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const suMod = (a, n) => ((a % n) + n) % n;
let su = null;            // the parts of the page on the screen
let suAt = '';            // the mode in the middle; never the same thing as a chosen mode
let suHad = null;         // the chosen modes when the page was last seen: a mode bought in the shop comes to the middle

function suOn(){ return state.screen === 'setup' && state.setupStep > 1 && MAP_PHONE.matches; }
// «غذاهای ایرانی» stands before «کلمه‌های عمومی», so the first card shown has a neighbour on both sides
function suPacks(){ const own = WORD_PACKS.filter(p => packOwned(p.id)), f = own.filter(p => p.id === 'food'); return f.concat(own.filter(p => p.id !== 'food')); }
function suBeside(d){ const l = ownedMaps(), i = l.findIndex(m => m.id === selectedMapId()); return l[suMod(i + d, l.length)]; }

// ---- choosing: only the saved choice changes; the board itself is set by startGame, so a paused game keeps its own ----
function suSetPacks(ids){
  if(!ids.length){ suToast('حداقل یک مود باید انتخاب باشد'); return; }
  LS.set('packs', ids); suHad = ids; sfxSelect(); suPaintPacks();
}
function suFlip(id){
  const sel = selectedPacks();
  suSetPacks(sel.includes(id) ? sel.filter(x => x !== id) : sel.concat(id));
}
function suRandomPacks(){
  const sel = selectedPacks(), all = suPacks().map(p => p.id);
  let ids;
  do { ids = shuffled(all, Math.random).slice(0, Math.random() < .5 ? 1 : 2); } while(ids.length === sel.length && ids.every(x => sel.includes(x)));
  suSetPacks(ids); suCentre(all.find(x => ids.includes(x)), true);
}
function suSetMap(id, from){
  if(!mapOwned(id) || id === selectedMapId()) return;
  LS.set('mapId', id); sfxSelect(); suPaintMap(from);
}
function suStep(d, dx = 0){ if(ownedMaps().length > 1) suSetMap(suBeside(d).id, dx - d * su.win.clientWidth); }
function suRandomMap(){ const o = ownedMaps().filter(m => m.id !== selectedMapId()); suSetMap(o[Math.floor(Math.random() * o.length)].id, -su.win.clientWidth); }

// a short notice of this page; it does not rebuild the screen, so a moving row is not cut
function suToast(msg){
  suDropToast();
  const t = el('<div class="home-toast stpb-toast su-toast" role="status" aria-live="polite"></div>');
  t.textContent = msg; su.root.append(t);
  clearTimeout(suToast.t); suToast.t = setTimeout(suDropToast, 1900);
}
function suDropToast(){ if(!suOn() || !su) return false; su.root.querySelectorAll('.su-toast').forEach(t => t.remove()); return true; }

// ---- the page: two equal halves, built once; a choice repaints only its own half ----
function buildSetupSplit(){
  const packs = suPacks(), sel = selectedPacks(), manyMaps = ownedMaps().length > 1;
  const bought = suHad && sel.find(id => !suHad.includes(id));
  if(bought) suAt = bought;
  if(!packs.some(p => p.id === suAt)) suAt = sel.includes('general') ? 'general' : sel[0];
  suHad = sel;
  const root = el('<div class="su stpb"></div>');
  const up = el(`<section class="su-half su-up" aria-label="مود بازی">${suImg('corner-1', 'su-k su-k1')}${suImg('corner-2', 'su-k su-k2')}<h1>مود بازی</h1>
    <button type="button" class="su-sp su-mn" aria-label="گزینه‌های مود" aria-expanded="false">${suImg('btn-menu')}${SU_LINES}</button>
    <button type="button" class="su-sp su-bk" aria-label="برگشت به تیم‌ها"></button>
    <button type="button" class="su-sp su-help" aria-label="روش بازی"></button>
    <div class="su-track"><div class="su-rail"></div></div><div class="su-dots" aria-hidden="true"></div></section>`);
  const lo = el(`<section class="su-half su-lo" aria-label="نقشه بازی">${[3, 4, 5, 6].map(k => suImg('corner-' + k, 'su-k su-k' + k)).join('')}<div class="su-rope">${suImg('star')}</div><h2>نقشه بازی</h2>
    <button type="button" class="su-sp su-mn" aria-label="گزینه‌های نقشه" aria-expanded="false">${suImg('btn-menu')}${SU_LINES}</button>
    <div class="su-mp"><div class="su-win"><div class="su-st"><img alt="" draggable="false"><img alt="" draggable="false"><img alt="" draggable="false"></div></div>${suImg('map-frame', 'su-fr')}<div class="su-nm" aria-live="polite"><h3></h3></div></div>
    <button type="button" class="su-go">${suImg('btn-start')}<span>شروع بازی</span></button></section>`);
  root.append(up, lo);
  const rail = up.querySelector('.su-rail'), dots = up.querySelector('.su-dots');
  const face = (p, k) => `<span class="su-f su-f${k}"><span class="su-ob ${SU_OBJ[p.id] ? '' : 'su-ic'}"><img src="${SU_OBJ[p.id] ? SU_DIR + SU_OBJ[p.id] + '.webp' : MODE_ART[p.id] || ''}" alt="" draggable="false"></span><b><span></span></b>${suImg('tick', 'su-tk')}${packIsFresh(p) ? '<i class="pk-new su-new">تازه</i>' : ''}</span>`;
  const cards = packs.map(p => {
    const n = SU_SHORT[p.id] || p.name, c = el(`<button type="button" class="su-mc su-${n.length > 22 ? 'long' : n.length > 13 ? 'mid' : n.length > 8 ? 'md' : 'sh'}">${face(p, 's')}${face(p, 'c')}</button>`);
    c.querySelectorAll('b span').forEach(b => b.textContent = n);
    // a mode without a picture shows its sign, as in the other pickers
    c.querySelectorAll('.su-ob img').forEach(i => i.addEventListener('error', () => { const s = el('<em></em>'); s.textContent = p.icon; i.replaceWith(s); }, { once: true }));
    c.setAttribute('aria-label', `${p.name}، ${faNum(packWordCount(p))} ${p.id === 'proverbs' ? 'ضرب‌المثل' : 'کلمه'}${packIsFresh(p) ? '، تازه' : ''}`);
    c.dataset.pack = p.id;
    c.addEventListener('click', () => { suFlip(p.id); suCentre(p.id, true); });
    rail.append(c); dots.append(el('<i></i>'));
    return c;
  });
  const N = packs.length, LEN = N > 2 ? N * 2 * Math.ceil(60 / N) : N;
  rail.style.setProperty('--n', LEN);
  if(N > 16) up.querySelector('.su-dots').style.setProperty('--d', (16 / N).toFixed(3));      // with many modes the dots get smaller, so the row stays on the page
  rail.prepend(...Array.from({ length: LEN }, () => document.createElement('s')));
  const track = up.querySelector('.su-track');
  su = { root, up, lo, track, rail, cards, dots: [...dots.children], N, LEN, held: 0, raf: 0, aim: '', win: lo.querySelector('.su-win'), st: lo.querySelector('.su-st'), nm: lo.querySelector('.su-nm') };
  const me = su;
  // `aim`: the card we moved to ourselves; forgotten as soon as a finger moves the row
  for(const e of ['touchmove', 'wheel']) track.addEventListener(e, () => me.aim = '', { passive: true });
  for(const [e, v] of [['touchstart', 1], ['touchend', 0], ['touchcancel', 0]]) track.addEventListener(e, () => { me.held = v; if(!v) suRest(); }, { passive: true });
  track.addEventListener('scroll', () => { if(me !== su) return; if(!me.raf) me.raf = requestAnimationFrame(() => { me.raf = 0; if(me === su) suLean(); }); suRest(); }, { passive: true });
  up.querySelector('.su-bk').addEventListener('click', goBack);
  up.querySelector('.su-help').addEventListener('click', groupHelp);
  if(self.nbUI){ up.querySelector('.su-bk').innerHTML = nbUI.ICON.back; up.querySelector('.su-help').innerHTML = nbUI.ICON.help; }
  up.querySelector('.su-mn').addEventListener('click', () => suMenu(up));
  lo.querySelector('.su-mn').addEventListener('click', () => suMenu(lo));
  me.st.querySelectorAll('img').forEach(i => i.addEventListener('error', () => { const m = MAPS.find(x => x.id === i.dataset.m), h = m && (m.hero || m.preview || m.lite); if(h && !i.src.endsWith(h)) i.src = h; }));
  if(manyMaps){
    const n = el(`<button type="button" class="su-sp su-ar su-n" aria-label="نقشه‌ی بعدی">${suImg('arrow-left')}</button>`), p = el(`<button type="button" class="su-sp su-ar su-p" aria-label="نقشه‌ی قبلی">${suImg('arrow-right')}</button>`);
    n.addEventListener('click', () => suStep(1)); p.addEventListener('click', () => suStep(-1));
    lo.querySelector('.su-mp').append(p, n);
    suDragMap(me);
  }
  // startGame leaves this screen at once, so a second tap finds another screen and does nothing
  lo.querySelector('.su-go').addEventListener('click', () => { if(state.screen === 'setup' && me === su) startGame(); });
  if(state.toast){ const t = el('<div class="home-toast stpb-toast su-toast" role="status" aria-live="polite"></div>'); t.textContent = state.toast; root.append(t); }
  suPaintPacks(); suPaintMap();
  return root;
}
// called right after the page is in the document: only then the row can be measured
function suMount(){ if(suOn() && su) suCentre(suAt); else su = null; }

// a finger on the board's picture: the picture follows, and the next board comes when it went far enough
function suDragMap(me){
  const w = me.win, st = me.st;
  let x = null, dx = 0, id = 0;
  w.addEventListener('pointerdown', e => { if(x !== null) return; x = e.clientX; dx = 0; id = e.pointerId; w.setPointerCapture(id); st.getAnimations().forEach(a => a.cancel()); });
  w.addEventListener('pointermove', e => { if(x !== null && e.pointerId === id){ dx = e.clientX - x; st.style.transform = `translateX(${dx}px)`; } });
  const end = ok => e => {
    if(x === null || e.pointerId !== id) return;
    x = null; st.style.transform = '';
    if(ok && Math.abs(dx) > Math.min(60, w.clientWidth * .2)) suStep(dx > 0 ? 1 : -1, dx); else if(dx) suGlide(dx);
  };
  w.addEventListener('pointerup', end(true)); w.addEventListener('pointercancel', end(false));
}
function suGlide(from){
  if(!from || suCalm()) return;
  su.st.getAnimations().forEach(a => a.cancel());
  su.st.animate([{ transform: `translateX(${from}px)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' });
}
function suPaintMap(from){
  const m = MAPS.find(x => x.id === selectedMapId()), i = su.st.children;
  [suBeside(1), m, suBeside(-1)].forEach((x, k) => { if(i[k].dataset.m !== x.id){ i[k].dataset.m = x.id; i[k].src = `${SU_DIR}maps/${x.id}.webp`; } });
  su.nm.firstChild.textContent = m.name; su.nm.classList.toggle('su-long', m.name.length > 14);
  suGlide(from);
}
function suPaintPacks(){
  const sel = selectedPacks();
  su.cards.forEach((c, k) => { const on = sel.includes(c.dataset.pack); c.classList.toggle('su-on', on); c.setAttribute('aria-pressed', String(on)); su.dots[k].classList.toggle('su-on', on); });
}

// ---- random, more and the numbers live in a menu that folds away ----
function suShut(){
  const m = su && su.root.querySelector('.su-menu'); if(!m) return false;
  const h = m.parentNode; m.remove(); h.classList.remove('su-open'); h.querySelector('.su-mn').setAttribute('aria-expanded', 'false');
  return true;
}
function suMenu(half){
  const was = half.classList.contains('su-open'); suShut(); if(was) return;
  const m = el('<div class="su-menu"><div><strong></strong><p></p><div class="su-rw"></div></div></div>'), r = m.querySelector('.su-rw');
  const put = (a, b) => { m.querySelector('strong').textContent = a; m.querySelector('p').textContent = b; };
  const btn = (art, t, f) => { const b = el(`<button type="button"><img src="${MODE_ART[art]}" alt=""><span></span></button>`); b.lastChild.textContent = t; b.addEventListener('click', () => { suShut(); f(); }); r.append(b); };
  if(half === su.up){
    const sel = selectedPacks(), packs = suPacks(), names = packs.filter(p => sel.includes(p.id)).map(p => p.name);
    put(`${faNum(sel.length)} مود · ${faNum(wordsForPacks(sel).length)} کلمه`, names.length > 12 ? `${names.slice(0, 8).join('، ')} و ${faNum(names.length - 8)} مود دیگر` : names.join('، '));
    if(packs.length > 1) btn('random', 'تصادفی', suRandomPacks);
    if(packs.length < WORD_PACKS.length) btn('more', 'مودهای بیشتر', () => openShopFrom('pack'));
  } else {
    const l = ownedMaps(), c = l.find(x => x.id === selectedMapId());
    put(c.name, `${c.blurb} · نقشه‌ی ${faNum(l.indexOf(c) + 1)} از ${faNum(l.length)}`);
    if(l.length > 1) btn('random', 'تصادفی', suRandomMap);
    if(l.length < MAPS.length) btn('more', 'شهرهای بیشتر', () => openShopFrom('map'));
  }
  if(!r.children.length) r.remove();
  m.addEventListener('click', e => { if(e.target === m) suShut(); });
  half.append(m); half.classList.add('su-open'); half.querySelector('.su-mn').setAttribute('aria-expanded', 'true');
}

// ---- the row of modes. It goes round when there are three or more. Every mode is still ONE card: the rail is a long line of
// empty stops, and each card stands at the stop of its own number that is nearest to the middle. With one or two modes the
// rail is exactly that long and nothing goes round. The middle card takes the big frame, its neighbours the small one.
const suSlot = () => su.rail.getBoundingClientRect().width / su.LEN;
const suPos = () => -su.track.scrollLeft / suSlot();      // right to left: scrollLeft is negative
function suLean(){
  const { N, LEN } = su, x = suPos();
  if(!Number.isFinite(x)) return;
  const b = Math.max(0, Math.min(LEN - 1, Math.round(x)));
  su.cards.forEach((c, i) => {
    const k = N > 2 ? i + N * Math.round((x - i) / N) : i, at = i === suMod(b, N);
    if(c.suK !== k){ c.suK = k; c.style.setProperty('--k', k); }
    // with three or four modes a card changes sides while its edge is still in sight, so it fades out and in there
    const q = N === 3 || N === 4 ? Math.max(0, Math.min(1, (N / 2 - Math.abs(k - x)) / .46)) : 1, o = q * q * (3 - 2 * q);
    if(c.suO !== o){ c.suO = o; c.style.opacity = o === 1 ? '' : o.toFixed(2); }
    if(c.suAt !== at){ c.suAt = at; c.classList.toggle('su-at', at); su.dots[i].classList.toggle('su-at', at); if(at) suAt = c.dataset.pack; }
  });
}
function suJump(left){
  const t = su.track;
  t.style.scrollSnapType = 'none'; t.scrollBy({ left, behavior: 'instant' }); suLean();
  requestAnimationFrame(() => t.style.scrollSnapType = '');
}
// once the row is at rest, go back to the middle of the rail by whole rounds; every card keeps its place on the screen
function suRest(){
  clearTimeout(suRest.t);
  if(!su || su.N < 3) return;
  suRest.t = setTimeout(() => {
    if(!su || su.held || !su.track.isConnected) return;
    const x = suPos(), b = Math.round(x), m = su.LEN / 2 + suMod(b, su.N);
    if(!(Math.abs(x - b) <= .02) || Math.abs(b - m) < su.N * 2) return;
    suJump((b - m) * suSlot());
  }, 180);
}
function suCentre(id, smooth){
  const i = su.cards.findIndex(c => c.dataset.pack === id); if(i < 0) return;
  su.aim = id;
  let x = suPos(); if(!su.on){ su.on = 1; x = su.LEN / 2; }
  const k = su.N > 2 ? i + su.N * Math.round((x - i) / su.N) : i, left = (suPos() - k) * suSlot();
  if(smooth && !suCalm()) su.track.scrollBy({ left, behavior: 'smooth' }); else suJump(left);
}
// the pictures of the page are asked for on the teams step, so it opens complete
let suReady = null;
function suPreload(){
  if(suReady || !MAP_PHONE.matches) return;
  suReady = ['cloth', 'rope', 'star', 'tick', 'btn-menu', 'btn-back', 'btn-start', 'map-frame', 'card-side-cream', 'card-side-teal', 'card-mid-cream', 'card-mid-teal', 'mode-general', 'mode-food', 'mode-proverbs', 'maps/' + selectedMapId(), ...[1, 2, 3, 4, 5, 6].map(k => 'corner-' + k)]
    .map(n => { const i = new Image(); i.src = `${SU_DIR}${n}.webp`; return i; });
}
addEventListener('resize', () => { if(su && suOn() && su.track.isConnected) suCentre(su.aim || suAt); });
addEventListener('keydown', e => { if(e.key === 'Escape') suShut(); });
if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if(su && suOn() && su.track.isConnected) suCentre(su.aim || suAt); });
// turning the phone swaps this page with the two steps of the other views; the choices are saved, so nothing is lost
if(MAP_PHONE.addEventListener) MAP_PHONE.addEventListener('change', () => { if(state.screen === 'setup' && state.setupStep > 1) render(); });
