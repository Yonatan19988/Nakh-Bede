// SHOP-168: the shop on a portrait phone (approved sample CL-0225): seven groups, Persian search, «تازه‌ها», previews.
// Every other view keeps renderShop in app.js. Coins, purchases and choices are those of the game: shopBuy and shopUse in app.js. Loaded before app.js; its helpers are used at call time.
(function(){
const UI = 'assets/persian/shop/ui/', NS = c => c.split(' ').filter(Boolean).map(x => 'sv-' + x).join(' ');
let root = null, p = null, tab = 'pack', find = '', onlyNew = false, veil = null, onShut = null, tick = 0, back = null;
const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
// words always go in as text; html is only for the marks written in this file and the game's own drawings
const E = (t, c, o = {}, ...k) => {
  const e = document.createElement(t); if(c) e.className = NS(c);
  for(const i in o){ if(i === 'on') e.addEventListener('click', o.on); else if(i === 'text') e.textContent = o.text; else if(i === 'html') e.innerHTML = o.html; else if(i === 'css') e.style.cssText = o.css; else e.setAttribute(i, o[i]); }
  e.append(...k); return e;
};
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="#2a1206" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19"/></svg>';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = (text, c, on) => E('button', 'g press ' + c, { type:'button', text, on }), row = (...k) => E('div', 'row', {}, ...k);
const coins = n => `${faNum(n)} سکه`;

// ---- the things: the new ones first, then the 64 of before; the views only to look at stand after the real maps ----
const ORDER = { pack:0, map:1, avatar:2, frame:3, confetti:4, scene:5, wheel:6 };
let ALL = null;
const all = () => ALL || (ALL = [...SHOP_ITEMS.filter(i => i.fresh), ...SHOP_ITEMS.filter(i => !i.fresh), ...(self.NB_SHOP ? NB_SHOP.views : [])]);
const kindOf = i => i.look ? 'map' : i.kind, packOf = i => WORD_PACKS.find(x => x.id === i.value), mapOf = i => MAPS.find(x => x.id === i.value);
const label = k => (SHOP_TABS.find(t => t[0] === k) || ['', ''])[1];
const has = i => !i.look && (i.free || p.owned.includes(i.id)), gone = i => i.kind === 'pack' || (i.kind === 'map' && !i.look);      // a bought mode or map leaves the shop, as before
const shown = k => all().filter(i => kindOf(i) === k && (!i.free || ['scene', 'pack', 'wheel', 'map'].includes(i.kind)) && !(gone(i) && has(i)));
const using = i => !i.look && shopUsing(i, p) && !(i.kind === 'avatar' && p.photo);      // a photo hides the avatar
const isNew = i => !!i.fresh;
const subOf = i => i.look ? 'فقط تصویر' : i.kind === 'pack' ? `${faNum(packWordCount(packOf(i)))} ${i.value === 'proverbs' ? 'ضرب‌المثل' : 'کلمه'}` : i.kind === 'map' ? mapOf(i).blurb : '';

// ---- search: Arabic letters, marks, half spaces and digits are brought to one form; every word must be found ----
const norm = s => String(s).normalize('NFKC').replace(/[ًٌٍَُِّْٰٕٔـ]/g, '').replace(/[يىئ]/g, 'ی').replace(/ك/g, 'ک').replace(/[ةۀ]/g, 'ه').replace(/[أإآٱ]/g, 'ا').replace(/ؤ/g, 'و')
  .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\u200c\s\-،.]+/g, ' ').trim().toLowerCase();
const hays = new Map();
function hay(i){
  if(!hays.has(i.id)){ const k = i.kind === 'pack' ? packOf(i) : null, h = norm([i.name, label(kindOf(i)), i.tags || '', subOf(i), k ? k.desc + ' ' + (k.words || WORD_LIST).join(' ') : ''].join(' ')); hays.set(i.id, [h, h.replace(/ /g, '')]); }
  return hays.get(i.id);
}
const hit = i => { const [h, j] = hay(i); return (!onlyNew || isNew(i)) && norm(find).split(' ').every(w => !w || h.includes(w) || j.includes(w)); };
// a search looks in all the groups; without one the open group is shown
const listed = () => norm(find) ? SHOP_TABS.flatMap(([k]) => shown(k).filter(hit)) : shown(tab).filter(hit);

