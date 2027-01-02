// Google account and the cloud copy of the player's profile.
// Needs: app.js (el, LS, state, render, srvNow, faNum, loadProfile) and firebase.js (window.FB.account).
//
// What is backed up: the profile (name, avatar, coins, purchases, stats), friends, the daily-word streak,
// the saved name and the block list. It lives at users/<uid> as one JSON string, readable only by its owner.

const ACCOUNT_KEYS = ['profile', 'friends', 'wordsStats', 'homoStats', 'ncStats', 'name', 'blocked'];
let acc = { busy: false, err: '', note: '', pushTimer: null, checked: false, at0: 0, hold: false };
// Home opens before the connection is up, so the player can change something before the account's copy is read.
// at0 (set by bootStart): the time of this phone's data when the game opened; the first check goes by it.
// hold: nothing is written to the account until that check is settled.

function accountReady(){ return !!(window.FB && window.FB.account && window.FB.uid); }
function accountIsGoogle(){ return accountReady() && window.FB.account.isGoogle(); }
function accountRef(){
  const u = window.FB.account.user();
  return window.FB.ref(window.FB.db, 'users/' + (u ? u.uid : window.FB.uid));
}

// every change to the synced data comes through here (see saveProfile, saveFriends, dailyBumpStreak)
function accountTouch(){
  LS.set('profileAt', srvNow());
  if(!accountIsGoogle()) return;
  clearTimeout(acc.pushTimer);
  acc.pushTimer = setTimeout(accountPush, 4000);
}
function accountSnapshot(){
  const o = {};
  ACCOUNT_KEYS.forEach(k => { const v = LS.get(k, null); if(v !== null && v !== undefined) o[k] = v; });
  return o;
}
function accountPush(){
  if(!accountIsGoogle() || acc.hold) return Promise.resolve(false);
  const at = LS.get('profileAt', 0) || srvNow();
  const p = JSON.stringify(accountSnapshot());
  if(p.length > 12000) return Promise.resolve(false);
  return window.FB.set(accountRef(), { p, at, v: 1 }).then(() => { LS.set('cloudAt', at); return true; }).catch(() => false);
}
// replace this phone's data by the cloud copy, then restart so every screen reads the new data
function accountRestore(cloud){
  let obj = null;
  try{ obj = JSON.parse(cloud.p); }catch(e){}
  if(!obj || typeof obj !== 'object') return false;
  // the receipts of coins this phone already paid stay: a copy written by an older version does not carry them
  if(obj.profile && typeof obj.profile === 'object'){
    const here = paidTurns((LS.get('profile', null) || {}).paid), paid = paidTurns(obj.profile.paid);
    Object.keys(here).forEach(k => { const t = Math.max(here[k], paid[k] || 0); delete paid[k]; paid[k] = t; });
    obj.profile.paid = paidTurns(paid);
  }
  ACCOUNT_KEYS.forEach(k => { if(obj[k] !== undefined) LS.set(k, obj[k]); else LS.del(k); });
  LS.set('profileAt', cloud.at || srvNow());
  LS.set('cloudAt', cloud.at || srvNow());
  location.reload();
  return true;
}
// true: the account's, false: this phone's, null: not answered
function accountAsk(o){ return new Promise(ok => nbUI.open({ ...o, kind:'warn', list:[['پروفایل حساب', 'gold', () => ok(true)], ['همین گوشی', 'cream', () => ok(false)]], done:() => ok(null) })); }
// the question waits while a game or a form is on: it is asked at home
function accountCalm(){
  const ok = () => state.screen === 'home' && !state.homeSheet && !document.querySelector('dialog[open]');
  return new Promise(go => { const t = setInterval(() => { if(ok()){ clearInterval(t); go(); } }, 500); if(ok()){ clearInterval(t); go(); } });
}
// decide between this phone's data and the account's
async function accountSync(askFirst, at0){
  if(!accountIsGoogle()) return;
  let cloud = null;
  try{ cloud = (await window.FB.get(accountRef())).val(); }catch(e){ return; }
  const hasLocal = !!LS.get('profile', null);
  const localAt = at0 === undefined ? LS.get('profileAt', 0) || 0 : at0;
  if(!cloud || typeof cloud.p !== 'string'){ acc.hold = false; await accountPush(); return; }
  if(!hasLocal){ accountRestore(cloud); return; }
  if((cloud.at || 0) > localAt + 1000 && (cloud.at || 0) !== LS.get('cloudAt', 0)){
    if(!askFirst) await accountCalm();
    const useCloud = await accountAsk(askFirst
      ? { title:'کدوم پروفایل؟', text:['روی حساب گوگل‌ت یه پروفایل ذخیره شده. به‌جای پروفایل همین گوشی بارگذاری بشه؟', 'اگه پروفایل همین گوشی رو نگه داری، جایگزین نسخهٔ حساب می‌شه.'] }
      : { title:'نسخهٔ تازه‌تر پیدا شد', text:['روی حساب گوگل‌ت یه نسخه‌ی تازه‌تر ذخیره شده. بارگذاری بشه؟', 'اگه همین گوشی رو نگه داری، جایگزین نسخهٔ حساب می‌شه.'] });
    if(useCloud === null) return;      // closed without choosing: neither side is changed
    if(useCloud){ accountRestore(cloud); return; }
  }
  acc.hold = false;
  await accountPush();
}
// once per launch: a returning Google player picks up newer data from another phone
window.addEventListener('fb-ready', () => {
  if(acc.checked) return;
  acc.checked = true;
  if(accountIsGoogle()){ acc.hold = true; accountSync(false, acc.at0).finally(() => { acc.hold = false; }); }
});

