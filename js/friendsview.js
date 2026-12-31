// FRIENDS: «دوستان من» on a portrait phone (approved sample CL-0219): the night courtyard, the sewn list, a letter badge whose colour comes from the name.
// Every other view keeps renderFriends in app.js. The list is the one of the game (loadFriends and saveFriends in app.js: only names). Loaded before app.js; its helpers are used at call time.
// The sheet, the notice and the buttons share their look with the shop (.sv-… in styles.css); what belongs to this page alone is .fv-….
(function(){
const MAX = 30, LEN = 14, TONES = ['teal', 'red', 'plum', 'green', 'blue'];
let root = null, veil = null, back = null, kept = null, tick = 0;
const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
// words always go in as text; html is only for the mark written in this file
const E = (t, c, o = {}, ...k) => {
  const e = document.createElement(t); if(c) e.className = c;
  for(const i in o){ if(i === 'on') e.addEventListener('click', o.on); else if(i === 'text') e.textContent = o.text; else if(i === 'html') e.innerHTML = o.html; else e.setAttribute(i, o[i]); }
  e.append(...k); return e;
};
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="#2a1206" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5 19 19M19 5 5 19"/></svg>';
const G = (text, c, on) => E('button', 'sv-g sv-press ' + c, { type:'button', text, on }), row = (...k) => E('div', 'sv-row', {}, ...k);

// ---- notices and sheets ----
function toast(m){ const o = $('.sv-toast'); if(o) o.remove(); const t = E('div', 'sv-toast', { role:'status', text:m }); root.append(t); clearTimeout(tick); tick = setTimeout(() => t.remove(), 2400); }
function shut(){
  if(!veil) return false;
  const f = back; veil.remove(); veil = back = null; $$('.fv-page').forEach(x => x.inert = false);
  const g = E('div', 'sv-guard'); root.append(g); setTimeout(() => g.remove(), 320);      // a fast second tap must not reach what is behind
  if(f && f.isConnected) f.focus({ preventScroll:true });
  return true;
}
function sheet(title, ...k){
  const from = document.activeElement; shut(); $$('.sv-guard, .sv-toast').forEach(x => x.remove());
  const s = E('div', 'sv-sheet', { role:'dialog', 'aria-modal':'true', 'aria-label':title, tabindex:'-1' }, E('button', 'sv-x', { type:'button', 'aria-label':'بستن', html:X, on:shut }), E('h2', '', { text:title }), ...k);
  const v = E('div', 'sv-veil', { on:e => { if(e.target === v) shut(); } }, s);
  veil = v; back = from; root.append(v); $$('.fv-page').forEach(x => x.inert = true); s.focus({ preventScroll:true });
}

// ---- the list ----
const letter = n => Array.from(n.trim())[0] || '؟';
const [K1, K2, K3] = [28, 117, 4];      // the colour comes from the name alone; nothing new is stored
const tone = n => TONES[Array.from(n).reduce((a, c) => (a * K1 + c.codePointAt(0)) % K2, K3) % 5];
const badge = (t, c) => E('span', 'fv-bd fv-' + c, { 'aria-hidden':'true', text:t });
function line(f, i){
  return E('div', 'fv-fr', { role:'listitem' }, badge(letter(f.name), tone(f.name)), E('b', 'fv-nm' + (Array.from(f.name).length > 8 ? ' fv-l' : ''), { text:f.name }),
    E('button', 'fv-del sv-hit sv-press', { type:'button', 'aria-label':'حذف ' + f.name, on:() => askDel(f.name, i) }));
}
function paint(){
  const list = loadFriends(), rows = $('.fv-rows'), y = rows.scrollTop;
  $('.fv-count').textContent = `${faNum(list.length)} از ${faNum(MAX)}`;
  rows.replaceChildren(...(list.length ? list.map(line) : [E('div', 'fv-none', {}, badge('+', 'teal'), E('b', '', { text:'هنوز دوستی اضافه نکرده‌ای' }),
    E('small', '', { text:'نام دوستانت را بنویس تا موقع ساخت تیم با یک لمس اضافه‌شان کنی. دوستان فقط روی همین گوشی ذخیره می‌شوند.' }))]));
  rows.scrollTop = y;
}
// saveFriends does not say whether the phone kept it, so the list is read again
function keep(f){ saveFriends(f); const ok = loadFriends().length === f.length; if(!ok) toast('حافظه‌ی گوشی اجازه‌ی ذخیره نداد'); return ok; }
function askDel(name, i){
  sheet('حذف دوست', E('p', '', { text:`«${name}» از فهرست دوستانت حذف شود؟` }), row(G('حذف', 'fv-red', () => {
    const f = loadFriends(), at = f[i] && f[i].name === name ? i : f.findIndex(x => x.name === name);      // the list may have changed behind the sheet
    shut(); if(at >= 0){ f.splice(at, 1); if(keep(f)) toast(`«${name}» حذف شد`); } paint();
  }), G('انصراف', 'sv-cream', shut)));
}
function add(){
  const inp = $('#fv-name'), name = inp.value.trim().slice(0, LEN), f = loadFriends();
  if(!name){ inp.value = ''; inp.focus(); return; }
  if(f.some(x => x.name === name)) return toast('این دوست قبلاً هست');
  if(f.length >= MAX) return toast('حداکثر ۳۰ دوست');
  f.push({ name }); if(!keep(f)) return;
  inp.value = ''; paint(); const r = $('.fv-rows'); r.scrollTop = r.scrollHeight;
}

// ---- the invitation: explained first; it leaves the phone only after the player taps «فرستادن», the way the game already shares its link ----
function invite(){
  const link = gameLink(), text = 'بیا «نخ بده» بازی کنیم! بازی حدس کلمات گروهی:';
  sheet('دوستانت را دعوت کن', E('p', '', { text:'لینک بازی را بفرست. برای بازی هم‌زمان از راه دور، یکی اتاق آنلاین می‌سازد و کد را می‌فرستد.' }), E('div', 'fv-msg', {}, text, E('bdi', '', { dir:'ltr', text:link })),
    row(G('فرستادن', '', () => {
      shut(); const me = root, say = m => { if(me === root && me.isConnected) toast(m); };
      if(navigator.share) navigator.share({ title:'نخ بده', text, url:link }).catch(() => {});
      else if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + '\n' + link).then(() => say('لینک کپی شد')).catch(() => say(link));
      else say(link);
    }), G('انصراف', 'sv-cream', shut)));
}

function build(){
  const inp = E('input', '', { id:'fv-name', type:'text', maxlength:LEN, placeholder:'نام دوست', 'aria-label':'نام دوست', autocomplete:'off', enterkeyhint:'done' });
  inp.addEventListener('keydown', e => { if(e.key === 'Enter' && !e.isComposing){ e.preventDefault(); add(); } });
  inp.addEventListener('focusin', size);
  inp.addEventListener('focusout', () => setTimeout(() => { size(); if(state.screen === 'friends' && root && root.isConnected && !fvOn()) render(); }, 350));
  root = E('div', 'sv fv', {},
    E('header', 'sv-hero fv-page', {}, E('img', 'sv-bg', { src:'assets/persian/friends/hero.webp', alt:'' }), E('h1', '', { text:'دوستان من' }), E('span', 'fv-count', { 'aria-live':'polite' }), E('button', 'sv-back sv-press', { type:'button', 'aria-label':'بازگشت', on:goBack })),
    E('section', 'fv-panel fv-page', {}, E('div', 'fv-rows sv-scroll', { role:'list', 'aria-label':'فهرست دوستان' })),
    E('div', 'fv-add fv-page', {}, E('label', 'fv-inp', {}, inp), E('button', 'fv-addb sv-press', { type:'button', text:'افزودن', on:add })),
    E('button', 'fv-share sv-press fv-page', { type:'button', on:invite }, E('span', '', { text:'فرستادن لینک بازی' })),
    E('div', 'fv-foot', { 'aria-hidden':'true' }, E('i'), E('i')));
}

// ---- in the game ----
const typing = () => !!root && root.isConnected && innerWidth <= 600 && !!document.activeElement && document.activeElement.id === 'fv-name';      // the keyboard may make the window look wide
function fvOn(){ return state.screen === 'friends' && (MAP_PHONE.matches || typing()); }
// a new visit builds the page; a redraw of the screen while it is open puts the same page back, with what is typed in it
function fvBuild(){ if(!(lastRenderedScreen === 'friends' && root && kept)){ veil = back = kept = null; build(); } paint(); return root; }
function fvHold(){ if(root && root.isConnected) kept = { y:$('.fv-rows').scrollTop, f:document.activeElement === $('#fv-name') }; }      // just before the screen is emptied
function fvMount(){
  if(!fvOn()){ if(root && state.screen !== 'friends') root = veil = back = kept = null; return; }
  size(); if(kept){ $('.fv-rows').scrollTop = kept.y; if(kept.f) $('#fv-name').focus({ preventScroll:true }); }
}
function fvShut(){ return fvOn() && shut(); }
function size(){
  if(!root || !root.isConnected) return; const v = window.visualViewport, h = Math.round(v ? v.height : innerHeight);
  root.style.setProperty('--h', h + 'px'); root.style.top = (v ? v.offsetTop : 0) + 'px'; root.classList.toggle('fv-kb', h < 450 && document.activeElement === $('#fv-name'));
}
addEventListener('resize', size);
if(window.visualViewport) for(const e of ['resize', 'scroll']) visualViewport.addEventListener(e, size);
addEventListener('keydown', e => {
  if(!veil || !root || !root.isConnected) return; if(e.key === 'Escape') return void shut(); if(e.key !== 'Tab') return;
  const f = $$('button', veil), i = f.indexOf(document.activeElement), to = e.shiftKey ? (i <= 0 ? f.at(-1) : null) : i === f.length - 1 ? f[0] : null; if(to){ e.preventDefault(); to.focus(); }
});
if(MAP_PHONE.addEventListener) MAP_PHONE.addEventListener('change', () => { if(state.screen === 'friends' && !typing()) render(); });
Object.assign(self, { fvOn, fvBuild, fvMount, fvShut, fvHold });
})();