// ---- pictures ----
const OLD_AV = { av_crown:['crown', 198], av_falcon:['peacock', 226], av_sun:['sun', 208], av_cat:['cat', 200] };      // drawn pictures of four of the former emoji, only for the cards
const face = () => E('span', 'fc', { html:avatarFace(p) });
const img = (c, src) => { const m = E('img', c, { src, alt:'', decoding:'async', loading:'lazy', draggable:'false' }); m.addEventListener('error', () => m.classList.add('sv-off')); return m; };      // offline and never seen: an empty place, no broken sign
const ring = c => `<svg viewBox="0 0 200 200"><circle cx="100" cy="104" r="78" fill="none" stroke="#3a1d0a" stroke-opacity=".35" stroke-width="25"/><circle cx="100" cy="100" r="78" fill="none" stroke="#5a3210" stroke-width="25"/><circle cx="100" cy="100" r="78" fill="none" stroke="${c}" stroke-width="20"/><circle cx="100" cy="100" r="78" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="16" stroke-dasharray="5 8.6"/><circle cx="100" cy="100" r="78" fill="none" stroke="#2a1206" stroke-opacity=".2" stroke-width="20" stroke-dasharray="2 11.6" stroke-dashoffset="4"/><circle cx="100" cy="100" r="64" fill="#0b4f57"/></svg>`;
const paper = c => { let o = '', n = 7; const r = () => { n = (n * 137 + 53) % 997; return n / 997; }; for(let i = 0; i < 22; i++){ const x = 16 + r() * 168, y = 14 + r() * 172, a = r() * 180, w = 13 + r() * 9; o += `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="${-w / 2 + 1.5}" y="-7" width="${w}" height="19" rx="2.5" fill="#3a1d0a" opacity=".28"/><rect x="${-w / 2}" y="-9" width="${w}" height="19" rx="2.5" fill="${c[i % c.length]}" stroke="#4a2a10" stroke-opacity=".45"/><path d="M${-w / 2 + 3} -6v13" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="3 2.4"/></g>`; } return `<svg viewBox="0 0 200 200">${o}</svg>`; };
function picNew(i){
  const d = E('div', `pic t-${kindOf(i)}${i.kind === 'avatar' ? ' av' : ''}`, { 'aria-hidden':'true' }), im = img('', i.art);
  if(i.kind === 'avatar'){ im.className = NS('art'); d.append(im); }
  else if(i.kind === 'frame') d.append(E('div', 'fr', {}, E('i'), face(), im));
  else if(i.kind === 'scene') d.append(E('div', 'ns' + (i.light ? ' lt' : ''), {}, im, E('span', '', { text:'نخ بده' })));
  else { im.className = NS(i.look ? 'mp' : 'ti'); d.append(im); }
  return d;
}
function pic(i){
  if(i.fresh) return picNew(i);
  const d = E('div', 'pic' + (i.kind === 'avatar' ? ' av' : ''), { 'aria-hidden':'true' }), v = i.value;
  if(i.kind === 'avatar'){ const a = OLD_AV[i.id]; if(a){ const m = img('art', `${UI}${a[0]}.webp`); m.style.setProperty('--iw', a[1]); d.append(m); } else d.append(E('span', 'em', { text:v })); }
  else if(i.kind === 'frame') d.append(E('div', 'fr old', { html:ring(v) }, face()));
  else if(i.kind === 'confetti') d.innerHTML = paper(v);
  else if(i.kind === 'pack'){ d.append(img('ic', MODE_ART[v])); if(packIsFresh(packOf(i))) d.append(E('i', 'new', { text:'تازه' })); }
  else if(i.kind === 'map'){ const m = img('mp', `assets/persian/setup/maps/${v}.webp`), q = mapOf(i); m.addEventListener('error', () => { m.src = q.preview || q.lite; }, { once:true }); d.append(m); }
  else if(i.kind === 'scene') d.append(E('div', 'sc', { 'data-sc':v }, E('span', '', { text:'نخ بده' })));
  else if(v === 'wh_slot') d.append(E('div', 'slot', {}, E('i', '', { text:'⭐' }), E('span', '', { text:'وقت اضافه' })));
  else if(v === 'wh_classic') d.append(E('div', 'whc')); else d.innerHTML = NBWheel.svg(v, true);
  return d;
}
// the cards keep their pictures, so a purchase does not make them blink; frames show the face in use
const pics = new Map(); let faceKey = '';
function cardPic(i){
  const f = avatarFace(p); if(f !== faceKey){ faceKey = f; for(const k of pics.keys()) if(k.startsWith('F')) pics.delete(k); }
  const k = (i.kind === 'frame' ? 'F' : '') + i.id; if(!pics.has(k)) pics.set(k, pic(i)); return pics.get(k);
}