function accountErrorText(e){
  const c = String((e && e.code) || '');
  if(c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return '';
  if(c === 'auth/popup-blocked') return 'پنجره‌ی ورود باز نشد. اجازه‌ی پنجره‌ی بازشو (popup) را بده و دوباره امتحان کن.';
  if(c === 'auth/unauthorized-domain') return 'این آدرس بازی هنوز در Firebase مجاز نشده است (Authentication ← Settings ← Authorized domains).';
  if(c === 'auth/operation-not-allowed') return 'این روش ورود هنوز در Firebase فعال نشده است.';
  if(c === 'auth/network-request-failed') return 'اتصال به اینترنت برقرار نیست.';
  if(c === 'auth/invalid-email' || c === 'auth/missing-email') return 'ایمیل درست نیست.';
  if(c === 'auth/weak-password' || c === 'auth/missing-password') return 'رمز باید حداقل ۶ حرف باشد.';
  if(c === 'auth/wrong-password' || c === 'auth/invalid-credential' || c === 'auth/invalid-login-credentials') return 'ایمیل یا رمز اشتباه است.';
  if(c === 'auth/user-not-found') return 'حسابی با این ایمیل نیست.';
  if(c === 'auth/too-many-requests') return 'چند بار اشتباه شد؛ کمی بعد دوباره امتحان کن.';
  if(c === 'auth/operation-not-supported-in-this-environment' || c === 'auth/web-storage-unsupported') return 'این مرورگر ورود با گوگل را پشتیبانی نمی‌کند. بازی را در Chrome یا Safari باز کن.';
  return 'ورود انجام نشد. دوباره امتحان کن. (' + (c || 'خطای نامشخص') + ')';
}

async function accountSignIn(kind){
  if(acc.busy || !accountReady()) return;
  acc.busy = true; acc.err = ''; acc.note = ''; render();
  try{
    const how = await (kind === 'apple' ? window.FB.account.apple() : window.FB.account.google());
    if(how === 'switched') try{ sessionStorage.setItem('nbSetup', '1'); }catch(e){}      // after the reload: see bootConnected
    await accountSync(how === 'switched');
    acc.note = how === 'linked' ? 'حساب گوگل وصل شد؛ پروفایلت از الان ذخیره‌ی ابری می‌شود.' : 'وارد حساب گوگل شدی.';
    if(how === 'switched'){ location.reload(); return; }
  }catch(e){
    acc.err = accountErrorText(e);
  }
  acc.busy = false; render();
}
// email and password (also works inside the installed app, where Google's page can't open)
async function accountEmailSignIn(addr, pass){
  if(acc.busy || !accountReady()) return false;
  acc.busy = true; acc.err = ''; acc.note = ''; render();
  try{
    const how = await window.FB.account.email(addr, pass);
    if(how === 'switched') try{ sessionStorage.setItem('nbSetup', '1'); }catch(e){}      // after the reload: see bootConnected
    await accountSync(how === 'switched');
    if(how === 'switched'){ location.reload(); return true; }
    acc.busy = false; render();
    return true;
  }catch(e){
    acc.err = accountErrorText(e);
  }
  acc.busy = false; render();
  return false;
}
function accountSignOut(){
  if(acc.busy || !accountReady()) return;
  nbUI.leave('از حسابت خارج بشی؟', 'پروفایلت روی همین گوشی می‌مونه ولی دیگه روی حساب ذخیره نمی‌شه.', accountSignOutNow, 'می‌مونم', 'خروج از حساب');
}
async function accountSignOutNow(){
  if(acc.busy || !accountReady()) return;
  acc.busy = true; render();
  try{
    // save the latest changes, unless the account already holds a newer copy from another phone
    let cloud = null;
    try{ cloud = (await window.FB.get(accountRef())).val(); }catch(e){}
    if(!cloud || (LS.get('profileAt', 0) || 0) >= (cloud.at || 0)) await accountPush();
    await window.FB.account.signOut();
  }catch(e){}
  location.reload();
}

function buildAccountCard(){
  const card = el(`<div class="team-card set-card acc"></div>`);
  card.appendChild(el(`<h2 class="set-card__title">حساب</h2>`));
  if(IS_NATIVE){
    // Google's sign-in page refuses to open inside an app's web view; email and password work there
    card.appendChild(el(`<p class="acc__txt">در نسخه‌ی اپلیکیشن با ایمیل وارد شو تا پروفایل، سکه‌ها و خریدهات روی حسابت بمانند.</p>`));
    return card;
  }
  if(!accountReady()){
    card.appendChild(el(`<p class="acc__txt">برای ورود، اتصال به اینترنت لازم است.</p>`));
    return card;
  }
  if(accountIsGoogle()){
    const name = (window.FB.account.displayName() || '').split(' ')[0] || window.FB.account.email_() || 'حساب';
    const row = el(`<p class="acc__txt"></p>`);
    row.textContent = `✓ وارد شدی (${name}). پروفایل، سکه‌ها، دوستان و روزهای پشت‌هم‌ات روی حسابت ذخیره می‌شود و در گوشی دیگر هم می‌توانی واردش شوی.`;
    card.appendChild(row);
    const out = el(`<button type="button" class="lobby-call__rm">خروج از حساب</button>`);
    out.addEventListener('click', accountSignOut);
    card.appendChild(out);
  } else {
    card.appendChild(el(`<p class="acc__txt">با حساب گوگل وارد شو تا پروفایل، سکه‌ها و خریدهات روی حسابت بمانند و اگر گوشی را عوض کردی یا برنامه را پاک کردی از دست نروند.</p>`));
    const btn = el(`<button type="button" class="acc__google"><span class="acc__g"><svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.300-8.300 2.300-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z"/></svg></span><span>${acc.busy ? 'در حال ورود…' : 'ورود با گوگل'}</span></button>`);
    btn.disabled = acc.busy;
    btn.addEventListener('click', () => accountSignIn());
    card.appendChild(btn);
    if(APPLE_LOGIN){
      const ab = el(`<button type="button" class="acc__google acc__apple"><span class="wl__ap"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 6.9 1.2 9.2.8 1.1 1.700 2.400 2.900 2.300 1.200 0 1.600-.7 3-.7s1.800.7 3 .7c1.300 0 2.100-1.100 2.800-2.200.9-1.300 1.300-2.500 1.300-2.600 0 0-2.500-1-2.500-3.800zM14.200 5.900c.6-.8 1.100-1.900.9-3-.9 0-2.100.6-2.700 1.400-.6.700-1.100 1.800-.9 2.900 1 .1 2-.5 2.700-1.300z"/></svg></span><span>${acc.busy ? 'در حال ورود…' : 'ورود با اپل'}</span></button>`);
      ab.disabled = acc.busy;
      ab.addEventListener('click', () => accountSignIn('apple'));
      card.appendChild(ab);
    }
  }
  if(acc.err){ const e = el(`<div class="room-form__error" role="alert" style="display:block;"></div>`); e.textContent = acc.err; card.appendChild(e); }
  if(acc.note){ const n = el(`<small class="set-hint"></small>`); n.textContent = acc.note; card.appendChild(n); }
  return card;
}