// ---- notices and sheets ----
function toast(m){ const o = $('.sv-toast'); if(o) o.remove(); const t = E('div', 'toast', { role:'status', text:m }); root.append(t); clearTimeout(tick); tick = setTimeout(() => t.remove(), 2400); }
function shut(){
  if(!veil) return false;
  const v = veil, f = back; veil = null; if(onShut) onShut(); onShut = null; v.remove(); $$('.sv-page').forEach(x => x.inert = false);
  const g = E('div', 'guard'); root.append(g); setTimeout(() => g.remove(), 320);      // a fast second tap must not reach the card behind
  if(f && f.isConnected) f.focus({ preventScroll:true });
  return true;
}
function sheet(title, ...k){
  const from = veil ? back : document.activeElement; shut(); $$('.sv-guard').forEach(g => g.remove()); const o = $('.sv-toast'); if(o) o.remove();
  const s = E('div', 'sheet', { role:'dialog', 'aria-modal':'true', 'aria-label':title, tabindex:'-1' }, E('button', 'x', { type:'button', 'aria-label':'بستن', html:X, on:shut }), E('h2', '', { text:title }), ...k);
  const v = E('div', 'veil', { on:e => { if(e.target === v) shut(); } }, s);
  veil = v; back = from; root.append(v); $$('.sv-page').forEach(x => x.inert = true); s.focus({ preventScroll:true });
  return s;
}

// ---- buying and using: the rules are in app.js ----
const refresh = () => { p = loadProfile(); };
function buy(i){
  refresh();
  if(i.look || has(i)) return;
  if(p.coins < i.price) return toast(`برای «${i.name}» ${coins(i.price - p.coins)}‌ی دیگر لازم داری`);
  sheet('خرید', E('p', '', { text:`«${i.name}» را با ${coins(i.price)} می‌خری؟ بعد از خرید ${coins(p.coins - i.price)} می‌ماند.` }), row(G('بله، بخر', '', () => {
    shut(); const r = shopBuy(i); refresh(); paint();
    if(r === 'ok'){ sfxWin(); toast(i.kind === 'avatar' && p.photo ? `«${i.name}» مال تو شد؛ برای دیدنش «استفاده» را بزن` : `«${i.name}» مال تو شد`); }
    else if(r === 'few') toast(`برای «${i.name}» ${coins(i.price - p.coins)}‌ی دیگر لازم داری`);
    else if(r === 'full') toast('حافظه‌ی گوشی اجازه‌ی ذخیره نداد؛ خرید انجام نشد');
  }), G('انصراف', 'cream', shut)));
}
function use(i){
  refresh(); if(!has(i)) return;
  const go = () => { if(shopUse(i, true) === false) toast('حافظه‌ی گوشی اجازه‌ی ذخیره نداد'); else sfxTap(); refresh(); paint(); };
  // the player's own photo stands before every avatar: it is taken away only when they say so
  if(i.kind === 'avatar' && p.photo && !using(i)) return void sheet('به‌جای عکس خودت؟', E('p', '', { text:`برای دیدن «${i.name}» عکس پروفایلت برداشته می‌شود. بعداً می‌توانی از ویرایش پروفایل دوباره عکس بگذاری.` }), row(G('استفاده کن', '', () => { shut(); go(); }), G('انصراف', 'cream', shut)));
  if(using(i) && i.kind !== 'frame' && i.kind !== 'confetti') return;
  go();
}
const actText = i => { const u = using(i), off = i.kind === 'frame' || i.kind === 'confetti'; return u ? (off ? 'برداشتن' : 'در حال استفاده') : 'استفاده'; };

// ---- the two moving previews: nothing here changes coins, chances, points or the time of a turn ----
let run = null;
function halt(){ const r = run; run = null; if(r) r.stop(); }
document.addEventListener('visibilitychange', () => { if(document.hidden) halt(); });
// speeds up softly for the first 18%, then slows down for the rest; the distance is brought to exactly 1
const CURVE = (() => { const n = 60, a = .18, v = t => t < a ? (x => x * x * (3 - 2 * x))(t / a) : ((1 - t) / (1 - a)) ** 2.1, o = [0]; for(let i = 0; i < n; i++){ let s = 0; for(let k = 0; k < 20; k++) s += v((i + (k + .5) / 20) / n); o.push(o[i] + s); } return o.map(x => x / o[n]); })();
function wheelStage(i){
  let rot = 0;
  const disc = E('div', 'wd', {}, img('', i.big)), wrap = E('div', 'wa', {}, E('i', 'wp', { 'aria-hidden':'true' }), disc), say = E('p', 'say', { role:'status', text:'این فقط نمایش چرخش است.' });
  const spin = () => {
    if(run) return; const from = rot; rot = from + 1800 + Math.random() * 360; const end = `rotate(${rot}deg)`; disc.style.transform = end;
    if(calm()){ say.textContent = 'حرکت خاموش است.'; return; }
    go.disabled = true; say.textContent = 'می‌چرخد…';
    const a = disc.animate(CURVE.map((c, j) => ({ transform:`rotate(${from + (rot - from) * c}deg)`, offset:j / 60 })), { duration:4300, easing:'linear' });
    const rest = t => { rot %= 360; disc.style.transform = `rotate(${rot}deg)`; go.disabled = false; go.textContent = 'دوباره بچرخون'; say.textContent = t; };
    run = { stop(){ a.onfinish = null; a.cancel(); rest('چرخش متوقف شد.'); } };
    a.onfinish = () => { run = null; rest('ایستاد!'); };
  };
  const go = G('بچرخون', '', spin), s = sheet(i.name, wrap, say, row(go, G('بستن', 'cream', shut)));
  s.classList.add('sv-st'); onShut = halt; fit();
}
function fit(){ const w = root && $('.sv-wa'); if(!w) return; const d = $('.sv-wd', w), m = Math.floor(Math.min(w.clientWidth, w.clientHeight - 24)); d.style.width = d.style.height = m + 'px'; $('.sv-wp', w).style.top = d.offsetTop - 20 + 'px'; }
function partyStage(i){
  const cv = E('canvas', 'cv', { role:'img', 'aria-label':'پیش‌نمایش جشن ' + i.name }), wrap = E('div', 'pa', {}, E('b', '', { 'aria-hidden':'true', text:'آفرین!' }), cv), say = E('p', 'say', { role:'status' });
  const play = () => {
    halt(); say.textContent = calm() ? '«کاهش حرکت» روشن است؛ فقط تصویر ثابت.' : 'در حال اجرا';
    const me = run = NBParty.play(cv, i, { ms:4800, still:calm(), done(){ if(run === me) run = null; say.textContent = 'تمام شد.'; }, failed(){ if(run === me) run = null; say.textContent = 'تصویرش نیامد؛ اینترنت را ببین.'; } });
  };
  const s = sheet(i.name, wrap, say, row(G('اجرای دوباره', '', play), G('بستن', 'cream', shut)));
  s.classList.add('sv-st'); onShut = halt; play();
}

const ABOUT = { avatar:'شکلک تو در پروفایل و بازی آنلاین.', frame:'قاب دور آواتار تو.', confetti:'رنگ کاغذهایی که موقع برد می‌ریزند.', scene:'شکل صفحه‌ای که کلمه روی آن می‌آید.', wheel:'ظاهر گردونه‌ی کارت فرمان.' };
const ABOUT_NEW = { avatar:'آواتار تو در خانه و پروفایل. در بازی آنلاین، بقیه فعلاً چهره‌ی ساخته‌شده‌ات را می‌بینند.', frame:'قاب دور آواتار تو، در خانه و پروفایل.', confetti:'چیزهایی که موقع جشن گرفتن می‌ریزند.', scene:'کارتی که در بازی محلی، کلمه روی آن می‌آید.', wheel:'ظاهر گردونه‌ی کارت فرمان.' };
function about(i){
  if(i.look) return 'این فقط یک تصویر برای تماشاست؛ نقشه‌ی بازی نیست و خریدنی هم نیست.';
  if(i.kind === 'map') return `نقشه‌ی بازی، ${mapOf(i).blurb}.`;
  if(i.kind !== 'pack') return (i.fresh ? ABOUT_NEW : ABOUT)[i.kind];
  const k = packOf(i), w = k.words || WORD_LIST; return `${k.desc}. ${subOf(i)}، مثل «${w[0]}» و «${w[3]}».${i.fresh ? ' برای بازی محلی است.' : ''}`;
}
function see(i){
  refresh(); const own = has(i), u = using(i), off = i.kind === 'frame' || i.kind === 'confetti', short = !own && !i.look && p.coins < i.price;
  const b = i.look ? null : own ? G(actText(i), u && !off ? 'cream' : '', () => { shut(); use(i); }) : G(short ? 'سکه کافی نیست' : 'خرید', short ? 'cream' : '', () => { shut(); buy(i); });
  if(own && u && !off) b.disabled = true;
  const mv = i.fresh && i.kind === 'wheel' ? G('دیدن چرخش', '', () => wheelStage(i)) : i.fresh && i.kind === 'confetti' && self.NBParty ? G('دیدن جشن', '', () => partyStage(i)) : null;
  sheet(i.name, E('div', 'big', {}, pic(i)), ...(mv ? [mv] : []), E('p', '', { text:about(i) }), ...(own || i.look ? [] : [E('div', 'price', {}, E('i'), coins(i.price))]), row(...(b ? [b] : []), G('بستن', 'cream', shut)));
}
function how(){
  const L = [['هر کلمه‌ی درست', 2], ['راند ۵ کلمه‌ای، جایزه', 5], ['ورود به شهر جدید', 15], ['تمام کردن بازی', COINS_PER_GAME]];
  sheet('چطور سکه بگیرم؟', E('p', '', { text:'سکه را با بازی کردن به دست می‌آوری:' }), E('ul', 'how-l', {}, ...L.map(([t, n]) => E('li', '', {}, E('span', '', { text:t }), E('b', '', { text:coins(n) })))), G('فهمیدم', '', shut));
}

// ---- the page ----
const len = s => s.replace(/\u200c/g, '').length;
function card(i){
  const own = has(i), u = using(i), c = E('article', 'card' + (u ? ' eq' : ''), { 'data-id':i.id }, E('button', 'see', { type:'button', 'aria-label':'پیش‌نمایش ' + i.name, on:() => see(i) }), cardPic(i));
  if(i.look) c.append(E('i', 'tr look', { text:'فقط نمایش' })); else if(i.fresh) c.append(E('i', 'tr', { text:'تازه' }));
  c.append(E('b', 'nm' + (len(i.name) > 15 ? ' l' : len(i.name) > 11 ? ' m' : ''), { text:i.name })); const t = subOf(i); if(t) c.append(E('small', 'sub', { text:t }));
  const b = E('button', 'buy hit press' + (own ? ' own' + (u ? ' used' : '') : i.look ? ' look' : p.coins < i.price ? ' cant' : ''), { type:'button', on:() => i.look ? see(i) : own ? use(i) : buy(i) });
  if(own) b.textContent = actText(i);
  else if(i.look){ b.textContent = 'تماشا'; b.setAttribute('aria-label', `تماشای ${i.name}، خریدنی نیست`); }
  else { b.append(E('span', 'c', { 'aria-hidden':'true' }), E('span', '', { text:faNum(i.price) })); b.setAttribute('aria-label', `خرید ${i.name}، ${coins(i.price)}`); }
  c.append(b); return c;
}
function paint(){
  const list = $('.sv-list'), y = list.scrollTop, c = $('.sv-bag b'), it = listed(), f = norm(find);
  c.textContent = faNum(p.coins); c.className = String(p.coins).length > 3 ? 'sv-l' : '';
  $('.sv-res').textContent = f ? `${faNum(it.length)} نتیجه در همه‌ی دسته‌ها` : onlyNew ? `${faNum(it.length)} تازه در ${label(tab)}` : `${faNum(it.length)} مورد در ${label(tab)}`;
  $('.sv-grid').replaceChildren(...(it.length ? it.map(card) : [E('p', 'empty', { text:f ? `چیزی با «${find.trim()}» پیدا نشد` : onlyNew ? 'در این دسته چیز تازه‌ای نیست' : tab === 'pack' ? 'همه‌ی مودها رو داری! 🎉' : 'همه‌ی نقشه‌ها رو داری! 🎉' })]));
  list.scrollTop = y;
  $$('.sv-tab').forEach(t => t.setAttribute('aria-selected', String(!f && t.dataset.k === tab)));
}
function pick(k){ tab = shopTab = k; if(find){ find = ''; $('#sv-q').value = ''; $('.sv-qx').hidden = true; } sfxTap(); paint(); $('.sv-list').scrollTop = 0; centre(); }
function centre(now){
  const w = $('.sv-tabs'), t = $(`.sv-tab[data-k=${tab}]`); if(!t) return;
  const a = t.getBoundingClientRect(), b = w.getBoundingClientRect(), l = a.left - b.left, r = a.right - b.right, m = t.parentNode.firstChild === t || t.parentNode.lastChild === t ? 0 : t.offsetWidth * .45;
  const x = l < m - 2 ? l - m : r > 2 - m ? r + m : 0;      // only as far as needed; the neighbour stays in sight
  if(!(now && l >= -3 && r <= 3) && x) w.scrollBy({ left:x, behavior:now || calm() ? 'instant' : 'smooth' });
}
function ends(){ const w = root && $('.sv-tabs'); if(!w || !w.isConnected) return; const x = -w.scrollLeft, n = x < w.scrollWidth - w.clientWidth - 3, q = x > 3; w.style.setProperty('--l', +n); w.style.setProperty('--r', +q); $('.sv-go.sv-n').classList.toggle('sv-s', n); $('.sv-go.sv-p').classList.toggle('sv-s', q); }
function seek(){ find = $('#sv-q').value; $('.sv-qx').hidden = !find; paint(); $('.sv-list').scrollTop = 0; }
const AR = d => `<i><svg viewBox="0 0 24 24" fill="none" stroke="#ffe08a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></i>`;
function build(){
  const tabs = E('div', 'tabs', { role:'tablist', 'aria-label':'دسته‌ها' }, ...SHOP_TABS.map(([k, l]) => E('button', 'tab', { type:'button', role:'tab', 'data-k':k, text:l, on:() => pick(k) })));
  tabs.addEventListener('scroll', ends, { passive:true }); const step = d => () => tabs.scrollBy({ left:d * tabs.clientWidth * .7, behavior:calm() ? 'instant' : 'smooth' });
  const q = E('input', '', { id:'sv-q', type:'text', inputmode:'search', enterkeyhint:'search', maxlength:30, autocomplete:'off', placeholder:'جست‌وجو در فروشگاه', 'aria-label':'جست‌وجو در فروشگاه' });
  q.addEventListener('input', seek); q.addEventListener('keydown', e => { if(e.key === 'Enter') q.blur(); }); q.addEventListener('focusin', size);
  q.addEventListener('focusout', () => setTimeout(() => { size(); if(state.screen === 'shop' && root && root.isConnected && !svOn()) render(); }, 350));
  root = E('div', '', {},
    E('header', 'hero page', {}, E('img', 'bg', { src:UI + 'shop-hero.webp', alt:'' }), E('h1', '', { text:'فروشگاه' }), E('button', 'back press', { type:'button', 'aria-label':'بازگشت', on:goBack }), E('button', 'bag press', { type:'button', 'aria-label':'موجودی سکه و راهنما', on:how }, E('b')),
      E('div', 'bar', {}, tabs, E('button', 'go p', { type:'button', tabindex:-1, 'aria-label':'دسته‌های قبلی', html:AR('M9 5l7 7-7 7'), on:step(1) }), E('button', 'go n', { type:'button', tabindex:-1, 'aria-label':'دسته‌های بعدی', html:AR('M15 5l-7 7 7 7'), on:step(-1) }))),
    E('div', 'tools page', {}, E('label', 'q', {}, q, E('button', 'qx hit', { type:'button', 'aria-label':'پاک کردن جست‌وجو', html:X, hidden:'', on:() => { q.value = ''; seek(); q.focus(); } })), E('button', 'nw press', { type:'button', 'aria-pressed':'false', text:'تازه‌ها', on:e => { onlyNew = !onlyNew; e.currentTarget.classList.toggle('sv-on', onlyNew); e.currentTarget.setAttribute('aria-pressed', String(onlyNew)); paint(); $('.sv-list').scrollTop = 0; } })),
    E('main', 'list scroll page', {}, E('small', 'res', { role:'status' }), E('div', 'grid'), E('div', 'foot', {}, E('i'), E('i'), E('button', 'how', { type:'button', on:how }, E('em'), E('span', '', { text:'چطور سکه بگیرم؟' })), E('small', 'note', { text:'همه‌ی چیزها فقط ظاهری‌اند و روی امتیاز بازی اثری ندارند. سکه‌ها روی همین گوشی ذخیره می‌شوند.' }))));
  root.className = 'sv';
}

// ---- in the game ----
const typing = () => !!root && root.isConnected && innerWidth <= 600 && !!document.activeElement && document.activeElement.id === 'sv-q';      // the keyboard may make the window look wide
function svOn(){ return state.screen === 'shop' && !!self.NB_SHOP && (MAP_PHONE.matches || typing()); }
// a new visit builds the page; a redraw of the screen while the shop is open puts the same page back
let kept = null;
function svBuild(){
  refresh();
  if(lastRenderedScreen === 'shop' && root && kept){ if(!veil) paint(); return root; }
  halt(); veil = onShut = back = null; find = ''; onlyNew = false; tab = SHOP_TABS.some(t => t[0] === shopTab) ? shopTab : 'pack'; faceKey = ''; pics.clear();
  build(); paint(); return root;
}
function svHold(){ if(root && root.isConnected) kept = { y:$('.sv-list').scrollTop, x:$('.sv-tabs').scrollLeft, f:document.activeElement === $('#sv-q') }; }      // just before the screen is emptied
function svMount(){
  if(!svOn()){ if(root && state.screen !== 'shop'){ halt(); veil = null; root = kept = null; } return; }
  size();
  if(kept){ $('.sv-list').scrollTop = kept.y; $('.sv-tabs').scrollTo({ left:kept.x, behavior:'instant' }); if(kept.f) $('#sv-q').focus({ preventScroll:true }); } else { kept = {}; centre(true); }
  ends(); const me = root; if(document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if(me === root && me.isConnected) ends(); });
}
function svShut(){ return svOn() && shut(); }
function size(){
  if(!root || !root.isConnected) return; const v = window.visualViewport, h = Math.round(v ? v.height : innerHeight);
  root.style.setProperty('--h', h + 'px'); root.style.top = (v ? v.offsetTop : 0) + 'px'; root.classList.toggle('sv-kb', h < 450 && document.activeElement === $('#sv-q')); ends(); fit();
}
addEventListener('resize', size);
if(window.visualViewport) for(const e of ['resize', 'scroll']) visualViewport.addEventListener(e, size);
addEventListener('keydown', e => {
  if(!veil || !root || !root.isConnected) return; if(e.key === 'Escape') return void shut(); if(e.key !== 'Tab') return;
  const f = $$('button:not(:disabled)', veil), i = f.indexOf(document.activeElement), to = e.shiftKey ? (i <= 0 ? f.at(-1) : null) : i === f.length - 1 ? f[0] : null; if(to){ e.preventDefault(); to.focus(); }
});
if(MAP_PHONE.addEventListener) MAP_PHONE.addEventListener('change', () => { if(state.screen === 'shop' && !typing()) render(); });
Object.assign(self, { svOn, svBuild, svMount, svShut, svHold });
})();
