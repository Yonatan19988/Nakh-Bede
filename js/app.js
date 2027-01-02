const TEAM_COLORS = ['#ff6b5e','#33c9b5','#ffcc4d','#8b7dff','#ff8fc4','#5eb3ff','#7fe08a','#ff9c5e','#c98bff','#5ee0c9'];
const TEAM_ICONS = ['🦁','🐯','🐻','🦊','🐼','🐨','🐸','🦉','🐢','🦅'];

// Small persistent store. Every access is guarded: storage can be blocked
// (private window, site data cleared) and the game must still run without it.
const LS = {
  get(k, d){ try{ const v = localStorage.getItem('nb_' + k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem('nb_' + k, JSON.stringify(v)); return true; }catch(e){ return false; } },   // false: nothing was written
  del(k){ try{ localStorage.removeItem('nb_' + k); }catch(e){} },
};
const prefs = { sound: LS.get('sound', true) !== false, music: LS.get('music', true) !== false, haptic: LS.get('haptic', true) !== false };

function PERSIAN_ORNAMENT(size){
  size = size || 20;
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" stroke="#D4AA4F" stroke-width="1.6">
      <path d="M20 4 C24 12 28 16 36 20 C28 24 24 28 20 36 C16 28 12 24 4 20 C12 16 16 12 20 4 Z"/>
      <circle cx="20" cy="20" r="4.5" fill="#078C83" stroke="none"/>
      <circle cx="20" cy="20" r="7.5"/>
    </g>
  </svg>`;
}
function PERSIAN_CORNER(size){
  size = size || 46;
  return `<svg width="${size}" height="${size}" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 30 Q4 4 30 4" fill="none" stroke="#D4AA4F" stroke-width="2" opacity=".7"/>
    <path d="M4 22 Q4 12 22 4" fill="none" stroke="#078C83" stroke-width="1.4" opacity=".6"/>
    <circle cx="10" cy="10" r="4" fill="#B43B2D" opacity=".75"/>
    <circle cx="10" cy="10" r="7" fill="none" stroke="#D4AA4F" stroke-width="1.2" opacity=".6"/>
  </svg>`;
}

function PAWN_SVG(color){
  // primitives only (no gradient ids, no arc paths) so every instance renders alike
  return `<svg viewBox="0 0 28 40" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="14" cy="37.4" rx="10.2" ry="2.5" fill="#000" opacity=".16"/>
    <ellipse cx="14" cy="37.2" rx="8.4" ry="1.9" fill="#000" opacity=".3"/>

    <ellipse cx="14" cy="33.8" rx="9.4" ry="3.1" fill="${color}"/>
    <ellipse cx="16.5" cy="34.5" rx="6.8" ry="2.5" fill="#000" opacity=".22"/>
    <ellipse cx="10.9" cy="32.7" rx="4.0" ry="1.2" fill="#fff" opacity=".3"/>

    <polygon points="9.7,33.9 12.6,23.6 15.4,23.6 18.3,33.9" fill="${color}"/>
    <polygon points="14,23.6 15.4,23.6 18.3,33.9 14,33.9" fill="#000" opacity=".24"/>
    <polygon points="11.5,33.9 13.2,24.2 14.0,24.2 12.7,33.9" fill="#fff" opacity=".28"/>

    <ellipse cx="14" cy="23.4" rx="6.2" ry="2.2" fill="${color}"/>
    <ellipse cx="15.9" cy="23.9" rx="4.3" ry="1.6" fill="#000" opacity=".22"/>
    <ellipse cx="11.6" cy="22.6" rx="2.6" ry="0.8" fill="#fff" opacity=".28"/>

    <circle cx="14" cy="14.2" r="7.3" fill="${color}"/>
    <circle cx="16.1" cy="16.2" r="6.2" fill="#000" opacity=".18"/>
    <circle cx="15.2" cy="15.4" r="6.6" fill="none" stroke="#fff" stroke-width="1" opacity=".14"/>
    <ellipse cx="11.2" cy="11.0" rx="2.8" ry="2.0" fill="#fff" opacity=".5"/>
    <circle cx="10.4" cy="10.2" r="1.1" fill="#fff" opacity=".9"/>
  </svg>`;
}


const HOME_CARD_BACK = "assets/card-back.webp";
const HOME_CARD_WORD = "assets/card-word.webp";
const HOME_CARD_ACT = "assets/card-action.webp";
const HOME_LOGO = "assets/logo.webp";
// Two sizes of the same board. The full one (2160 px wide) decodes to about 100 MB of
// memory, which weak phones cannot hold, so they get the 1296 px one (about 37 MB).
// The player can override the automatic choice in settings.
function weakDevice(){
  try{
    const mem = navigator.deviceMemory;                          // Chrome/Android only, in GB
    if(typeof mem === 'number' && mem <= 3) return true;
    if(typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4 && /android/i.test(navigator.userAgent)) return true;
  }catch(e){}
  return false;
}
const LITE_MAP = (() => { const v = LS.get('liteMap', null); return v === null || v === undefined ? weakDevice() : v === true; })();
// an old stored page (a weak connection right after an update) does not load js/setupview.js yet: the two former steps are used then
if(!self.suOn) self.suOn = self.suShut = self.suDropToast = self.suMount = self.suPreload = () => false;
if(!self.svOn) self.svOn = self.svShut = self.svMount = self.svHold = () => false;      // and for js/shopview.js
if(!self.fvOn) self.fvOn = self.fvShut = self.fvMount = self.fvHold = () => false;      // and for js/friendsview.js
if(!self.rvOn) self.rvOn = self.rvShut = self.rvMount = self.rvSame = self.rvAskLeave = self.rvNet = () => false;      // and for js/roomview.js
if(!self.qvOn) self.qvOn = self.qvShut = self.qvMount = self.qvSame = self.qvBack = self.qvNet = () => false;      // and for js/quickview.js
if(!self.nvOn) self.nvOn = self.nvSame = self.nvBack = self.nvMount = () => false;      // and for js/nakhchinview.js
if(!self.dvOn) self.dvOn = self.dvBuild = self.dvSame = self.dvBack = self.dvSay = self.dvTick = self.dvNet = self.dvPaint = self.dvMount = () => false;      // and for js/dailyview.js
if(!self.emOn) self.emOn = self.emSame = self.emBack = self.emOpen = self.emBuild = () => false;      // and for js/extramodes.js
if(!self.nbUI){ const u = document.createElement('script'); u.src = 'js/ui.js'; document.head.append(u); }      // and for js/ui.js, the windows and bars of every page
if(!self.tvOn) self.tvOn = self.tvShut = self.tvDropToast = self.tvMount = self.tvStart = () => false;      // the same for js/teamsview.js
// the board in use; chosen on the setup screen (or by the host online) and saved with the game
let activeMapId = LS.get('mapId', 'iran');
function curMap(){ return MAPS.find(m => m.id === activeMapId) || MAPS[0]; }
function setActiveMap(id){ if(MAPS.some(m => m.id === id)) activeMapId = id; }
// `cells`: the picture of the local game on a portrait phone, when the board has its own
function mapImageOf(m, cells = mapPlus()){ const a = (cells && m.cells) || m; return LITE_MAP ? a.lite : a.image; }
// live touches on the board (fountains, water, smoke...): on by default except on weak phones
const MAP_FX = (() => { const v = LS.get('mapFx', null); return (v === null || v === undefined ? !LITE_MAP : v === true) && !!window.NBMapFx && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); })();
// keep a copy for offline play; the service worker stores whatever the page fetches
try{ (window.requestIdleCallback || ((f) => setTimeout(f, 3000)))(() => { fetch(mapImageOf(curMap(), MAP_PHONE.matches)).catch(() => {}); }); }catch(e){}

// Index-aligned with ACTION_CARDS. needsTarget = must pick a rival team.

let online = {
  roomCode: null,
  playerId: null,
  playerName: null,
  isHost: false,
  room: null,
};

// Phones' clocks differ, so everything shared through the room (round end, foul pause)
// is measured on the database's clock: local time plus the offset Firebase reports.
function srvNow(){ return Date.now() + ((window.FB && window.FB.offset) || 0); }
function onlineBaseSec(){ return (online.room && online.room.roundSec) || state.roundDuration; }

// ---- housekeeping: nobody deletes old rooms for us, so every phone clears the ones it knew ----
// The database has no server-side timer on the free plan and the rules (rightly) don't let anybody
// list the rooms, so each phone remembers the codes of the rooms it joined and, on a later launch,
// deletes those that are a day old. The rules allow deleting only a room older than 24 hours (or by
// its host), so this can never touch a live game. Stale entries of the public list go the same way.
function rememberSeenRoom(code){
  const list = (LS.get('seenRooms', []) || []).filter(r => r && r.c !== code);
  list.push({ c: code, at: srvNow() });
  LS.set('seenRooms', list.slice(-40));
}
function janitor(){
  const F = window.FB;
  if(!F || !F.uid) return;
  if(srvNow() - (LS.get('janitorAt', 0) || 0) < 6 * 3600 * 1000) return;
  LS.set('janitorAt', srvNow());
  const day = 24 * 3600 * 1000 + 60000;
  const seen = LS.get('seenRooms', []) || [];
  const old = seen.filter(r => r && typeof r.c === 'string' && srvNow() - r.at > day && r.c !== online.roomCode);
  LS.set('seenRooms', seen.filter(r => !old.includes(r)));
  old.slice(0, 20).forEach(r => { F.remove(F.ref(F.db, 'rooms/' + r.c)).catch(() => {}); });
  F.get(F.ref(F.db, 'publicRooms')).then(snap => {
    const v = snap.val() || {};
    Object.keys(v).filter(k => v[k] && typeof v[k].t === 'number' && srvNow() - v[k].t > 2 * 3600 * 1000).slice(0, 20)
      .forEach(k => { F.remove(F.ref(F.db, 'publicRooms/' + k)).catch(() => {}); });
  }).catch(() => {});
}
window.addEventListener('fb-ready', () => { setTimeout(janitor, 8000); });

// the packed app runs on a private address, so shared links must point to the public site
// Sign in with Apple shows up once it is set up in Firebase (Authentication > Sign-in method > Apple) and this is true
const APPLE_LOGIN = true;
const IS_NATIVE = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
const PUBLIC_URL = 'https://yonatan19988.github.io/Nakh-Bede/';
function gameLink(){ return IS_NATIVE ? PUBLIC_URL : (location.origin + location.pathname); }

function genRoomCode(){
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for(let i=0;i<5;i++) s += chars[Math.floor(Math.random()*chars.length)];
  return s;
}
// say: where the message is shown; without it, the phone's own box
function fbReadyOrWarn(say = alert){
  if(window.__fbReady && window.FB && window.FB.uid) return true;
  if(window.__fbAuthError){
    say('ورود به سرور ناموفق بود. لطفاً اتصال اینترنت را بررسی کنید و صفحه را دوباره باز کنید.');
  } else {
    say('اتصال به سرور هنوز آماده نیست، چند ثانیه صبر کنید.');
  }
  return false;
}

function fbErrorText(err){
  const code = String((err && (err.code || err.message)) || '').toLowerCase();
  if(code.includes('permission')) return 'دسترسی به این اتاق مجاز نیست.';
  return 'خطا در ارتباط با سرور. لطفاً دوباره تلاش کنید.';
}

// Presence: when the connection drops, onDisconnect removes this player from
// the room, and the rules then refuse their writes. So on every reconnect we
// put the player back (same team) and re-arm the disconnect cleanup.
// ---- avatars shown to the other players in an online room ----
// A player record carries av = { l:[look indexes...], r:ring, e:emoji }. It comes from other
// phones, so it is clamped to the real part lists before it is drawn.
function myAvatarPayload(){
  try{
    const p = loadProfile(), keys = Object.keys(NBAvatar.DEFAULT_LOOK);
    return { l: keys.map(k => p.look[k] | 0), r: p.ring | 0, e: PIC_AV.has(p.avatar) ? '' : p.avatar || '' };      // the rooms take a short sign only: the others see the built face in place of a picture
  }catch(e){ return null; }
}
function avatarHtmlFor(av, name){
  try{
    if(av && typeof av.e === 'string' && av.e) return `<span class="pav"><span class="av-emoji"></span></span>`.replace('<span class="av-emoji"></span>', `<span class="av-emoji">${escHtml(av.e.slice(0, 4))}</span>`);
    if(av && Array.isArray(av.l)){
      const keys = Object.keys(NBAvatar.DEFAULT_LOOK), look = {};
      keys.forEach((k, i) => { const n = av.l[i] | 0, max = NBAvatar.LISTS[k].length; look[k] = n >= 0 && n < max ? n : 0; });
      const ring = NBAvatar.RING[(av.r | 0) >= 0 && (av.r | 0) < NBAvatar.RING.length ? av.r | 0 : 0][0];
      return `<span class="pav" style="border-color:${ring}">${NBAvatar.svg(look)}</span>`;
    }
  }catch(e){}
  const ch = Array.from(String(name || '؟'))[0] || '؟';
  return `<span class="pav pav--letter">${escHtml(ch)}</span>`;
}
// names of teams and players come from other phones and from saves: in markup they always go through this
function escHtml(t){ return String(t).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])); }

let presenceUnsub = null;
function armPresence(){
  if(presenceUnsub){ presenceUnsub(); presenceUnsub = null; }
  const connRef = window.FB.ref(window.FB.db, '.info/connected');
  presenceUnsub = window.FB.onValue(connRef, (snap) => {
    online.linked = snap.val() === true;
    rvNet(); qvNet();
    if(snap.val() !== true) return;
    if(!online.roomCode || !online.playerId) return;
    const meRef = window.FB.ref(window.FB.db, `rooms/${online.roomCode}/players/${online.playerId}`);
    window.FB.onDisconnect(meRef).remove();
    pubJson = null;   // the public listing is removed on disconnect; list it again
    window.FB.update(meRef, { name: online.playerName, teamId: online.lastTeamId || null, av: myAvatarPayload() })
      .catch(err => console.warn('presence restore failed', err));
  });
}

function genPlayerId(){
  return 'p_' + Math.random().toString(36).slice(2,10);
}

// A public room is listed in publicRooms so strangers can be matched into it: it starts with two
// teams, newcomers are put on the smaller one, and the game starts by itself once four have joined.
function onlineCreateRoom(playerName, opts){
  opts = opts || {};
  if(!fbReadyOrWarn(opts.say)) return Promise.resolve(false);
  const code = genRoomCode();
  const playerId = window.FB.uid;
  const s = opts.search;
  if(s && !s.live) return Promise.resolve(false);
  const pub = !!opts.public, mode = opts.mode === 'text' ? 'text' : 'voice';
  online.lastTeamId = pub ? 't1' : null;
  online.roomCode = code;
  online.playerId = playerId;
  online.playerName = playerName;
  online.isHost = true;
  pubJson = null;
  const roomData = {
    createdAt: srvNow(),
    hostId: playerId,
    phase: 'lobby',
    mode,
    roundSec: pub ? (mode === 'text' ? 120 : 90) : state.roundDuration,
    players: { [playerId]: { name: playerName, teamId: pub ? 't1' : null, av: myAvatarPayload() } },
    teams: {},
  };
  if(pub){
    roomData.public = true;
    roomData.packs = onlinePacks();
    roomData.mapId = selectedMapId();
    [1, 2].forEach(n => { roomData.teams['t' + n] = { name: 'تیم ' + n, color: TEAM_COLORS[n - 1], position: 0, score: 0, describerIdx: 0 }; });
  }
  const made = window.FB.set(window.FB.ref(window.FB.db, 'rooms/'+code), roomData);
  if(s) s.undo = () => window.FB.remove(window.FB.ref(window.FB.db, 'rooms/'+code));
  return made.then(() => {
    if(s){ if(!s.live) return false; s.undo = null; }
    rememberRoom();
    rememberSeenRoom(code);
    armPresence();
    subscribeRoom();
    state.screen = 'online-lobby';
    render();
    return true;
  }).catch(err => { if(s){ if(!s.live) return false; s.undo = null; } online.roomCode = null; (opts.say || alert)(fbErrorText(err)); return false; });
}

// the team with the fewest players (for strangers who join a public room)
function smallestTeamId(rv){
  const ids = Object.keys(rv.teams || {}).sort((x, y) => parseInt(x.slice(1), 10) - parseInt(y.slice(1), 10));
  if(!ids.length) return null;
  const cnt = {}; ids.forEach(id => { cnt[id] = 0; });
  Object.values(rv.players || {}).forEach(pl => { if(pl && cnt[pl.teamId] !== undefined) cnt[pl.teamId]++; });
  return ids.reduce((best, id) => cnt[id] < cnt[best] ? id : best, ids[0]);
}

// resolves true when we are in the room. opts.silent: no alerts (used while searching),
// opts.requireLobby / opts.maxPlayers: skip rooms that already started or are full.
// the host's room lock: only the players in the room when it was locked may come back in
function roomLockPayload(on){
  const r = online.room || {}, allowed = {};
  Object.keys(r.players || {}).forEach(pid => { allowed[pid] = true; });
  return on ? { locked: true, allowed } : { locked: false, allowed: null };
}
function setRoomLock(on){ if(online.isHost) window.FB.update(fbRoomRef(), roomLockPayload(on)); }

function onlineJoinRoom(code, playerName, restoreTeamId, opts){
  opts = opts || {};
  const say = opts.say || alert;
  if(!fbReadyOrWarn(opts.say)) return Promise.resolve(false);
  code = code.trim().toUpperCase();
  if(!code){ if(!opts.silent) say('کد اتاق رو وارد کن'); return Promise.resolve(false); }
  const roomRef = window.FB.ref(window.FB.db, 'rooms/'+code), s = opts.search;
  return window.FB.get(roomRef).then(snap => {
    if(s && !s.live) return false;
    if(!snap.exists()){ if(!opts.silent) say('اتاقی با این کد پیدا نشد'); return false; }
    const rv = snap.val() || {};
    if(opts.requireLobby && rv.phase !== 'lobby') return false;
    if(opts.maxPlayers && Object.keys(rv.players || {}).length >= opts.maxPlayers) return false;
    const playerId = window.FB.uid;
    if(rv.locked && !(rv.allowed && rv.allowed[playerId])){ if(!opts.silent) say('این اتاق قفل شده و بازیکن جدید نمی‌پذیره'); return false; }
    const teamId = restoreTeamId || (rv.public ? smallestTeamId(rv) : null);
    online.lastTeamId = teamId || null;
    online.roomCode = code;
    online.playerId = playerId;
    online.playerName = playerName;
    online.isHost = rv.hostId === playerId;
    pubJson = null;
    const seat = window.FB.ref(window.FB.db, `rooms/${code}/players/${playerId}`);
    const sat = window.FB.update(seat, {name: playerName, teamId: teamId || null, av: myAvatarPayload()});
    if(s) s.undo = () => window.FB.remove(seat);
    return sat.then(() => {
      if(s){ if(!s.live) return false; s.undo = null; }
      rememberRoom();
      rememberSeenRoom(code);
      armPresence();
      subscribeRoom();
      state.screen = 'online-lobby';
      render();
      return true;
    });
  }).catch(err => { if(s){ if(!s.live) return false; s.undo = null; } online.roomCode = null; if(!opts.silent) say(fbErrorText(err)); return false; });
}

// A search the player gives up: nothing may open afterwards, and a seat or a room already asked for is given back
// at once (writes reach the database in the order they were made, so this also undoes one still on its way).
function dropSearch(s){
  s.live = false;
  if(!s.undo) return;
  s.undo().catch(() => {}); s.undo = null;
  online.roomCode = null; online.playerId = null; online.isHost = false; online.lastTeamId = null;
}

// ---- public rooms: the list strangers are matched from ----
let pubJson = null;
function pubRef(){ return window.FB.ref(window.FB.db, 'publicRooms/' + online.roomCode); }
function syncPublicEntry(){
  const r = online.room;
  if(!r || !r.public || !online.isHost || !online.roomCode) return;
  if(r.phase !== 'lobby'){
    if(pubJson !== 'gone'){ pubJson = 'gone'; window.FB.remove(pubRef()).catch(() => {}); }
    return;
  }
  const me = (r.players && r.players[online.playerId]) || {};
  const e = { h: online.playerId, n: String(me.name || '').slice(0, 20), c: Object.keys(r.players || {}).length, m: r.mode === 'text' ? 'text' : 'voice', t: r.createdAt || srvNow() };
  const j = JSON.stringify(e);
  if(j === pubJson) return;
  pubJson = j;
  window.FB.set(pubRef(), e).catch(() => { pubJson = null; });
  window.FB.onDisconnect(pubRef()).remove();
}
let autoStartTimer = null;
function publicAutoStart(){
  const r = online.room;
  clearTimeout(autoStartTimer); autoStartTimer = null;
  if(!r || r.phase !== 'lobby') return;
  const teams = onlineTeamsArray().filter(t => t.memberIds.length > 0);
  const ready = Object.keys(r.players || {}).length >= 4 && teams.length >= 2;
  if(ready && !r.autoStartAt){ window.FB.update(fbRoomRef(), { autoStartAt: srvNow() + 20000 }); return; }
  if(!ready && r.autoStartAt){ window.FB.update(fbRoomRef(), { autoStartAt: null }); return; }
  if(ready && r.autoStartAt){
    autoStartTimer = setTimeout(() => {
      if(online.room && online.room.phase === 'lobby' && online.isHost) startOnlineGame();
    }, Math.max(0, r.autoStartAt - srvNow()) + 100);
  }
}
// If the host's phone drops out of the room, the player with the lowest id takes over
// (so a public room never ends up with nobody who can start it).
let hostGraceTimer = null, hostGraceFor = null;
function onlineHostDuties(){
  const r = online.room;
  if(!r || !r.players) return;
  online.isHost = r.hostId === online.playerId;
  if(r.hostId && !r.players[r.hostId]){
    // The host's phone dropped out (or is reloading): give it a few seconds to come back
    // before the player with the lowest id takes over.
    if(hostGraceFor !== r.hostId && Object.keys(r.players).sort()[0] === online.playerId){
      hostGraceFor = r.hostId;
      clearTimeout(hostGraceTimer);
      hostGraceTimer = setTimeout(() => {
        const cur = online.room;
        if(cur && cur.players && cur.hostId === hostGraceFor && !cur.players[cur.hostId] && Object.keys(cur.players).sort()[0] === online.playerId){
          window.FB.update(fbRoomRef(), { hostId: online.playerId });
        }
        hostGraceFor = null;
      }, 10000);
    }
  } else if(hostGraceFor){
    clearTimeout(hostGraceTimer); hostGraceFor = null;
  }
  if(online.isHost && r.public){ syncPublicEntry(); publicAutoStart(); }
}

function roomWithoutFeed(r){
  if(!r) return '';
  const c = Object.assign({}, r); delete c.feed;
  return JSON.stringify(c);
}
let roomUnsub = null;
function subscribeRoom(){
  if(roomUnsub){ roomUnsub(); roomUnsub = null; }
  const roomRef = window.FB.ref(window.FB.db, 'rooms/'+online.roomCode);
  roomUnsub = window.FB.onValue(roomRef, (snap) => {
    const prev = online.room;
    online.room = snap.val();
    if(!online.room){ return; }
    onlineHostDuties();
    ensureOnlineLocalCountdown();
    // a new chat message alone must not rebuild the screen (it would drop the keyboard)
    if(prev && state.screen === 'online-board' && online.room.mode === 'text' && roomWithoutFeed(prev) === roomWithoutFeed(online.room) && patchTextFeed()){
      onlineTextJudge();
      return;
    }
    const me = online.room.players && online.room.players[online.playerId];
    if(me && me.teamId && me.teamId !== online.lastTeamId){ online.lastTeamId = me.teamId; rememberRoom(); }
    else if(me && me.teamId) online.lastTeamId = me.teamId;
    if(online.room.phase === 'playing' && state.screen === 'online-lobby'){
      state.screen = 'online-board';
    }
    render();
    onlineTextJudge();
  });
}

// Lets a player who closed the app by accident get back into the same room.
function rememberRoom(){
  if(!online.roomCode) return;
  LS.set('room', { code: online.roomCode, name: online.playerName, teamId: online.lastTeamId || null, at: Date.now() });
  if(online.playerName) LS.set('name', online.playerName);
}
function savedRoom(){
  const r = LS.get('room', null);
  if(!r || !r.code || Date.now() - (r.at || 0) > 6 * 3600 * 1000) return null;
  return r;
}
function rejoinSavedRoom(say){
  const r = savedRoom();
  if(!r){ LS.del('room'); render(); return; }
  onlineJoinRoom(r.code, r.name, r.teamId, { say }).then(() => {
    // the room is gone: stop offering it
    if(state.screen !== 'online-lobby' && state.screen !== 'online-board'){ LS.del('room'); render(); }
  });
}

function onlineLeaveRoom(){
  LS.del('room');
  if(roomUnsub){ roomUnsub(); roomUnsub = null; }
  clearTimeout(autoStartTimer); autoStartTimer = null;
  if(online.isHost && online.room && online.room.public && online.roomCode){ window.FB.remove(pubRef()).catch(() => {}); }
  // the host leaving an otherwise empty room takes the room with it
  const alone = online.isHost && online.room && online.room.players && Object.keys(online.room.players).every(id => id === online.playerId);
  if(alone && online.roomCode){
    window.FB.remove(window.FB.ref(window.FB.db, `rooms/${online.roomCode}`)).catch(() => {});
  } else if(online.roomCode && online.playerId){
    window.FB.remove(window.FB.ref(window.FB.db, `rooms/${online.roomCode}/players/${online.playerId}`));
  }
  if(presenceUnsub){ presenceUnsub(); presenceUnsub = null; }
  online.roomCode = null; online.playerId = null; online.room = null; online.isHost = false; online.lastTeamId = null;
  state.screen = 'home';
  render();
}

let state = {
  screen: 'splash', // splash | welcome | home | setup | board | settings
  hasActiveGame: false,
  gameId: '', turnNo: 1, turnPhase: 'play', due: [],      // the local game's saved turn, see saveLocalGame
  showAbout: false,
  homeSheet: false,
  toast: null,
  roundDuration: 90,
  teams: [
    { id:1, name:'تیم ۱', color: TEAM_COLORS[0], icon: TEAM_ICONS[0], members:['بازیکن ۱','بازیکن ۲'], who:[['s','بازیکن ۱'],['s','بازیکن ۲']], position:0, score:0, describerIdx:0, timerOverride:null, mods:{} },
    { id:2, name:'تیم ۲', color: TEAM_COLORS[1], icon: TEAM_ICONS[1], members:['بازیکن ۳','بازیکن ۴'], who:[['s','بازیکن ۳'],['s','بازیکن ۴']], position:0, score:0, describerIdx:0, timerOverride:null, mods:{} },
  ],
  pausedTeams: null,        // the teams of the paused game, while state.teams already holds those of the next one
  trackLength: 60,
  obstacles: [2,7,12,17,22,27,31,35,39,43,47,51,55,58],
  twistActive: false,
  currentTeamIdx: 0,
  currentCard: null,
  timeLeft: 90,
  timerRunning: false,
  timerInterval: null,
  roundEnded: false,
  correctCount: 0,
  skipCount: 0,
  foulCount: 0,
  foulPending: false,
  streak: 0,
  viewerKey: null, // "teamIdx:memberIdx"
  actionMsg: null,
  actionPickActive: false,
  actionRevealedIdx: null,
  actionChosenCard: null,
  actionChosenIdx: null,
  actionEffectTarget: null,
  actionEffectNumber: null,
  wheelSpun: false,
  wheelDone: false,
  wheelAnimStarted: false,
  wheelTimer: null,
  wheelRotation: 0,
  wheelVel: 0,
  animating: false,
  mapFit: false,
  flashFeedback: null,
  lastRoundSummary: null,
  winner: null,
  wordSource: WORD_LIST.slice(),   // what the game draws from (the built-in list, or the player's own)
  deck: [],                         // words left in the current shuffle
};

// ---------------- BACKGROUND MUSIC ----------------
// one looped track; starts after the first tap (browsers block autoplay), pauses when the app is hidden
const bgm = { a: null, started: false, ducked: false };
function musicSync(){
  try{
    if(!bgm.a){
      bgm.a = new Audio('assets/music/fun.mp3');
      bgm.a.loop = true; bgm.a.preload = 'auto';
    }
    // menus: normal level; during a round: quiet so the timer and cards stay clear
    bgm.a.volume = (state.screen === 'board' || state.screen === 'online-board') ? 0.09 : 0.22;
    // no music on the splash and the welcome screen: it starts once the player is in the game
    const inIntro = state.screen === 'splash' || state.screen === 'welcome' || state.screen === 'onboard';
    if(prefs.music && bgm.started && !document.hidden && !bgm.ducked && !inIntro){ const p = bgm.a.play(); if(p && p.catch) p.catch(() => {}); }
    else bgm.a.pause();
  }catch(e){}
}
// load the track at launch so the first tap can start it at once
try{ bgm.a = new Audio('assets/music/fun.mp3'); bgm.a.loop = true; bgm.a.preload = 'auto'; bgm.a.load(); }catch(e){}
['pointerdown', 'touchstart', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if(!bgm.started){ bgm.started = true; musicSync(); } }, { passive: true }));
document.addEventListener('visibilitychange', musicSync);

// ---------------- SOUND EFFECTS (Web Audio, no external files) ----------------
function playTone(freq, duration, type, vol){
  if(!prefs.sound) return;
  try{
    const ctx = window.__audioCtx || (window.__audioCtx = new (window.AudioContext||window.webkitAudioContext)());
    if(ctx.state === 'suspended' && ctx.resume) ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.value = vol || 0.15;
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.stop(ctx.currentTime + duration);
  }catch(e){}
}
function sfxTap(){ haptic(6); playTone(640,0.04,'sine',0.045); }
function sfxCorrect(){ haptic(18); playTone(880,0.14,'sine',0.18); setTimeout(()=>playTone(1320,0.16,'sine',0.15),90); }
function sfxWrong(){ haptic([28,40,28]); playTone(180,0.25,'sawtooth',0.14); }
function sfxTick(){ playTone(1000,0.05,'square',0.05); }
function sfxWin(){ haptic([40,60,40,60,120]); [660,880,990,1320].forEach((f,i)=>setTimeout(()=>playTone(f,0.28,'triangle',0.18), i*140)); }
function sfxOpen(){ haptic(8); playTone(420,0.07,'sine',0.07); setTimeout(()=>playTone(640,0.1,'sine',0.07),55); }
function sfxClose(){ playTone(560,0.06,'sine',0.06); setTimeout(()=>playTone(380,0.09,'sine',0.06),50); }
function sfxSelect(){ haptic(8); playTone(780,0.05,'triangle',0.09); setTimeout(()=>playTone(1040,0.07,'triangle',0.08),45); }
// the game-won fanfare (own melody, made in code): the background music rests while it plays
function sfxVictory(){
  haptic([40,60,40,60,160]);
  if(prefs.music && bgm.a){ bgm.ducked = true; musicSync(); setTimeout(() => { bgm.ducked = false; musicSync(); }, 5200); }
  const mel = [[523,0],[659,160],[784,320],[1047,480],[784,800],[1047,960],[1319,1120],[1568,1500],[1319,1900],[1568,2100],[2093,2300]];
  mel.forEach(([f,t]) => setTimeout(() => playTone(f, t > 2200 ? 0.9 : 0.3, 'triangle', 0.17), t));
  [[262,0],[330,480],[392,960],[523,1500],[392,1900],[523,2300]].forEach(([f,t]) => setTimeout(() => playTone(f, t > 2200 ? 1.1 : 0.45, 'sine', 0.13), t));
  for(let i=0;i<14;i++) setTimeout(() => playTone(1800+Math.random()*1800, 0.05, 'sine', 0.05), 2300+i*110);
}
function sfxCheer(big){
  haptic(big ? [30,40,30,40,30,40,160] : [30,40,60]);
  const seq = big ? [523,659,784,1047,784,1047,1319] : [659,784,1047];
  seq.forEach((f,i)=>setTimeout(()=>playTone(f,0.22,'triangle',0.17), i*(big?110:130)));
  const n = big ? 14 : 7;            // little sparkles on top
  for(let i=0;i<n;i++) setTimeout(()=>playTone(1800+Math.random()*1800,0.05,'sine',0.05), 200+i*70+Math.random()*40);
}
function launchConfetti(host, big){
  if(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // a celebration of the shop with its own pieces (js/party.js); without its picture the plain paper falls
  const it = partyItem();
  if(it){
    const cv = document.createElement('canvas'), at = state.screen; cv.className = 'confetti'; host.appendChild(cv);
    NBParty.play(cv, it, { ms:4800, count:big ? 78 : 60, stay:() => state.screen === at, done:() => cv.remove(), failed(){ cv.remove(); if(state.screen === at) paperConfetti(host, big); } });
    return;
  }
  paperConfetti(host, big);
}
function partyItem(){
  if(!self.NBParty || !self.NB_SHOP) return null;
  const p = loadProfile(), it = p.confetti && SHOP_ITEMS.find(i => i.id === p.confetti);
  return it && it.atlas && p.owned.includes(it.id) ? it : null;
}
function paperConfetti(host, big){
  const cv = document.createElement('canvas');
  cv.className = 'confetti';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = window.innerWidth, H = window.innerHeight;
  cv.width = W*dpr; cv.height = H*dpr;
  host.appendChild(cv);
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  let cols = ['#FFD15C','#2ED3C6','#FF6B5E','#8FB8FF','#F6B88A','#FFFFFF','#B58CFF'];
  try{ const pf = loadProfile(); const it = SHOP_ITEMS.find(i => i.id === pf.confetti && pf.owned.includes(i.id)); if(it && Array.isArray(it.value)) cols = it.value; }catch(e){}
  const N = big ? 170 : 90, ps = [];
  for(let i=0;i<N;i++){
    const fromSide = i % 3 === 0;             // a third burst from the lower corners, the rest rain from the top
    const left = i % 2 === 0;
    ps.push(fromSide ? { x: left ? -10 : W+10, y: H*0.78, vx:(left?1:-1)*(3+Math.random()*7), vy:-(9+Math.random()*10) }
                     : { x: Math.random()*W, y: -20-Math.random()*H*0.5, vx:(Math.random()-.5)*3, vy:1.5+Math.random()*3 });
    Object.assign(ps[i], { w:6+Math.random()*7, h:9+Math.random()*9, r:Math.random()*6, vr:(Math.random()-.5)*.35,
      c:cols[i%cols.length], sw:Math.random()*6, ssw:.04+Math.random()*.06, round:Math.random()<.2 });
  }
  const t0 = performance.now(), dur = big ? 4800 : 3400;
  (function frame(now){
    const t = now - t0;
    g.clearRect(0,0,W,H);
    const fade = t > dur-900 ? Math.max(0,(dur-t)/900) : 1;
    ps.forEach(p=>{
      p.vy += .16; p.vx *= .995; p.vy = Math.min(p.vy, 6.5);
      p.x += p.vx + Math.sin(p.sw)*.8; p.y += p.vy; p.sw += p.ssw; p.r += p.vr;
      g.save(); g.globalAlpha = fade; g.translate(p.x,p.y); g.rotate(p.r);
      g.scale(1, Math.cos(p.sw*2.2));            // flutter: the sheet flips as it falls
      g.fillStyle = p.c;
      if(p.round){ g.beginPath(); g.arc(0,0,p.w/2,0,7); g.fill(); } else g.fillRect(-p.w/2,-p.h/2,p.w,p.h);
      g.restore();
    });
    if(t < dur && cv.isConnected) requestAnimationFrame(frame); else cv.remove();
  })(t0);
}
function celebrate(host, big){ sfxCheer(big); launchConfetti(host, big); }

function sfxHop(){ haptic(12); playTone(520,0.08,'square',0.12); setTimeout(()=>playTone(700,0.06,'square',0.08),50); }
function sfxCardReveal(){ haptic([15,50,30]); playTone(300,0.1,'triangle',0.12); setTimeout(()=>playTone(500,0.12,'triangle',0.14),80); setTimeout(()=>playTone(750,0.18,'triangle',0.16),160); }

function el(html){
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstChild;
}

function render(){
  if(state.screen === 'splash'){ state.screen = 'welcome'; welcomeIntro = true; }
  try {
    if(state.screen === 'home') sessionStorage.setItem('nbIntro', 'home');
    else if(state.screen === 'welcome' && sessionStorage.getItem('nbIntro') !== 'home') sessionStorage.setItem('nbIntro', 'welcome');
  } catch(e){}
  // an invite link to a «نخ‌چین» room opens that mode once the player reaches home
  if(state.screen === 'home' && state.ncPending) state.screen = 'nakhchin';
  if(state.screen === 'home' && state.wrPending){ state.screen = 'daily'; dl.choose = true; }
  if(window.__needsReload && state.screen === 'home'){ window.__needsReload = false; location.reload(); return; }
  if(self.nbUI) nbUI.moved(state.screen);      // a question belongs to the page it was asked on
  // the wheel owns the screen for the length of its spin — but never block
  // a navigation away from the board, or the UI would freeze for 4s
  if(state.wheelTimer && (state.screen === 'board' || state.screen === 'online-board')) return;
  if(rvSame() || qvSame() || nvSame() || dvSame() || emSame()) return;      // the open page of the room or its forms is brought up to date in place
  const app = document.getElementById('app');
  // a text field that is being typed in survives the rebuild (online chat, call link)
  const ae = document.activeElement;
  const keepKey = ae && ae.dataset && ae.dataset.keep ? ae.dataset.keep : null;
  const keepSel = keepKey ? [ae.selectionStart, ae.selectionEnd] : null;
  document.body.classList.toggle('home-mode', state.screen === 'home' || state.screen === 'welcome' || state.screen === 'onboard' || state.screen === 'splash');
  document.documentElement.classList.toggle('home-mode', state.screen === 'home' || state.screen === 'welcome' || state.screen === 'onboard' || state.screen === 'splash');
  if(state.screen !== 'home' && state.screen !== 'settings' && state.screen !== 'profile' && state.screen !== 'setup') document.body.classList.remove('hm-bg-on', 'st2b-bg');
  document.body.classList.toggle('stpb-mode', state.screen === 'setup');
  document.body.classList.toggle('su-mode', suOn());
  document.body.classList.toggle('tv-mode', tvOn());
  document.body.classList.toggle('sv-mode', svOn() || fvOn() || rvOn() || qvOn());
  document.body.classList.toggle('qv-mode', qvOn());
  document.body.classList.toggle('nv-mode', nvOn());
  document.body.classList.toggle('dv-mode', dvOn());
  document.body.classList.toggle('em-mode', emOn());
  document.body.classList.toggle('st2-mode', state.screen === 'settings' || state.screen === 'profile');
  document.body.classList.toggle('setup-mode', state.screen === 'setup' || state.screen === 'online-lobby' || state.screen === 'settings' || state.screen === 'profile' || state.screen === 'shop' || state.screen === 'friends' || state.screen === 'cards' || state.screen === 'tutorial' || state.screen === 'online-home' || state.screen === 'online-create' || state.screen === 'online-join' || state.screen === 'online-quick' || state.screen === 'daily' || state.screen === 'homo' || state.screen === 'nakhchin' || emOn());
  // only the redesigned board is guaranteed to fit; the online board still
  // uses the older, taller layout and must stay reachable
  const boardScreen = state.screen === 'board';
  document.body.classList.toggle('scroll-lock', boardScreen);
  document.documentElement.classList.toggle('scroll-lock', boardScreen);
  const playScreen = state.screen === 'board' || state.screen === 'online-board';
  document.body.classList.toggle('play-mode', playScreen);
  document.documentElement.classList.toggle('play-mode', playScreen);
  svHold(); fvHold();
  app.innerHTML = '';
  app.appendChild(renderBrand());
  if(state.screen === 'welcome'){
    app.appendChild(renderWelcome());
  } else if(state.screen === 'onboard'){
    app.appendChild(renderOnboard());
  } else if(state.screen === 'home'){
    app.appendChild(renderHome());
    requestAnimationFrame(() => { hmFit(); hmBgMount(); });
  } else if(state.screen === 'settings'){
    app.appendChild(renderSettings());
    requestAnimationFrame(hmBgMount);
  } else if(state.screen === 'profile'){
    app.appendChild(renderProfile());
    requestAnimationFrame(hmBgMount);
  } else if(state.screen === 'shop'){
    app.appendChild(svOn() ? svBuild() : renderShop());
  } else if(state.screen === 'friends'){
    app.appendChild(fvOn() ? fvBuild() : renderFriends());
  } else if(state.screen === 'cards'){
    app.appendChild(renderCards());
  } else if(state.screen === 'tutorial'){
    app.appendChild(renderTutorial());
  } else if(state.screen === 'setup'){
    app.appendChild(renderSetup());
    suMount(); tvMount();
    requestAnimationFrame(hmBgMount);
  } else if(state.screen === 'online-home'){
    app.appendChild(rvOn() ? rvBuild() : renderOnlineHome());
  } else if(state.screen === 'online-create'){
    app.appendChild(rvOn() ? rvBuild() : renderOnlineCreate());
  } else if(state.screen === 'online-join'){
    app.appendChild(rvOn() ? rvBuild() : renderOnlineJoin());
  } else if(state.screen === 'online-quick'){
    app.appendChild(qvOn() ? qvBuild() : renderOnlineQuick());
  } else if(state.screen === 'daily'){
    app.appendChild(renderDaily());
  } else if(state.screen === 'homo'){
    app.appendChild(renderHomo());
  } else if(state.screen === 'nakhchin'){
    app.appendChild(renderNakhchin());
  } else if(emOn()){
    app.appendChild(emBuild());
  } else if(state.screen === 'online-lobby'){
    app.appendChild(rvOn() ? rvBuild() : qvOn() ? qvBuild() : renderOnlineLobby());
  } else if(state.screen === 'online-board'){
    app.appendChild(renderOnlineBoard());
  } else {
    app.appendChild(renderBoard());
  }
  svMount(); fvMount(); rvMount(); qvMount(); nvMount(); dvMount();
  attachBackButton(app);
  playScreenEntrance(app);
  if(keepKey){
    const n = app.querySelector(`[data-keep="${keepKey}"]`);
    if(n && !n.disabled){
      n.focus({ preventScroll: true });
      try{ n.setSelectionRange(keepSel[0], keepSel[1]); }catch(e){}
    }
  }
}

// text fields whose content must outlive a rebuild of the screen
const drafts = {};
function keepInput(inp, key){
  inp.dataset.keep = key;
  inp.value = drafts[key] || '';
  inp.addEventListener('input', () => { drafts[key] = inp.value; });
  return inp;
}

function playScreenEntrance(app){
  if(lastRenderedScreen === state.screen) return false;
  if(lastRenderedScreen !== null && lastRenderedScreen !== undefined && state.screen !== 'board' && state.screen !== 'online-board') sfxOpen();
  lastRenderedScreen = state.screen;
  musicSync();
  app.classList.remove('screen-in');
  void app.offsetWidth;             // restart the entrance for the new screen
  app.classList.add('screen-in');
  // The class must not linger. Every later render builds fresh children, and
  // while it is still on they replay the entrance animation — which is what
  // made the screen flash on each tap.
  clearTimeout(screenInTimer);
  screenInTimer = setTimeout(() => app.classList.remove('screen-in'), 420);
  return true;
}

// ---------------- HOME SCREEN ----------------
let deferredInstall = null;
function isStandalone(){
  try { return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true; } catch(e){ return false; }
}
function isIOS(){ return /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream; }
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstall = e;
  if(state.screen === 'home') render();
});
window.addEventListener('appinstalled', () => { deferredInstall = null; LS.set('installDismissed', true); if(state.screen === 'home') render(); });

// One banner at a time on the home screen: first the rules, then the install hint.
// ---------------- FRIENDS ----------------
function loadFriends(){
  const f = LS.get('friends', []);
  return Array.isArray(f) ? f.filter(x => x && typeof x.name === 'string' && x.name.trim()).map(x => ({ name: x.name.slice(0, 14) })).slice(0, 30) : [];
}
function saveFriends(f){ LS.set('friends', f); if(typeof accountTouch === 'function') accountTouch(); }
const CARD_ICONS = ['⏱️','🕵️','🛡️','✨','⚡','🪬','🧿','🚫','🔒','👣','↩️'];

function renderFriends(){
  const friends = loadFriends();
  const wrap = el(`<div class="setup-page frn"></div>`);
  wrap.appendChild(el(`<div class="setup-head"><div class="setup-brand">دوستان</div></div>`));

  // ---- my friends first: that is what people come here to see ----
  const list = el(`<div class="team-card frn-list"><div class="frn-list__head"><h2 class="set-card__title">دوستان من</h2><span class="frn-count"></span></div><div class="frn-rows"></div></div>`);
  list.querySelector('.frn-count').textContent = `${faNum(friends.length)} از ۳۰`;
  const rows = list.querySelector('.frn-rows');
  if(!friends.length){
    rows.appendChild(el(`<div class="frn-empty"><span aria-hidden="true">👥</span><b>هنوز دوستی اضافه نکرده‌ای</b><small>نام دوستانت را بنویس تا موقع ساخت تیم با یک لمس اضافه‌شان کنی.</small></div>`));
  }
  friends.forEach((fr, i) => {
    const row = el(`<div class="frn-row"><span class="frn-row__av"></span><b class="frn-row__name"></b><button class="frn-row__x" aria-label="حذف"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6 L18 18 M18 6 L6 18"/></svg></button></div>`);
    row.querySelector('.frn-row__av').textContent = Array.from(fr.name)[0] || '؟';
    row.querySelector('.frn-row__name').textContent = fr.name;
    row.querySelector('.frn-row__x').addEventListener('click', () => { const f = loadFriends(); f.splice(i, 1); saveFriends(f); render(); });
    rows.appendChild(row);
  });
  wrap.appendChild(list);

  // ---- add: one row (avatar button, name, add) and a picker that opens on demand ----
  const add = el(`<div class="team-card frn-add">
    <h2 class="set-card__title">افزودن دوست</h2>
    <div class="frn-add__row">
      <input class="prof-name frn-name" id="frnName" type="text" maxlength="14" placeholder="نام دوست" autocomplete="off" />
      <button type="button" class="frn-add__btn">افزودن</button>
    </div>
    <p class="frn-hint">دوستان فقط روی همین گوشی ذخیره می‌شوند.</p>
  </div>`);
  const doAdd = () => {
    const inp = add.querySelector('#frnName'); const name = inp.value.trim();
    if(!name){ inp.focus(); return; }
    const f = loadFriends();
    if(f.some(x => x.name === name)){ toastHome('این دوست قبلاً هست'); return; }
    if(f.length >= 30){ toastHome('حداکثر ۳۰ دوست'); return; }
    f.push({ name }); saveFriends(f); render();
  };
  add.querySelector('.frn-add__btn').addEventListener('click', doAdd);
  add.querySelector('#frnName').addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); doAdd(); } });
  wrap.appendChild(add);

  // ---- invite: a compact card at the end ----
  const inv = el(`<div class="team-card frn-invite">
    <div class="frn-invite__txt"><h2 class="set-card__title">دوستانت را دعوت کن</h2><p>لینک بازی را بفرست. برای بازی هم‌زمان از راه دور، یکی اتاق آنلاین می‌سازد و کد را می‌فرستد.</p></div>
    <button class="hm-btn hm-btn--teal frn-share"><span class="hm-btn__gloss"></span><span class="hm-out hm-out--teal" data-text="فرستادن لینک بازی">فرستادن لینک بازی</span></button>
  </div>`);
  inv.querySelector('.frn-share').addEventListener('click', () => {
    const link = gameLink();
    const text = 'بیا «نخ بده» بازی کنیم! بازی حدس کلمات گروهی:';
    if(navigator.share){ navigator.share({ title: 'نخ بده', text, url: link }).catch(() => {}); }
    else if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text + '\n' + link).then(() => toastHome('لینک کپی شد')).catch(() => {}); }
    else toastHome(link);
  });
  wrap.appendChild(inv);
  return wrap;
}

// ---------------- CARDS ----------------
function renderCards(){
  const seen = LS.get('seenCards', {}) || {};
  const got = ACTION_CARDS.filter((_, i) => seen[i] > 0).length;
  const wrap = el(`<div class="setup-page crd"></div>`);
  wrap.appendChild(el(`<div class="setup-head"><div class="setup-brand">کارت‌ها</div></div>`));
  wrap.appendChild(el(`<div class="team-card crd-top">
    <div class="crd-top__num"><b>${faNum(got)}</b><span>از ${faNum(ACTION_CARDS.length)}</span></div>
    <div class="crd-top__txt"><h2 class="set-card__title">کارت‌های اکشن</h2><p>وقتی تیمی روی خانه‌ی ویژه می‌افتد، یکی از این کارت‌ها برایش درمی‌آید. هر کارتی که اولین بار ببینی در مجموعه‌ات باز می‌شود.</p></div>
    <div class="crd-bar"><i style="width:${Math.round(got * 100 / ACTION_CARDS.length)}%"></i></div>
  </div>`));
  const grid = el(`<div class="crd-grid"></div>`);
  ACTION_CARDS.forEach((c, i) => {
    const n = seen[i] | 0;
    const cell = el(`<div class="crd-card ${n ? 'is-got' : ''}"><span class="crd-card__ico"></span><b class="crd-card__t"></b><p class="crd-card__d"></p><i class="crd-card__n"></i></div>`);
    cell.querySelector('.crd-card__ico').textContent = n ? CARD_ICONS[i % CARD_ICONS.length] : '❔';
    cell.querySelector('.crd-card__t').textContent = n ? c.title : 'کارت ناشناخته';
    cell.querySelector('.crd-card__d').textContent = n ? c.instruction : 'روی یک خانه‌ی ویژه بیفت تا این کارت را ببینی.';
    cell.querySelector('.crd-card__n').textContent = n ? `${faNum(n)} بار دیده‌ای` : '';
    grid.appendChild(cell);
  });
  wrap.appendChild(grid);
  wrap.appendChild(el(`<div class="team-card set-card"><h2 class="set-card__title">کارت‌های کلمه</h2>
    <div class="set-stats"><div class="set-stat"><b>${faNum(state.wordSource.length)}</b><span>کلمه در بازی</span></div>
    <div class="set-stat"><b>${faNum(loadProfile().stats.correct)}</b><span>درست گفته‌ای</span></div></div></div>`));
  return wrap;
}

// ---------------- SHOP ----------------
// Coins are earned by playing (no real money). Items are cosmetic only.
const SHOP_ITEMS = [
  { id:'av_lion',   kind:'avatar',   name:'شیر',          value:'🦁', price:0,   free:true },
  { id:'av_crown',  kind:'avatar',   name:'تاج',          value:'👑', price:60 },
  { id:'av_falcon', kind:'avatar',   name:'طاووس',        value:'🦚', price:60 },
  { id:'av_sun',    kind:'avatar',   name:'خورشید',       value:'☀️', price:80 },
  { id:'av_cat',    kind:'avatar',   name:'گربه‌ی ایرانی', value:'🐈', price:80 },
  { id:'av_dragon', kind:'avatar',   name:'سیمرغ',        value:'🐉', price:140 },
  { id:'fr_teal',   kind:'frame',    name:'قاب فیروزه‌ای', value:'#2ED3C6', price:70 },
  { id:'fr_ruby',   kind:'frame',    name:'قاب یاقوتی',   value:'#FF4D5E', price:70 },
  { id:'fr_violet', kind:'frame',    name:'قاب ارغوانی',  value:'#B58CFF', price:90 },
  { id:'fr_gold',   kind:'frame',    name:'قاب زرین',     value:'#FFD15C', price:120 },
  { id:'cf_persian',kind:'confetti', name:'جشن ایرانی',   value:['#2ED3C6','#1D6FB8','#FFD15C','#FFF6E3','#0FA3B1'], price:100 },
  { id:'cf_rose',   kind:'confetti', name:'جشن گل سرخ',   value:['#FF4D5E','#FF8FA3','#FFD15C','#FFF6E3','#C23B33'], price:100 },
  { id:'cf_night',  kind:'confetti', name:'جشن شبانه',    value:['#FFFFFF','#B8C7FF','#8FB8FF','#FFD15C','#B58CFF'], price:130 },
  { id:'sc_arch',   kind:'scene', name:'طاق فیروزه‌ای', value:'arch',   price:0,   free:true },
  { id:'sc_fill',   kind:'scene', name:'تایمر بزرگ', value:'fill',  price:0,   free:true },
  { id:'sc_ring',   kind:'scene', name:'حلقه‌ی زمان',  value:'ring',    price:0,   free:true },
  { id:'sc_classic',kind:'scene', name:'کارت کلاسیک',  value:'classic', price:0,   free:true },
  { id:'sc_carpet', kind:'scene', name:'فرش ایرانی',   value:'carpet',  price:80 },
  { id:'sc_tile',   kind:'scene', name:'کاشی هشت‌پر',  value:'tile',    price:100 },
  { id:'sc_poster', kind:'scene', name:'پوستر',        value:'poster',  price:90 },
  { id:'sc_sunset', kind:'scene', name:'غروب خلیج',    value:'sunset',  price:110 },
  { id:'sc_ribbon', kind:'scene', name:'روبان طلایی',  value:'ribbon',  price:100 },
  { id:'sc_stack',  kind:'scene', name:'دسته‌ی کارت',  value:'stack',   price:90 },
  { id:'sc_spot',   kind:'scene', name:'نور صحنه',     value:'spot',    price:120 },
  { id:'sc_neon',   kind:'scene', name:'نئون شبانه',   value:'neon',    price:130 },
  { id:'sc_yarn',   kind:'scene', name:'کلاف نخ',      value:'yarn',    price:140 },
];
// SHOP-168 (js/shopdata.js): the new modes and wheels join the lists of the game, everything new goes to the shop
if(self.NB_SHOP){
  WORD_PACKS.push(...NB_SHOP.packs);
  NBWheel.SKINS.push(...NB_SHOP.items.filter(i => i.kind === 'wheel').map(i => ({ ...i, key:'pic', ptr:'#ffd54a' })));
  SHOP_ITEMS.push(...NB_SHOP.items.filter(i => i.kind !== 'wheel'));
}
const PIC_AV = new Map(SHOP_ITEMS.filter(i => i.kind === 'avatar' && i.fresh).map(i => [i.value, i]));      // avatars that are a picture
WORD_PACKS.forEach(p => SHOP_ITEMS.push(p.fresh ? { ...p, value:p.id } : { id:'pk_' + p.id, kind:'pack', name:p.name, value:p.id, price:p.price, free:!!p.free }));
NBWheel.SKINS.forEach(s => SHOP_ITEMS.push(s.fresh ? s : { id:s.id, kind:'wheel', name:s.name, value:s.id, price:s.price, free:!!s.free }));
MAPS.forEach(m => SHOP_ITEMS.push({ id:'mp_' + m.id, kind:'map', name:m.name, value:m.id, price:m.price, free:!!m.free }));
const SHOP_TABS = [['pack','پک کلمه'],['map','نقشه'],['avatar','آواتار'],['frame','قاب'],['confetti','کاغذ رنگی'],['scene','صحنه‌ی کلمه'],['wheel','گردونه']].filter(t => t[0] !== 'map' || MAPS.length > 1);

// ---- word packs the player can use (free ones plus the bought ones) ----
function packOwned(id){
  const it = SHOP_ITEMS.find(i => i.kind === 'pack' && i.value === id);
  return !!it && (it.free || loadProfile().owned.includes(it.id));
}
function selectedPacks(){
  const saved = LS.get('packs', null);
  const ids = (Array.isArray(saved) ? saved : DEFAULT_PACKS).filter(id => WORD_PACKS.some(p => p.id === id) && packOwned(id));
  return ids.length ? ids : DEFAULT_PACKS.slice();
}
// online every phone builds the same deck from the names of the modes, and an older version does not know the new ones:
// a room only gets the modes that every version has
const packIsLocal = id => WORD_PACKS.some(p => p.id === id && p.fresh);
function onlinePacks(){ const ids = selectedPacks().filter(id => !packIsLocal(id)); return ids.length ? ids : DEFAULT_PACKS.slice(); }
// the choice of a room is also the next choice of the local game, as before; the local modes chosen there stay chosen
function savePacks(ids, local){ LS.set('packs', local ? ids : ids.concat(selectedPacks().filter(packIsLocal))); }
// ---- boards (maps) the player can use ----
function mapOwned(id){
  const m = MAPS.find(x => x.id === id);
  return !!m && (m.free || loadProfile().owned.includes('mp_' + id));
}
function selectedMapId(){
  const id = LS.get('mapId', 'iran');
  return MAPS.some(m => m.id === id) && mapOwned(id) ? id : 'iran';
}
// chips for choosing a board; locked ones send the player to the shop
function buildMapPicker(selectedId, onPick, opts){
  opts = opts || {};
  const box = el(`<div class="pk-pick"></div>`);
  const grid = el(`<div class="pk-grid mp-grid"></div>`);
  MAPS.filter(m => mapOwned(m.id)).forEach(m => {
    const owned = true, on = selectedId === m.id;
    const b = el(`<button type="button" class="pk-chip mp-chip ${on ? 'is-on' : ''} ${owned ? '' : 'is-locked'}" aria-pressed="${on}"><span class="pk-chip__ico" aria-hidden="true"></span><span class="pk-chip__name"></span><small></small></button>`);
    b.querySelector('.pk-chip__ico').textContent = owned ? '🗺️' : '🔒';
    b.querySelector('.pk-chip__name').textContent = m.name;
    b.querySelector('small').textContent = owned ? m.blurb : `${faNum(m.price)} سکه`;
    b.addEventListener('click', () => {
      if(opts.readOnly) return;
      LS.set('mapId', m.id); setActiveMap(m.id);
      onPick(m.id);
    });
    grid.appendChild(b);
  });
  box.appendChild(grid);
  if(!opts.readOnly && MAPS.some(m => !mapOwned(m.id))) box.appendChild(buildMoreBtn('+ نقشه‌های بیشتر', 'map'));
  return box;
}
// a button from a picker to the shop tab with the items not bought yet; back from the shop returns here
function buildMoreBtn(label, tab){
  const b = el(`<button type="button" class="pk-more"></button>`);
  b.textContent = label;
  b.addEventListener('click', () => openShopFrom(tab));
  return b;
}
function openShopFrom(tab){
  state.shopReturn = state.screen; shopTab = tab; state.screen = 'shop'; render();
}
function packWordCount(p){ return (p.words || WORD_LIST).length; }

// ---- design 2 («رو در رو») builders for the setup steps ----
// the VS badge with Nakhi as the referee, between the first two teams
function buildVsBadge(){
  return el(`<div class="vs-badge" aria-hidden="true"><img class="vs-badge__nk" src="assets/mascot.webp" alt="" decoding="async"><span class="vs-badge__vs">VS</span></div>`);
}
// the modes as swipeable cards, each with an in/out toggle; the chosen ones are listed below with Nakhi
// a swipeable row of cards (right-to-left, snap); the middle one is "current", tapping a side card brings it there
function snapCarousel(track, cards, startIdx, dots, onCentre){
  let idx = startIdx;
  const paint = () => {
    const r = track.getBoundingClientRect(), mid = r.left + r.width / 2;
    let best = 0, bestD = 1e9;
    cards.forEach((c, i) => {
      const cr = c.getBoundingClientRect(), d = (cr.left + cr.width / 2 - mid) / cr.width, k = Math.min(1, Math.abs(d));
      c.style.transform = `scale(${1 - .16 * k}) rotate(${Math.max(-1, Math.min(1, d)) * 6}deg)`;
      c.style.opacity = String(1 - .35 * k);
      if(Math.abs(d) < bestD){ bestD = Math.abs(d); best = i; }
    });
    if(best !== idx){ idx = best; if(onCentre) onCentre(idx); }
    if(dots) dots.querySelectorAll('i').forEach((d, i) => d.classList.toggle('is-on', i === idx));
  };
  const centre = (i, smooth) => {
    const c = cards[i];
    track.scrollTo({ left: track.scrollLeft + (c.getBoundingClientRect().left + c.offsetWidth / 2) - (track.getBoundingClientRect().left + track.clientWidth / 2), behavior: smooth ? 'smooth' : 'auto' });
  };
  cards.forEach((c, i) => { track.prepend(c); c.addEventListener('click', (e) => { if(i !== idx){ e.stopPropagation(); e.preventDefault(); centre(i, true); } }, true); });
  let raf = 0;
  track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); }, { passive: true });
  requestAnimationFrame(() => { centre(startIdx, false); paint(); });
  return { centre, current: () => idx };
}
const DICE_SVG = '<svg viewBox="0 0 24 24" width="54" height="54" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.4" fill="currentColor"/></svg>';
// Nakhi asks the step's question
function buildNakhiAsk(q){
  const b = el(`<div class="nk-ask"><img class="nk-ask__nk" src="assets/mascot.webp" alt="" aria-hidden="true" decoding="async"><div class="nk-ask__bub"></div></div>`);
  b.querySelector('.nk-ask__bub').textContent = q;
  return b;
}
// LOCAL-SETUP-B: handmade pictures for the modes (in place of the emoji on a portrait phone); the emoji comes back if a picture fails to load
const MODE_ART_IDS = ['general','proverbs','idioms','food','places','figures','movies','sports','animals','nowruz','yalda','kids','random','more'];
const MODE_ART = Object.fromEntries(MODE_ART_IDS.map(id => [id, `assets/persian/icons/modes/${id}.webp`]).concat(self.NB_SHOP ? NB_SHOP.packs.map(p => [p.id, p.art]) : []));
// the modes: all at once as tiles in two columns — «random» first, the player's modes, «more modes» last
function buildPackCarousel(selected, onToggle, opts){
  const local = !!(opts && opts.local);
  const box = el(`<div class="tg-box${local ? ' tg-box--modes' : ''}"></div>`);
  const ask = buildNakhiAsk('با چه کلمه‌هایی بازی کنیم؟');
  // LOCAL-SETUP-B: on a portrait phone the local setup shows Nakhi B and gold drawn icons (CSS swaps them); the online lobby keeps the old ones
  if(local){
    const nkB = el(`<img class="nk-ask__nkb" src="${NAKHI_B}" alt="" aria-hidden="true" decoding="async" width="350" height="412">`);
    nkB.addEventListener('error', () => { ask.classList.add('is-nkb-off'); nkB.remove(); });
    ask.insertBefore(nkB, ask.firstChild);
  }
  box.appendChild(ask);
  const grid = el(`<div class="tg-grid"></div>`);
  const packs = WORD_PACKS.filter(p => packOwned(p.id) && (local || !p.fresh));
  const tile = (cls, ico, name, sub, label, gold) => {
    const b = el(`<button type="button" class="tg-tile ${cls}"><span class="tg-tile__ico" aria-hidden="true"></span><span class="tg-tile__t"></span>${sub ? '<small></small>' : ''}</button>`);
    const ic = b.querySelector('.tg-tile__ico'); if(ico.startsWith('<')) ic.innerHTML = ico; else ic.textContent = ico;
    if(local && gold){ const gi = el(`<span class="tg-tile__gi" aria-hidden="true"><img src="${gold}" alt="" width="64" height="64" decoding="async"></span>`); gi.firstChild.addEventListener('error', () => gi.remove()); ic.after(gi); }
    if(local) b.insertAdjacentHTML('beforeend', '<i class="tg-tile__mk" aria-hidden="true"></i>');
    b.querySelector('.tg-tile__t').textContent = name;
    if(sub) b.querySelector('small').textContent = sub;
    if(label) b.setAttribute('aria-label', label);
    grid.appendChild(b); return b;
  };
  if(packs.length > 1){
    tile('tg-tile--rnd', '🎲', 'تصادفی', 'یک یا دو مود', '', MODE_ART.random).addEventListener('click', () => {
      let ids;
      do {
        const pool = packs.map(p => p.id).sort(() => Math.random() - .5);
        ids = pool.slice(0, Math.random() < .5 ? 1 : 2);
      } while(ids.length === selected.length && ids.every(x => selected.includes(x)));
      savePacks(ids, local); sfxSelect(); onToggle(ids);
    });
  }
  packs.forEach(p => {
    const on = selected.includes(p.id);
    const b = tile(on ? 'is-on' : '', p.icon, p.name, `${faNum(packWordCount(p))} ${p.id === 'proverbs' ? 'ضرب‌المثل' : 'کلمه'}`, '', MODE_ART[p.id] || '');
    b.setAttribute('aria-pressed', String(on));
    b.addEventListener('click', () => {
      const ids = on ? selected.filter(x => x !== p.id) : selected.concat(p.id);
      if(!ids.length){ toastHome('حداقل یک مود باید انتخاب باشد'); return; }
      savePacks(ids, local); sfxSelect(); onToggle(ids);
    });
  });
  if(WORD_PACKS.some(p => !packOwned(p.id))) tile('tg-tile--more', '🛍️', 'مودهای بیشتر', '', '', MODE_ART.more).addEventListener('click', () => openShopFrom('pack'));
  box.appendChild(grid);
  return box;
}
// LOCAL-SETUP-C: the handmade «random» / «more» pictures of step 2 on the map tiles too; the emoji comes back if a picture fails to load
function mapArt(tile, src){
  const ic = tile.querySelector('.tg-tile__ico');
  const gi = el(`<span class="tg-tile__gi" aria-hidden="true"><img src="${src}" alt="" width="64" height="64" decoding="async"></span>`);
  gi.firstChild.addEventListener('error', () => gi.remove()); ic.after(gi);
}
// the maps: postcards in two columns — «random» first, the player's maps, «more maps» last
function buildMapViewer(selectedId, onPick, opts){
  const local = !!(opts && opts.local);
  const box = el(`<div class="tg-box${local ? ' tg-box--maps' : ''}"></div>`);
  const ask = buildNakhiAsk('سفر به کدوم شهر؟');
  // LOCAL-SETUP-C: on a portrait phone the local setup shows Nakhi B, the map pictures framed with their name and route below, and a ring/tick like step 2 (CSS swaps them); the online lobby keeps the old look
  if(local){
    const nkB = el(`<img class="nk-ask__nkb" src="${NAKHI_B}" alt="" aria-hidden="true" decoding="async" width="350" height="412">`);
    nkB.addEventListener('error', () => { ask.classList.add('is-nkb-off'); nkB.remove(); });
    ask.insertBefore(nkB, ask.firstChild);
  }
  box.appendChild(ask);
  const grid = el(`<div class="tg-grid tg-grid--maps"></div>`);
  const maps = MAPS.filter(m => mapOwned(m.id));
  const pick = (id) => { LS.set('mapId', id); setActiveMap(id); sfxSelect(); onPick(id); };
  if(maps.length > 1){
    const r = el(`<button type="button" class="tg-tile tg-tile--rnd"><span class="tg-tile__ico" aria-hidden="true">🎲</span><span class="tg-tile__t">تصادفی</span><small>یکی از شهرهای تو</small></button>`);
    if(local) mapArt(r, MODE_ART.random);
    r.addEventListener('click', () => { const others = maps.filter(x => x.id !== selectedId); pick(others[Math.floor(Math.random() * others.length)].id); });
    grid.appendChild(r);
  }
  maps.forEach(m => {
    const on = m.id === selectedId;
    const b = el(`<button type="button" class="tg-card ${on ? 'is-on' : ''}" aria-pressed="${on}"><img alt="" decoding="async" loading="lazy"><span class="tg-card__t"></span></button>`);
    b.querySelector('img').src = (local && MAP_PHONE.matches && m.cells && m.cells.hero) || m.hero || m.preview || m.lite;
    b.querySelector('.tg-card__t').textContent = m.name;
    if(local){ const bl = el(`<small class="tg-card__b" aria-hidden="true"></small>`); bl.textContent = m.blurb; b.appendChild(bl); b.insertAdjacentHTML('beforeend', '<i class="tg-tile__mk" aria-hidden="true"></i>'); }
    b.setAttribute('aria-label', m.name + ' — ' + m.blurb);
    b.addEventListener('click', () => { if(!on) pick(m.id); });
    grid.appendChild(b);
  });
  if(MAPS.some(x => !mapOwned(x.id))){
    const mo = el(`<button type="button" class="tg-tile tg-tile--more"><span class="tg-tile__ico" aria-hidden="true">🗺️</span><span class="tg-tile__t">شهرهای بیشتر</span></button>`);
    if(local) mapArt(mo, MODE_ART.more);
    mo.addEventListener('click', () => openShopFrom('map'));
    grid.appendChild(mo);
  }
  box.appendChild(grid);
  return box;
}
// A row of pack chips. selected = ids; onToggle(newIds). Locked packs send the player to the shop.
function buildPackPicker(selected, onToggle, opts){
  opts = opts || {};
  const box = el(`<div class="pk-pick"></div>`);
  const total = wordsForPacks(selected).length;
  const grid = el(`<div class="pk-grid"></div>`);
  WORD_PACKS.filter(p => packOwned(p.id) && !p.fresh).forEach(p => {      // only the online rooms use this picker
    const owned = true, on = selected.includes(p.id);
    const b = el(`<button type="button" class="pk-chip ${on ? 'is-on' : ''} ${owned ? '' : 'is-locked'}" aria-pressed="${on}"><span class="pk-chip__ico" aria-hidden="true"></span><span class="pk-chip__name"></span><small></small>${packIsFresh(p) ? '<i class="pk-new">تازه</i>' : ''}</button>`);
    b.querySelector('.pk-chip__ico').textContent = owned ? p.icon : '🔒';
    b.querySelector('.pk-chip__name').textContent = p.name;
    b.querySelector('small').textContent = owned ? `${faNum(packWordCount(p))} کلمه` : `${faNum(p.price)} سکه`;
    b.addEventListener('click', () => {
      if(opts.readOnly) return;
      let ids = on ? selected.filter(x => x !== p.id) : selected.concat(p.id);
      if(!ids.length){ toastHome('حداقل یک پک باید انتخاب باشد'); return; }
      savePacks(ids);
      onToggle(ids);
    });
    grid.appendChild(b);
  });
  box.appendChild(grid);
  box.appendChild(el(`<small class="pk-total">${faNum(total)} کلمه در بازی</small>`));
  if(!opts.readOnly && WORD_PACKS.some(p => !packOwned(p.id))) box.appendChild(buildMoreBtn('+ مودهای بیشتر', 'pack'));
  return box;
}
function coinsForRound(correct, moved, newCity){
  return correct * 2 + (correct >= 5 ? 5 : 0) + (newCity ? 15 : 0) + (moved >= 5 ? 3 : 0);
}
const COINS_PER_GAME = 30;

// ---------------- PROFILE ----------------
const AVATARS = ['🦁','🦅','🐎','🐪','🌹','🏺','⭐','🔥','🌙','🕊️','🏔️','🎯'];
const PROFILE_BADGES = [
  ['🎬','اولین راند',      p => p.stats.rounds >= 1],
  ['📚','۵۰ کلمه‌ی درست',  p => p.stats.correct >= 50],
  ['💯','۲۰۰ کلمه‌ی درست', p => p.stats.correct >= 200],
  ['⚡','راند ۸ کلمه‌ای',   p => p.stats.best >= 8],
  ['🏁','اولین بازی کامل', p => p.stats.games >= 1],
  ['🧭','۱۰ بازی کامل',    p => p.stats.games >= 10],
];
function keepIds(p){ return [...new Set([].concat(Array.isArray(p.owned) ? p.owned : [], Array.isArray(p.keep) ? p.keep : []))].filter(id => typeof id === 'string' && id.length <= 24 && !SHOP_ITEMS.some(i => i.id === id) && !(self.NB_SHOP && NB_SHOP.isMark(id))).slice(0, 40); }
// Receipts of the local game's coins: { game id: last turn paid }. They sit in the profile so that one write
// stores the coins and their receipt together; only the newest few games are kept.
const PAID_GAMES = 4, WON_TURN = 1e6;      // the end-of-game prize closes the game: nothing after it is paid
function paidTurns(o){
  const out = {};
  if(o && typeof o === 'object') Object.keys(o).filter(k => /^[gL][a-z0-9]{1,14}$/.test(k) && Number.isInteger(o[k]) && o[k] > 0).slice(-PAID_GAMES).forEach(k => { out[k] = o[k]; });
  return out;
}
function loadProfile(){
  const p = LS.get('profile', null) || {};
  // the old default scene was saved into every profile; move those players to the new default once
  if(p.scene === 'sc_ring' && !LS.get('sceneFill', false)){ p.scene = 'sc_fill'; LS.set('sceneFill', true); LS.set('profile', p); }
  // the default scene changed: once, players on the old default move to the new one (the old one stays free in the shop)
  // (the mark travels with the profile too, so a second phone never overrides a later choice)
  if(p.scene === 'sc_fill' && !p.sceneV && !LS.get('sceneArch', false)){ p.scene = 'sc_arch'; p.sceneV = 2; LS.set('profile', p); }
  if(!LS.get('sceneArch', false)) LS.set('sceneArch', true);
  const s = p.stats || {};
  // the things of SHOP-168 are stored as short marks (see js/shopdata.js)
  let owned = [].concat(Array.isArray(p.owned) ? p.owned : [], Array.isArray(p.keep) ? p.keep : []);
  if(self.NB_SHOP) owned = NB_SHOP.unfold(owned);
  owned = [...new Set(owned)].filter(id => SHOP_ITEMS.some(i => i.id === id));
  return {
    sceneV: 2,
    paid: paidTurns(p.paid),
    keep: keepIds(p),      // purchases this version does not know: kept in the profile, never treated as owned
    name: typeof p.name === 'string' ? p.name.slice(0, 14) : '',
    avatar: (AVATARS.includes(p.avatar) || SHOP_ITEMS.some(i => i.kind === 'avatar' && i.value === p.avatar)) ? p.avatar : '',
    photo: validPhoto(p.photo) ? p.photo : '',
    coins: p.coins === undefined ? 50 : Math.max(0, p.coins|0),       // a welcome gift of 50 for new players
    owned,
    frame: typeof p.frame === 'string' ? p.frame : '',
    confetti: typeof p.confetti === 'string' ? p.confetti : '',
    scene: sceneIdOf({ scene: p.scene, owned }),
    wheel: wheelIdOf({ wheel: p.wheel, owned }),
    stats: { games: s.games|0, rounds: s.rounds|0, correct: s.correct|0, skip: s.skip|0, best: s.best|0, cells: s.cells|0 },
    ...sanitizeLook(p)
  };
}

// ---- built avatars (see js/avatar.js) ----
// look = indexes into the part lists; cover/ring pick the banner and the circle colour;
// parts = locked pieces the player has bought, as 'kind:index'.
function partPrice(kind, i){ return (NBAvatar.PRICES[kind] || {})[i] || 0; }
function sanitizeLook(p){
  const L = NBAvatar.LISTS, src = (p.look && typeof p.look === 'object') ? p.look : {};
  const parts = Array.isArray(p.parts) ? p.parts.filter(x => typeof x === 'string') : [];
  const fix = (kind, v, dflt) => {
    const n = Number.isInteger(v) && v >= 0 && v < L[kind].length ? v : dflt;
    return partPrice(kind, n) && !parts.includes(kind + ':' + n) ? 0 : n;
  };
  const look = {};
  Object.keys(NBAvatar.DEFAULT_LOOK).forEach(k => { look[k] = fix(k, src[k], NBAvatar.DEFAULT_LOOK[k]); });
  return { look, cover: fix('cover', p.cover, 0), ring: fix('ring', p.ring, 0), parts };
}
function ringColor(p){
  const it = SHOP_ITEMS.find(i => i.id === p.frame && p.owned.includes(i.id));
  return it && !it.art ? it.value : NBAvatar.RING[p.ring][0];
}
// a frame of the shop that is a picture around the face
function picFrame(p){ return SHOP_ITEMS.find(i => i.id === p.frame && i.kind === 'frame' && i.art && p.owned.includes(i.id)) || null; }
// the player's own photo: a small square JPEG kept in the profile (on this phone and in their own account only)
const PHOTO_MAX = 60000;
function validPhoto(v){ return typeof v === 'string' && v.length < PHOTO_MAX && (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v) || /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\/[A-Za-z0-9._~\/=?&%-]{1,400}$/.test(v)); }
function photoFromFile(file){
  return new Promise((resolve, reject) => {
    if(!file || !/^image\//.test(file.type)){ reject(new Error('type')); return; }
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      // centre square crop, 192 x 192
      const n = Math.min(img.naturalWidth, img.naturalHeight), S = 192, c = document.createElement('canvas');
      c.width = c.height = S;
      c.getContext('2d').drawImage(img, (img.naturalWidth - n) / 2, (img.naturalHeight - n) / 2, n, n, 0, 0, S, S);
      URL.revokeObjectURL(url);
      let q = .85, out = c.toDataURL('image/jpeg', q);
      while(out.length >= PHOTO_MAX && q > .4){ q -= .1; out = c.toDataURL('image/jpeg', q); }
      validPhoto(out) ? resolve(out) : reject(new Error('size'));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('load')); };
    img.src = url;
  });
}
function avatarFace(p){
  if(p.photo) return `<img class="av-photo" src="${p.photo}" alt="">`;
  if(PIC_AV.has(p.avatar)) return `<img class="av-pic" src="${PIC_AV.get(p.avatar).art}" alt="">`;
  return p.avatar ? `<span class="av-emoji">${p.avatar}</span>` : NBAvatar.svg(p.look);
}
function avatarMarkup(p){ const f = picFrame(p); return f ? `<span class="av-fr"><span class="av-fr__f">${avatarFace(p)}</span><img src="${f.art}" alt=""></span>` : avatarFace(p); }
function sceneIdOf(p){
  const it = SHOP_ITEMS.find(i => i.kind === 'scene' && i.id === p.scene);
  const owned = Array.isArray(p.owned) && it && p.owned.includes(it.id);
  return it && (it.free || owned) ? it.id : 'sc_arch';
}
function wheelIdOf(p){
  const it = SHOP_ITEMS.find(i => i.kind === 'wheel' && i.id === p.wheel);
  const owned = Array.isArray(p.owned) && it && p.owned.includes(it.id);
  return it && (it.free || owned) ? it.id : 'wh_lamp_red';
}
// a painted scene is a layer over «تایمر بزرگ»: where the layer does not apply (online, landscape, wide screens) that look stays
const SKINS = { arch:'c' };
if(self.NB_SHOP) NB_SHOP.items.forEach(i => { if(i.kind === 'scene') SKINS[i.value] = 'c'; });      // the same scene with another card
function cardArt(){ const it = SHOP_ITEMS.find(i => i.kind === 'scene' && i.value === sceneValue()); return it && it.art ? it : null; }
function sceneValue(){ const it = SHOP_ITEMS.find(i => i.id === loadProfile().scene); return it ? it.value : 'arch'; }
function sceneName(){ const v = sceneValue(); return SKINS[v] ? 'fill' : v; }
function skinOn(){ return !!SKINS[sceneValue()]; }
function skinShown(){ return skinOn() && matchMedia('(max-width:600px) and (orientation:portrait)').matches; }
function frameStyle(p){
  if(picFrame(p)) return 'border-color:transparent; background:none; overflow:visible;';
  const c = ringColor(p);
  return `border-color:${c}; box-shadow:0 0 0 3px ${c}55, 0 8px 20px rgba(0,0,0,.35);`;
}
function saveProfile(p){ const ok = LS.set('profile', self.NB_SHOP ? { ...p, owned: NB_SHOP.fold(p.owned) } : p); if(typeof accountTouch === 'function') accountTouch(); return ok; }
// ---- paying a turn of the local game, once ----
// A turn's coins and stats first wait in state.due, saved inside the game (see saveLocalGame). settleDue moves them
// to the profile with the receipt. Closing the app between the two writes neither loses nor repeats a payment.
function roundCoins(correct, moved, from, to){ return coinsForRound(correct, moved, to > from && cityOf(to) > cityOf(from)); }
function turnPaid(gid, turn){ return (loadProfile().paid[gid] || 0) >= turn; }
function cleanDue(list){
  const n = v => Number.isInteger(v) && v >= 0 && v <= 5000;
  return (Array.isArray(list) ? list : []).filter(d => d && typeof d.g === 'string' && Number.isInteger(d.t) && ['coins', 'ok', 'no', 'cells'].every(k => n(d[k])));
}
function settleDue(){
  if(!state.due.length) return true;
  const p = loadProfile(), s = p.stats;
  let changed = false;
  state.due.slice().sort((x, y) => x.t - y.t).forEach(d => {
    if((p.paid[d.g] || 0) >= d.t) return;
    p.coins += d.coins;
    if(d.t === WON_TURN) s.games++;
    else { s.rounds++; s.correct += d.ok; s.skip += d.no; s.best = Math.max(s.best, d.ok); s.cells += d.cells; }
    delete p.paid[d.g]; p.paid[d.g] = d.t;      // newest last
    changed = true;
  });
  p.paid = paidTurns(p.paid);
  if(changed && !saveProfile(p)) return false;      // storage full or closed: it stays due and is tried again
  state.due = [];
  return true;
}

let resumeMsgDismissed = false;
function resumeBanner(){
  if(resumeMsgDismissed || !hasSavedGame()) return null;
  const g = (state.hasActiveGame && !state.winner && state.teams.length >= 2) ? { teams: state.pausedTeams || state.teams } : storedLocalGame();
  const lead = g && g.teams ? g.teams.reduce((m, t) => (t.position || 0) > (m.position || 0) ? t : m, g.teams[0]) : null;
  const where = lead ? ` (${escHtml(lead.name)} روی خانه‌ی ${faNum(Math.min((lead.position || 0) + 1, state.trackLength))} از ${faNum(state.trackLength)})` : '';
  return { kind:'resume', icon:'▶️', text:`بازی نیمه‌کاره‌ات منتظرته${where}. برای ادامه، همین پیام را لمس کن.`, cta:'',
    go(){ resumeLocalGame(); }, close(){ resumeMsgDismissed = true; } };
}

function homeBanner(){
  if(!isStandalone() && !LS.get('installDismissed', false)){
    if(deferredInstall){
      return { kind:'install', icon:'📲', text:'بازی رو روی گوشی نصب کن تا مثل یک اپ باز بشه.', cta:'نصب',
        go(){ const d = deferredInstall; deferredInstall = null; d.prompt(); d.userChoice.finally(() => { LS.set('installDismissed', true); render(); }); },
        close(){ LS.set('installDismissed', true); } };
    }
    if(isIOS()){
      return { kind:'ios', icon:'📲', text:'برای نصب: در Safari دکمه‌ی اشتراک‌گذاری را بزن و «Add to Home Screen» را انتخاب کن.', cta:'',
        go(){}, close(){ LS.set('installDismissed', true); } };
    }
  }
  return null;
}

const SHOW_FUTURE_FEATURES = false;   // coins — not asked for yet
const SHOW_BOTTOM_NAV = true;         // the five tabs along the bottom

// share the link of the game (used by the friends row on the home screen)
function shareGameLink(){
  const link = gameLink();
  const text = 'بیا «نخ بده» بازی کنیم! بازی حدس کلمات گروهی:';
  if(navigator.share){ navigator.share({ title: 'نخ بده', text, url: link }).catch(() => {}); }
  else if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text + '\n' + link).then(() => toastHome('لینک کپی شد')).catch(() => {}); }
  else toastHome(link);
}

// the boards the player may use on the home screen (owned ones), and moving between them
function ownedMaps(){ return MAPS.filter(m => mapOwned(m.id)); }
function stepHomeMap(dir){
  const list = ownedMaps(); if(!list.length) return;
  const i = Math.max(0, list.findIndex(m => m.id === activeMapId));
  const m = list[(i + dir + list.length) % list.length];
  LS.set('mapId', m.id); setActiveMap(m.id);
  state.heroDir = dir;
  sfxTap(); render();
}

// ---------------- OPENING MOTION (4 s, silent; approved prototype CL-0078) ----------------
// Knitted curtains open on the garden; Nakhi B walks to his place on one foot line with a contact shadow; one striped yarn strand
// from his loose end winds once round him and settles into the loading ring's own groove. The logo is the unchanged original.
// The motion starts only once the garden and the four curtain pictures are decoded: while they come, the loading screen shows its
// logo and a small «در حال آماده‌سازی بازی…» line, for at most 6 s; then, or if a picture is broken, the plain loading screen.
// The 9 s connection limit counts from the page's start and never waits for any of this.
const INTRO_MS = 4000, INTRO_ARM_MS = 500, INTRO_SHIELD_MS = 350, INTRO_WAIT_MAX = 6000, LOAD_FAIL_MS = 9000;
const CONN_T0 = Date.now();   // the connection attempt starts with the page (firebase.js loads right after this script)
const INTRO_GARDEN = 'assets/persian/backgrounds/home/base-v2-c.webp';
const INTRO_IMG = { lc: 'assets/persian/intro/curtain-left-closed.webp', rc: 'assets/persian/intro/curtain-right-closed.webp',
  lo: 'assets/persian/intro/curtain-left-open.webp', ro: 'assets/persian/intro/curtain-right-open.webp' };
// measured on the pictures (closed 753×2089, open 724×2172): where the cloth starts and ends, the narrowest reach of a closed half
// from its outer edge, and the curled header rows lifted above the screen. The pictures are never stretched.
const INTRO_C = { w: 753, h: 2089, lIn: 28, rIn: 725, waist: 453, cut: .07 };
const INTRO_O = { w: 724, h: 2172, lIn: 16, rIn: 708 };
const introStat = { assets: 'idle' };   // what the opening did, for the tests: pictures, wait, motion start, how it ended
let introImgs = null, introAssets = null, introAbort = null;   // the decoded pictures stay in memory for the session
const introSrc = {};   // picture path -> the decoded copy's address
const introUrl = (src) => introSrc[src] || src;
function introReduced(){ return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
// started with the page, beside the connection attempt; never for reduced motion (nothing decorative is downloaded then)
function introPreload(){
  if(introAssets || introReduced()) return;
  introStat.assets = 'loading'; introStat.assetsT0 = Math.round(performance.now());
  // fetched, not loaded with <img>: a slow or stuck picture then never holds back the page's load event,
  // so the service worker still registers on time. The motion draws these same decoded copies, never a half-loaded file.
  introAbort = window.AbortController ? new AbortController() : null;
  introAssets = introWorkerFree().then(() => Promise.all([INTRO_GARDEN, INTRO_IMG.lc, INTRO_IMG.rc, INTRO_IMG.lo, INTRO_IMG.ro].map(src =>
    fetch(src, introAbort ? { signal: introAbort.signal } : {}).then(r => { if(!r.ok) throw new Error('http ' + r.status); return r.blob(); })
      .then(bl => { const i = new Image(); i.decoding = 'async'; i.src = URL.createObjectURL(bl); introSrc[src] = i.src; return i.decode().then(() => i); })
  ))).then(list => { introImgs = list; }).then(
    () => { introStat.assets = 'ready'; introStat.assetsAt = Math.round(performance.now()); },
    (e) => { introStat.assets = 'failed'; introStat.assetsAt = Math.round(performance.now()); introStat.assetsErr = String(e && e.name || e); });
}
// The first open after an update is still served by the older service worker, and a new one takes over only once the
// old one has no request left open. So the pictures are not asked of an older worker: they wait (within the same 6 s)
// for the new one to take over. With no worker, or the current one, they start at once.
function introWorkerFree(){
  const sw = navigator.serviceWorker, c = sw && sw.controller;
  if(!c || !window.MessageChannel) return Promise.resolve();
  return new Promise((ok, no) => {
    const sig = introAbort && introAbort.signal;
    let done = false;
    const go = () => { if(done) return; done = true; sw.removeEventListener('controllerchange', go); ok(); };
    if(sig) sig.addEventListener('abort', () => { if(done) return; done = true; sw.removeEventListener('controllerchange', go); introStat.oldWorker = true; no(new DOMException('', 'AbortError')); });
    const ch = new MessageChannel(); const t = setTimeout(go, 400);   // an older worker that does not answer: go ahead
    ch.port1.onmessage = (e) => {
      clearTimeout(t);
      if(e.data === window.NB_VERSION) return go();
      introStat.oldWorker = true; sw.addEventListener('controllerchange', go);
    };
    try { c.postMessage('version', [ch.port2]); } catch(e){ go(); }
  });
}
// after an overlay goes, a short invisible shield takes the rest of a burst of taps, so none lands on what comes next
function introShield(){
  const s = document.createElement('div'); s.className = 'io-shield'; s.setAttribute('aria-hidden', 'true');
  const eat = (e) => { e.preventDefault(); e.stopPropagation(); introStat.shielded = (introStat.shielded || 0) + 1; };
  ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend'].forEach(t => s.addEventListener(t, eat, true));
  document.body.appendChild(s); setTimeout(() => s.remove(), INTRO_SHIELD_MS);
}
// a tap (not a drag) anywhere, the button, or Esc skips — but only after the first half second
function introSkipInput(box, skipBtn, t0, skip){
  const armed = () => performance.now() - t0 >= INTRO_ARM_MS;
  let down = null;
  box.addEventListener('pointerdown', (e) => { if(e.target === skipBtn) return; down = armed() ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; }, true);
  box.addEventListener('pointerup', (e) => {
    if(e.target === skipBtn || !down) return;
    const ok = Math.hypot(e.clientX - down.x, e.clientY - down.y) < 14 && performance.now() - down.t < 700; down = null;
    if(ok) skip();
  }, true);
  box.addEventListener('pointercancel', () => { down = null; }, true);
  box.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); if(e.target === skipBtn && armed()) skip(); }, true);
  const onKey = (e) => { if(e.key === 'Escape' && armed()){ e.preventDefault(); skip(); } };
  document.addEventListener('keydown', onKey, true);
  const arm = setTimeout(() => skipBtn.classList.add('is-on'), INTRO_ARM_MS);
  return () => { clearTimeout(arm); document.removeEventListener('keydown', onKey, true); };
}
// how long the count waits when the welcome screen opens with the motion
function introCountDelay(){ return introReduced() ? 220 : introStat.assets === 'ready' ? INTRO_MS : 864e5; }   // still waiting: set when the wait ends

// until the motion starts the logo is not shown: a tiny blurred copy of the closed curtains (inlined in the CSS) stands in from the first frame
let introPreEl = null, introPreWrap = null;
function introPre(wrap){
  introPreWrap = wrap; wrap.classList.add('wl--pre'); introStat.preAt = Math.round(performance.now());
  const W = innerWidth, H = innerHeight, C = INTRO_C;
  const sc = Math.max(H / (C.h * (1 - C.cut)), (W / 2 + 4) / (C.waist - C.lIn)), cw = C.w * sc, ch = C.h * sc;
  const el = document.createElement('div'); el.className = 'io-pre'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<i class="l" style="left:${-C.lIn * sc}px;top:${-C.cut * ch}px;width:${cw}px;height:${ch}px"></i><i class="r" style="left:${W - C.rIn * sc}px;top:${-C.cut * ch}px;width:${cw}px;height:${ch}px"></i>`;
  document.body.appendChild(el); introPreEl = el;
}
// how: 'motion' (the full motion is now on top: drop the stand-ins once it covers them), 'fade' (plain loading screen: they fade out, the logo fades in), 'now'
function introPreOff(how){
  const w = introPreWrap, el = introPreEl; introPreWrap = introPreEl = null;
  if(!w && !el) return;
  introStat.preOff = how;
  if(how === 'motion'){ setTimeout(() => { w && w.classList.remove('wl--pre'); el && el.remove(); }, 260); return; }
  if(w){ w.classList.remove('wl--pre'); const l = w.querySelector('.wl__logo img'); if(l && how === 'fade') l.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' }); }
  if(el){ if(how === 'fade'){ el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' }); setTimeout(() => el.remove(), 240); } else el.remove(); }
}
function introPlay(wrap, onEnd, manual){
  if(introReduced() || introStat.assets === 'ready'){ const m = introMotion(wrap, onEnd, manual); introPreOff('motion'); return m; }
  introPreload();
  const q = (s) => wrap.querySelector(s);
  const logo = q('.wl__logo img');
  const hide = [...wrap.querySelectorAll('.ld__ring svg, .ld__orbit, .ld__pct, .ld__msg, .ld-tip, .ld__nk, .ld__em'), q('.ld__ring')].filter(Boolean);
  hide.forEach(e => e.style.opacity = '0');
  wrap.classList.add('wl--intro2');
  const t0 = performance.now(); introStat.waitAt = Math.round(t0);
  const box = document.createElement('div');
  box.className = 'io io--wait';
  box.innerHTML = `<p class="io-wait" role="status"></p><button type="button" class="io-skip">رد کردن</button>`;
  document.body.appendChild(box);
  const msg = box.querySelector('.io-wait'), skipBtn = box.querySelector('.io-skip');
  if(logo){ const r = logo.getBoundingClientRect(); msg.style.top = `${Math.round(r.bottom + 10)}px`; }
  skipBtn.animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], { duration: INTRO_ARM_MS + 200, fill: 'both' });
  // the line comes after 0.7 s, so a short wait does not flash it; it is set once, so a screen reader reads it once
  const msgT = setTimeout(() => { msg.textContent = 'در حال آماده‌سازی بازی…'; msg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'both' }); }, 700);
  const capT = setTimeout(() => leave('cap'), INTRO_WAIT_MAX);
  let over = false;
  const run = { waiting: true, anims: [], sync(){}, stop(){ end(false); } };
  const end = (restore, later) => {
    if(over) return; over = true;
    clearTimeout(msgT); clearTimeout(capT); unbind();
    introPreOff(restore ? 'fade' : introStat.assets === 'ready' ? 'motion' : 'now');
    // not shown after all: stop the downloads, so they neither use the connection nor keep an older service worker busy (and a new one waiting)
    if(introStat.assets !== 'ready' && introAbort) introAbort.abort();
    // after a tap the layer stays a moment longer, invisible but still hit by taps (opacity, not visibility), so the tap's
    // own click lands on it; then the shield takes any further taps
    if(later){ box.style.opacity = '0'; setTimeout(() => { box.remove(); introShield(); }, 220); } else box.remove();
    // the motion is coming: what was hidden stays hidden until its layer fully covers the screen (no ghost through the fade)
    const show = () => hide.forEach(e => { if(!restore && e.dataset.pm) return;   // M2: the motion keeps the emblem hidden until it ends
      e.style.opacity = ''; if(restore) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }); });
    if(!restore && introStat.assets === 'ready') setTimeout(show, 260); else show();
  };
  // no motion after all: the plain loading screen, and the count starts now
  const leave = (how) => {
    if(over) return;
    introStat.end = 'wait-' + how; introStat.endAt = Math.round(performance.now());
    end(true, how === 'skip');
    loadT0 = Date.now(); loadTipAt = loadT0 + 600;
    onEnd && onEnd();
  };
  const unbind = introSkipInput(box, skipBtn, t0, () => leave('skip'));
  introAssets.then(() => {
    if(over) return;
    if(introStat.assets !== 'ready'){ leave('asset-error'); return; }
    end(false);
    if(!wrap.isConnected) return;
    loadT0 = Date.now() + INTRO_MS; loadTipAt = loadT0 + 600;
    const m = introMotion(wrap, onEnd, manual, true);
    Object.assign(run, { waiting: false, anims: m.anims, sync: m.sync, finish: m.finish, stop: m.stop });
  });
  return run;
}

function introMotion(wrap, onEnd, manual, fadeIn){
  const q = (s) => wrap.querySelector(s);
  const logo = q('.wl__logo img'), nk = q('.ld__nk img'), ring = q('.ld__ring'), em = q('.ld__em');
  // M2: Nakhi turns into the emblem at the end; only when the emblem really loaded (else the motion ends on Nakhi, as in v198)
  const m2 = !!(em && em.isConnected && em.complete && em.naturalWidth);
  const fades = [...wrap.querySelectorAll('.ld__ring svg, .ld__orbit, .ld__pct, .ld__msg, .ld-tip')];
  const anims = [], timers = [];
  const A = (el, kf, o) => { if(!el) return null; const a = el.animate(kf, Object.assign({ fill: 'both', easing: 'ease-out' }, o)); anims.push(a); return a; };
  wrap.classList.add('wl--intro2');
  const t0 = performance.now(); introStat.motionAt = Math.round(t0);
  if(introReduced() || !logo || !nk || !ring){
    // no motion: the ring and the words fade in, nothing decorative is shown
    fades.forEach(f => A(f, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 }));
    timers.push(setTimeout(() => { introStat.end = 'reduced'; onEnd && onEnd(); }, 220));
    return { anims, sync(){}, stop(){ timers.forEach(clearTimeout); } };
  }
  const W = innerWidth, H = innerHeight;
  const R = (e) => e.getBoundingClientRect();
  // L3: the wordmark keeps its size and sits as low as it can, just above the ring (not over the curtains' top band)
  const sTop = parseFloat(getComputedStyle(wrap).paddingTop) - 20;
  const LP = (l, gr) => wrap.classList.contains('wl--l3') ? { left: l.left, width: l.width, height: l.height, top: Math.max(sTop + 8, gr.top - l.height - 10) } : l;
  const N = R(nk), G = R(ring), L = LP(R(logo), G), EM = em ? R(em) : null;
  const cx = G.left + G.width / 2, cy = G.top + G.height / 2, sw = G.width / 220, r = 92 * sw;
  const place = (b) => `left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`;
  // closed: tall enough to cover the screen and to meet in the middle with room to spare; open: as tall as the screen, outer edge on the screen edge
  const C = INTRO_C, O = INTRO_O;
  const sc = Math.max(H / (C.h * (1 - C.cut)), (W / 2 + 4) / (C.waist - C.lIn)), so = H / O.h;
  const cw = C.w * sc, ch = C.h * sc, ow = O.w * so, oh = O.h * so;
  const box = document.createElement('div');
  box.className = 'io';
  box.innerHTML = `<div class="io-bg" style="background-image:url('${introUrl(INTRO_GARDEN)}')"></div>
    <img class="io-open" src="${introUrl(INTRO_IMG.lo)}" alt="" style="left:${-O.lIn * so}px;top:0;width:${ow}px;height:${oh}px">
    <img class="io-open" src="${introUrl(INTRO_IMG.ro)}" alt="" style="left:${W - O.rIn * so}px;top:0;width:${ow}px;height:${oh}px">
    <svg class="io-yarn" viewBox="0 0 ${W} ${H}" aria-hidden="true"></svg>
    <div class="io-shadow"></div>
    <img class="io-logo" src="${logo.getAttribute('src')}" alt="" style="${place(L)}">
    <img class="io-nk" src="${nk.getAttribute('src')}" alt="" style="${place(N)}">${m2 ? `
    <div class="io-emw" style="${place(G)}"><img class="io-em ld__em" src="${em.getAttribute('src')}" alt="" style="opacity:0"></div>` : ''}
    <img class="io-closed" src="${introUrl(INTRO_IMG.lc)}" alt="" style="left:${-C.lIn * sc}px;top:${-C.cut * ch}px;width:${cw}px;height:${ch}px">
    <img class="io-closed" src="${introUrl(INTRO_IMG.rc)}" alt="" style="left:${W - C.rIn * sc}px;top:${-C.cut * ch}px;width:${cw}px;height:${ch}px">
    <button type="button" class="io-skip">رد کردن</button>`;
  document.body.appendChild(box);
  if(fadeIn) box.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
  const $ = (s) => box.querySelector(s), $$ = (s) => box.querySelectorAll(s);
  const mEm = $('.io-em');
  if(m2){ em.style.opacity = '0'; em.dataset.pm = 'm2'; }   // the real emblem waits under the motion's copy (it would show through as the garden fades)
  const bg = $('.io-bg'), mLogo = $('.io-logo'), mNk = $('.io-nk'), yarn = $('.io-yarn'), skipBtn = $('.io-skip'), shadow = $('.io-shadow');
  const [lc, rc] = $$('.io-closed'), [lo, ro] = $$('.io-open');

  const E = 'cubic-bezier(.55,0,.25,1)';
  // 0 – 1.2 s: the closed curtains draw aside (a little gathered), and the tied-back drapes are left at the edges; the logo comes up
  lc.style.transformOrigin = '0 30%'; rc.style.transformOrigin = '100% 30%';
  A(lc, [{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, offset: .08 }, { transform: 'translateX(-38%) scaleX(.9)', opacity: 1, offset: .62 }, { transform: 'translateX(-62%) scaleX(.86)', opacity: 0 }], { duration: 1200, easing: E });
  A(rc, [{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, offset: .08 }, { transform: 'translateX(38%) scaleX(.9)', opacity: 1, offset: .62 }, { transform: 'translateX(62%) scaleX(.86)', opacity: 0 }], { duration: 1200, easing: E });
  A(lo, [{ transform: 'translateX(-14%)' }, { transform: 'translateX(-14%)', offset: .35 }, { transform: 'none' }], { duration: 1200, easing: E });
  A(ro, [{ transform: 'translateX(14%)' }, { transform: 'translateX(14%)', offset: .35 }, { transform: 'none' }], { duration: 1200, easing: E });
  A(mLogo, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 0, transform: 'scale(.94)', offset: .4 }, { opacity: 1, transform: 'none' }], { duration: 1100, easing: 'ease-out' });
  // 1.2 – 2.4 s: Nakhi steps out beside the right drape and walks to his place; his feet keep one line and a contact shadow stays under them
  const feet = N.top + N.height * .985;
  const startX = W - ow * .42 - N.width * .55 - N.left;
  const steps = [0, .22, .4, .58, .76, .9, 1];
  const sh = (dx, o) => ({ transform: `translate(${dx}px,0)`, opacity: o });
  shadow.style.cssText = `left:${N.left + N.width * .14}px;top:${feet - N.height * .06}px;width:${N.width * .72}px;height:${N.height * .12}px`;
  A(mNk, [
    { opacity: 0, transform: `translate(${startX + N.width * .3}px,0) scale(.96)` },
    { opacity: 1, transform: `translate(${startX}px,0) rotate(-6deg)` },
    { opacity: 1, transform: `translate(${startX}px,0) rotate(-2deg)` },
    { opacity: 1, transform: `translate(${startX * .62}px,-3px) rotate(2deg)` },
    { opacity: 1, transform: `translate(${startX * .3}px,0) rotate(-2deg)` },
    { opacity: 1, transform: `translate(${startX * .08}px,-2px) rotate(1deg)` },
    { opacity: 1, transform: 'none' }].map((k, i) => Object.assign(k, { offset: steps[i] })), { duration: 1200, delay: 1200, easing: 'ease-in-out' });
  A(shadow, [sh(startX + N.width * .3, 0), sh(startX, 1), sh(startX, 1), sh(startX * .62, .9), sh(startX * .3, 1), sh(startX * .08, .95), sh(0, 1)].map((k, i) => Object.assign(k, { offset: steps[i] })), { duration: 1200, delay: 1200, easing: 'ease-in-out' });
  A(shadow, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 3500, fill: 'forwards' });
  // 2.4 – 3.35 s: one striped strand leaves the loose yarn by his feet and winds once round him into the ring
  const sx = N.left + N.width * .04, sy = N.top + N.height * .91;
  const ex = cx - r * Math.cos(Math.PI / 4), ey = cy + r * Math.sin(Math.PI / 4);   // joins the circle at its lower left
  const d = `M${sx} ${sy} C ${sx - 18} ${sy + 6}, ${ex - 16} ${ey + 14}, ${ex} ${ey} A ${r} ${r} 0 1 1 ${cx + r * Math.cos(Math.PI / 4)} ${cy - r * Math.sin(Math.PI / 4)} A ${r} ${r} 0 1 1 ${ex} ${ey}`;
  const seg = 26 * sw;   // gold, teal and crimson lengths one after another, the real ring's colours
  const stripe = (c, i) => `<path class="io-col" d="${d}" stroke="${c}" stroke-width="${(13 * sw).toFixed(2)}" stroke-dasharray="${seg.toFixed(1)} ${(seg * 2).toFixed(1)}" stroke-dashoffset="${(-seg * i).toFixed(1)}" stroke-linecap="butt"/>`;
  const knit = (c, o, w, t) => `<path d="${d}" stroke="${c}" stroke-opacity="${o}" stroke-width="${(w * sw).toFixed(2)}" stroke-dasharray="${(2 * sw).toFixed(1)} ${(4 * sw).toFixed(1)}" stroke-linecap="butt"${t ? ` transform="translate(${(-1.4 * sw).toFixed(1)} ${(-1.4 * sw).toFixed(1)})"` : ''}/>`;
  yarn.innerHTML = `<defs><mask id="ioMask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path class="io-draw" d="${d}" stroke="#fff" stroke-width="${(26 * sw).toFixed(2)}"/></mask></defs>
    <g class="io-g"><g class="io-strand" mask="url(#ioMask)"><path class="io-edge" d="${d}" stroke="#4a1a06" stroke-width="${(19 * sw).toFixed(2)}"/>
    ${['#FFB12B', '#2bb3a3', '#C8325B'].map(stripe).join('')}${knit('#4a1a06', .3, 12)}${knit('#fff', .35, 3, 1)}</g>
    <circle class="io-groove" style="opacity:0" cx="${cx}" cy="${cy}" r="${r}" stroke="rgba(255,255,255,.1)" stroke-width="${(16 * sw).toFixed(2)}"/></g>`;
  yarn.querySelectorAll('path, circle').forEach(p => { p.setAttribute('fill', 'none'); if(!p.getAttribute('stroke-linecap')) p.setAttribute('stroke-linecap', 'round'); });
  const g = yarn.querySelector('.io-g'), draw = yarn.querySelector('.io-draw');
  { const len = draw.getTotalLength(); draw.style.strokeDasharray = `${len} ${len}`; A(draw, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 950, delay: 2400, easing: 'cubic-bezier(.4,0,.3,1)' }); }
  // 3.5 – 4 s: the strand thins to the groove's width and fades into it while the real track and count appear;
  // the drapes leave sideways and the garden fades; the logo and Nakhi stay exactly where the loading screen has them
  A(yarn.querySelector('.io-groove'), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 3500, fill: 'forwards' });
  A(yarn.querySelector('.io-strand'), [{ opacity: 1 }, { opacity: 0 }], { duration: 450, delay: 3500, easing: 'ease-in-out', fill: 'forwards' });
  yarn.querySelectorAll('.io-edge, .io-col').forEach(p => A(p, [{ strokeWidth: p.getAttribute('stroke-width') }, { strokeWidth: (16 * sw * (p.classList.contains('io-edge') ? 1 : .7)).toFixed(2) }], { duration: 450, delay: 3500, easing: 'ease-in-out', fill: 'forwards' }));
  A(bg, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 3500, easing: 'ease-in-out', fill: 'forwards' });
  A(lo, [{ transform: 'none' }, { transform: 'translateX(-105%)' }], { duration: 450, delay: 3500, easing: 'ease-in', fill: 'forwards' });
  A(ro, [{ transform: 'none' }, { transform: 'translateX(105%)' }], { duration: 450, delay: 3500, easing: 'ease-in', fill: 'forwards' });
  fades.forEach(f => A(f, [{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: 3500 }));
  A(ring, [{ opacity: 0 }, { opacity: 0, offset: .875 }, { opacity: 1 }], { duration: 4000, pseudoElement: '::before' });
  A(skipBtn, [{ opacity: 0 }, { opacity: 0, offset: .999 }, { opacity: 1 }], { duration: INTRO_ARM_MS + 200, easing: 'linear' });
  A(skipBtn, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 3500, fill: 'forwards' });
  if(m2){
    // M2: the wordmark above fades, and Nakhi in the middle of the ring turns into the emblem (one Nakhi at a time, same centre, within the 4 s)
    A(mLogo, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: 3500, easing: 'ease-in', fill: 'forwards' });
    A(mNk, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.08)' }], { duration: 240, delay: 3540, easing: 'ease-in', fill: 'forwards' });
    A(mEm, [{ opacity: 0, scale: '.8' }, { opacity: 1, scale: '1.03', offset: .7 }, { opacity: 1, scale: '1' }], { duration: 420, delay: 3500, easing: 'ease-out' });
  }

  // the loading screen can still settle under the overlay (its fonts arrive): the copies and the strand follow it, on resize and when fonts are ready
  let done = false;
  const sync = () => {
    if(done) return;
    const l = R(logo), n = R(nk), gr = R(ring);
    mLogo.style.cssText = place(LP(l, gr)); mNk.style.cssText = place(n);
    if(mEm) mEm.parentNode.style.cssText = place(gr);
    g.setAttribute('transform', `translate(${gr.left + gr.width / 2 - cx} ${gr.top + gr.height / 2 - cy})`);
    shadow.style.left = `${n.left + n.width * .14}px`; shadow.style.top = `${n.top + n.height * .925}px`;
  };
  addEventListener('resize', sync);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(sync);
  const cleanup = () => { if(m2){ em.style.opacity = ''; delete em.dataset.pm; } timers.forEach(clearTimeout); timers.length = 0; removeEventListener('resize', sync); unbind(); box.remove(); anims.forEach(a => a.cancel()); anims.length = 0; };
  const finish = (how) => {
    if(done) return; done = true;
    introStat.end = how; introStat.endAt = Math.round(performance.now());
    if(how === 'skip'){
      if(loadT0 > Date.now()){ loadT0 = Date.now(); loadTipAt = loadT0 + 600; }   // the count starts now; the connection limit is not touched
      anims.forEach(a => a.pause());
      box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-in', fill: 'both' });
      fades.forEach(f => f.animate([{ opacity: getComputedStyle(f).opacity }, { opacity: 1 }], { duration: 200, fill: 'none' }));
      if(m2){ em.style.opacity = ''; delete em.dataset.pm; em.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' }); }
      timers.push(setTimeout(() => { cleanup(); introShield(); onEnd && onEnd(); }, 220));
    } else { cleanup(); onEnd && onEnd(); }
  };
  const unbind = introSkipInput(box, skipBtn, t0, () => finish('skip'));
  if(!manual) timers.push(setTimeout(() => finish('end'), INTRO_MS));
  return { anims, finish, sync, stop(){ if(!done){ done = true; cleanup(); } } };
}
let introRun = null;   // the opening motion while it plays: nothing re-renders the loading screen under it

// ---------------- WELCOME = LOADING: the logo and Nakhi with a loading box, then home or the sign-in ----------------
// A player with an account goes straight home; anyone else (new, or a guest from before) signs in first.
const LOAD_TIPS = [
  'با «راهنمایی غیرمجاز» حریف رو جریمه کن!',
  'کارت‌های گردونه می‌تونن کل بازی رو عوض کنن.',
  'هر کلمه‌ی درست ۲ سکه داره؛ با سکه نقشه و مود تازه بخر.',
  'با «حدس کلمه» هر چند تا کلمه که بخوای حدس بزن.',
  'تو بازی آنلاین، دوستاتو با یه لینک دعوت کن.',
  'از پروفایلت چهره‌ات رو بساز یا عکس خودت رو بذار.'
];
const NAKHI_B = 'assets/persian/characters/nakhi-b-front.webp';   // Nakhi from sheet B, front view
const NAKHI_EMB = 'assets/persian/characters/nakhi-emblem-512.webp';     // the emblem: Nakhi's face with the name (L3 loading, O2 login)
const NAKHI_BADGE = 'assets/persian/characters/nakhi-head-badge-128.webp';   // Nakhi's head beside the wordmark (H2 headers)
// a new brand image that fails to load (404, broken file, missing from the cache) falls back to what v198 showed: never a broken picture, never a stuck screen
// (one listener for all of them: 'error' does not bubble, but it reaches the document in the capture phase, however early it fires)
document.addEventListener('error', (e) => {
  const img = e.target;
  if(!(img instanceof HTMLImageElement)) return;
  if(img.classList.contains('p-badge')) img.remove();   // H2: the wordmark alone
  else if(img.classList.contains('ld__em') && !img.classList.contains('io-em')){   // L3: the v198 loading screen (wordmark on top, Nakhi in the ring)
    const w = img.closest('.wl'); img.remove(); if(w) w.classList.remove('wl--l3');
  } else if(img.classList.contains('ob2-emb')){   // O2: the v198 login (wordmark, Nakhi beside the bubble)
    const w = img.closest('.ob'); if(w) w.classList.remove('ob--emb');
    img.classList.remove('ob2-emb'); img.width = 1024; img.height = 531; img.src = 'assets/splash-full.webp';
  }
}, true);
// L3: Nakhi stays in the ring until the emblem has really arrived (a slow first visit never shows an empty ring)
document.addEventListener('load', (e) => {
  const img = e.target;
  if(img instanceof HTMLImageElement && img.classList.contains('ld__em') && !img.classList.contains('io-em')){ const w = img.closest('.wl'); if(w) w.classList.add('wl--em'); }
}, true);
const brandBadge = () => `<img class="p-badge" src="${NAKHI_BADGE}" width="128" height="128" alt="" aria-hidden="true" decoding="async">`;
let loadT0 = 0, loadTimer = null, loadTip = 0, loadTipAt = 0, loadFailed = false;
function loadingProgress(){
  const t = Math.max(0, (Date.now() - loadT0) / 1000);   // loadT0 can sit in the future while the intro plays: never below 0%
  const ready = accountReady();
  // creeps toward 90% while waiting, runs to 100% once Firebase is ready and the bar has been seen a moment
  return ready && t > 1.4 ? 1 : Math.min(.9, 1 - Math.exp(-t * 1.3));
}
function loadingTick(){
  const box = document.querySelector('.ld');
  if(state.screen !== 'welcome'){ clearInterval(loadTimer); loadTimer = null; return; }
  // the connection limit counts from the page's start; neither the motion nor the wait for its pictures holds error C back
  if(!loadFailed && Date.now() - CONN_T0 > LOAD_FAIL_MS && !accountReady()){
    loadFailed = true;
    if(introRun){ introRun.stop(); introRun = null; }
    render(); return;
  }
  if(introRun) return;                                      // the opening motion (or the wait for its pictures) is still on
  const k = loadingProgress();
  if(box){
    box.style.setProperty('--k', k.toFixed(3));
    box.querySelector('.ld__pct').textContent = faNum(Math.round(k * 100)) + '٪';
  }
  // a new tip from Nakhi every few seconds
  const tip = document.querySelector('.ld-tip');
  if(tip && Date.now() - loadTipAt > 3800){
    loadTipAt = Date.now(); loadTip = (loadTip + 1) % LOAD_TIPS.length;
    tip.classList.remove('is-in'); void tip.offsetWidth;
    tip.querySelector('span').textContent = '💡 ' + LOAD_TIPS[loadTip]; tip.classList.add('is-in');
  }
  if(k >= 1){ clearInterval(loadTimer); loadTimer = null; setTimeout(loadingDone, 250); return; }
}
function loadingDone(){
  if(state.screen !== 'welcome') return;
  if(accountIsGoogle()){ state.screen = profileNeedsSetup() ? 'onboard' : 'home'; state.obStep = 'profile'; }
  else { state.screen = 'onboard'; state.obStep = 'login'; }
  render();
}
function profileNeedsSetup(){ return !loadProfile().name; }
let welcomeShown = false, welcomeIntro = false, introPending = false;   // pending: drawn, starts on the next frame
function renderWelcome(){
  if(introRun){ introRun.stop(); introRun = null; }
  const intro = welcomeIntro && !loadFailed; welcomeIntro = false;
  const again = welcomeShown && !intro; welcomeShown = true;
  // while the opening motion plays (or waits for its pictures) the count waits; it starts as the ring appears
  if(!loadT0){ loadT0 = Date.now() + (intro ? introCountDelay() : 0); loadTipAt = loadT0 + 600; loadTip = Math.floor(Math.random() * LOAD_TIPS.length); }
  if(!loadTimer) loadTimer = setInterval(loadingTick, 60);
  const wrap = el(`<div class="wl wl--load${loadFailed ? ' wl--fail' : ''}${again ? ' wl--static' : ''}"></div>`);
  if(intro){
    wrap.classList.add('wl--intro2');
    if(!introReduced() && introStat.assets !== 'ready') introPre(wrap);
    introPending = true;
    requestAnimationFrame(() => { introPending = false; if(wrap.isConnected && !introRun) introRun = introPlay(wrap, () => { introRun = null; }); });
  }
  // the logo on top; under it a thick ring of yarn fills around Nakhi while the logo's three dots circle him
  wrap.appendChild(el(`<div class="wl__brand"><div class="wl__logo"><img src="assets/splash-full.webp" width="1024" height="531" alt="نخ بده" decoding="async"></div></div>`));
  if(loadFailed){
    // the connection did not come up: Nakhi says so above his head, the two real ways on sit in the wool tray below
    const mid = el(`<div class="ld-fail" role="alert">
      <p class="ld-bub"><b>نخم گره خورد!</b><small>اتصال برقرار نشد.</small></p>
      <img class="ld__nk ld__nk--sad" src="${NAKHI_B}" width="350" height="412" alt="" aria-hidden="true" decoding="async">
    </div>`);
    const tray = el(`<div class="ld__tray"></div>`);
    const retry = el(`<button type="button" class="ld__btn">دوباره امتحان کن</button>`);
    retry.addEventListener('click', () => location.reload());
    const off = el(`<button type="button" class="ld__btn ld__btn--ghost">بازی بدون اینترنت</button>`);
    off.addEventListener('click', () => { clearInterval(loadTimer); loadTimer = null; state.screen = 'home'; render(); });
    tray.append(retry, off, el(`<p class="ld__note">بازی‌های روی همین گوشی بدون اینترنت هم در دسترس‌اند.</p>`));
    wrap.append(mid, tray);
    return wrap;
  }
  wrap.classList.add('wl--l3');
  const k = loadingProgress();
  const box = el(`<div class="ld" role="status" aria-live="polite" style="--k:${k.toFixed(3)}">
    <div class="ld__ring">
      <svg viewBox="0 0 220 220" aria-hidden="true">
        <defs><linearGradient id="ldYarn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFB12B"/><stop offset=".35" stop-color="#2bb3a3"/><stop offset=".68" stop-color="#C8325B"/><stop offset="1" stop-color="#FFB12B"/></linearGradient></defs>
        <circle class="ld__track" cx="110" cy="110" r="92"/>
        <circle class="ld__arc ld__arc--edge" cx="110" cy="110" r="92" pathLength="100"/>
        <circle class="ld__arc ld__arc--yarn" cx="110" cy="110" r="92" pathLength="100"/>
      </svg>
      <div class="ld__orbit" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="wl__mascot ld__nk" aria-hidden="true"><img src="${NAKHI_B}" width="350" height="412" alt="" decoding="async"></div>
      <img class="ld__em" src="${NAKHI_EMB}" width="512" height="517" alt="نخ بده" decoding="async">
    </div>
    <b class="ld__pct">${faNum(Math.round(k * 100))}٪</b>
    <span class="ld__msg">نخی داره بازی رو آماده می‌کنه…</span>
    <p class="ld-tip"><span></span></p>
  </div>`);
  box.querySelector('.ld-tip span').textContent = '💡 ' + LOAD_TIPS[loadTip];
  wrap.appendChild(box);
  return wrap;
}

// ---------------- SIGN-IN AND PROFILE (first time on this phone) ----------------
const GOOGLE_SVG = '<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
const APPLE_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 6.9 1.2 9.2.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.2.9-1.3 1.3-2.5 1.3-2.6 0 0-2.5-1-2.5-3.8zM14.2 5.9c.6-.8 1.1-1.9.9-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-.9 2.9 1 .1 2-.5 2.7-1.3z"/></svg>';
function obAsk(q, sub, laugh, big){
  const b = el(`<div class="ob-ask ob2-ask${big ? ' ob2-ask--big' : ''}"><img src="${NAKHI_B}" width="350" height="412" alt="" aria-hidden="true" decoding="async"><div class="ob-ask__bub ob2-bub" role="status"><b></b>${sub ? '<small></small>' : ''}</div></div>`);
  b.querySelector('.ob2-bub b').textContent = q;
  if(sub) b.querySelector('small').textContent = sub;
  return b;
}
function obErr(box){ if(acc.err){ const e = el(`<div class="ob-err ob2-err" role="alert"><span aria-hidden="true">⚠️</span><span></span></div>`); e.lastChild.textContent = acc.err; box.appendChild(e); } }
// back to the profile when the sign-in was opened from there
function obLeave(){ acc.err = ''; state.obInfo = ''; state.screen = state.obReturn || 'home'; state.obReturn = null; state.obStep = 'login'; render(); }
function obAfterSignIn(){
  if(!accountIsGoogle()) return;
  acc.err = ''; state.obInfo = '';
  if(profileNeedsSetup()){ state.obReturn = null; state.obStep = 'profile'; render(); }
  else { state.screen = state.obReturn || 'home'; state.obReturn = null; render(); }
}
function renderOnboard(){
  const step = state.obStep || 'login';
  if(step !== 'login' && step !== 'email' && accountIsGoogle() === false){ state.obStep = 'login'; return renderOnboard(); }
  const wrap = el(`<div class="ob ob2 ob--${step}"><div class="ob2-bg" aria-hidden="true"></div></div>`);
  const backBtn = (fn) => { const b = el(`<button type="button" class="ob2-back" aria-label="برگشت">${ST2_BACK}</button>`); b.addEventListener('click', fn); return b; };
  const privacy = () => el(`<small class="ob2-note">با ادامه دادن، <a href="privacy.html" target="_blank" rel="noopener">حریم خصوصی</a> را می‌پذیری · Yomor Games</small>`);
  if(step === 'login'){
    // opened from the profile: a way back to it
    if(state.obReturn) wrap.appendChild(el(`<div class="ob2-top"></div>`)).appendChild(backBtn(obLeave));
    wrap.classList.add('ob--emb');
    wrap.appendChild(el(`<img class="ob2-logo ob2-emb" src="${NAKHI_EMB}" width="512" height="517" alt="نخ بده" decoding="async">`));
    const hasData = !!LS.get('profile', null);
    wrap.appendChild(obAsk(hasData ? 'حسابت رو وصل کن' : 'سلام! من نخی‌ام',
      hasData ? 'تا پروفایل و سکه‌هایی که داری روی حسابت ذخیره بشه و هیچ‌وقت گم نشه.' : 'برای شروع، حسابت رو وصل کن تا سکه‌ها و پروفایلت همیشه بمونه.', false, true));
    const st = el(`<div class="ob2-stack"></div>`);
    if(!IS_NATIVE){
      const g = el(`<button type="button" class="ob2-b ob2-b--g">${GOOGLE_SVG}<span>${acc.busy ? 'در حال ورود…' : 'ادامه با گوگل'}</span></button>`);
      g.disabled = acc.busy || !accountReady();
      g.addEventListener('click', async () => { await accountSignIn(); obAfterSignIn(); });
      st.appendChild(g);
      if(APPLE_LOGIN){
        const ap = el(`<button type="button" class="ob2-b ob2-b--a">${APPLE_SVG}<span>${acc.busy ? 'در حال ورود…' : 'ادامه با اپل'}</span></button>`);
        ap.disabled = acc.busy || !accountReady();
        ap.addEventListener('click', async () => { await accountSignIn('apple'); obAfterSignIn(); });
        st.appendChild(ap);
      }
      st.appendChild(el(`<div class="ob2-or">یا</div>`));
    }
    const em = el(`<button type="button" class="ob2-b ob2-b--e"><span>✉️ ادامه با ایمیل</span></button>`);
    em.disabled = acc.busy;
    em.addEventListener('click', () => { acc.err = ''; state.obInfo = ''; state.obStep = 'email'; render(); });
    st.appendChild(em);
    obErr(st);
    st.appendChild(privacy());
    wrap.appendChild(st);
  } else if(step === 'email'){
    const top = el(`<div class="ob2-top"><div class="ob2-ttl">با ایمیل وارد شو</div></div>`);
    top.appendChild(backBtn(() => { acc.err = ''; state.obInfo = ''; state.obStep = 'login'; render(); }));
    wrap.appendChild(top);
    wrap.appendChild(obAsk('با ایمیل وارد شو', 'ایمیل و رمزت رو بنویس.'));
    const form = el(`<form class="ob2-form" novalidate>
      <label class="ob2-lbl" for="obMail">ایمیل</label>
      <input class="ob2-inp" id="obMail" type="email" dir="ltr" autocomplete="email" inputmode="email" placeholder="you@example.com" />
      <label class="ob2-lbl" for="obPass">رمز عبور</label>
      <input class="ob2-inp" id="obPass" type="password" dir="ltr" autocomplete="current-password" placeholder="حداقل ۶ حرف" />
      <button type="button" class="ob2-link">رمز رو فراموش کردی؟</button>
      <div class="ob2-hint"><i aria-hidden="true">💡</i><span>اگه با این ایمیل حساب نداشته باشی، با همین رمز ساخته می‌شه.</span></div>
      <div class="ob2-msgs"></div>
      <div class="ob2-stack"><button type="submit" class="ob2-b ob2-b--s"></button></div>
    </form>`);
    const mail = form.querySelector('#obMail'), pass = form.querySelector('#obPass'), sub = form.querySelector('button[type=submit]');
    mail.value = state.obMail || '';
    mail.addEventListener('input', () => { state.obMail = mail.value.trim(); });
    if(acc.busy){
      sub.setAttribute('aria-disabled', 'true'); form.setAttribute('aria-busy', 'true');
      sub.innerHTML = '<i class="ob2-spin" aria-hidden="true"></i><span>لطفاً صبر کن…</span>';
    } else sub.innerHTML = '<span>ورود / ساخت حساب</span>';
    sub.disabled = !acc.busy && !accountReady();
    form.querySelector('.ob2-link').addEventListener('click', () => {
      const a = mail.value.trim();
      state.obInfo = '';
      if(!a){ acc.err = 'اول ایمیلت رو بنویس.'; render(); return; }
      if(!accountReady()){ acc.err = 'برای ورود، اتصال به اینترنت لازم است.'; render(); return; }
      window.FB.account.resetPassword(a).then(() => { acc.err = ''; state.obInfo = 'لینک تغییر رمز به ایمیلت فرستاده شد.'; render(); })
        .catch((e) => { acc.err = accountErrorText(e); render(); });
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if(acc.busy) return;
      const a = mail.value.trim(), pw = pass.value;
      state.obInfo = '';
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a)){ acc.err = 'ایمیل درست نیست.'; render(); return; }
      if(pw.length < 6){ acc.err = 'رمز باید حداقل ۶ حرف باشد.'; render(); return; }
      state.obMail = a;
      if(await accountEmailSignIn(a, pw)) obAfterSignIn();
    });
    const msgs = form.querySelector('.ob2-msgs');
    if(state.obInfo){ const ok = el(`<div class="ob2-ok" role="status"><span aria-hidden="true">✉️</span><span></span></div>`); ok.lastChild.textContent = state.obInfo; msgs.appendChild(ok); }
    obErr(msgs);
    form.querySelector('.ob2-stack').appendChild(privacy());
    wrap.appendChild(form);
  } else {
    // ---- the profile: picture and the name the others see ----
    const p = loadProfile();
    const who = window.FB.account.email_() || (window.FB.account.displayName() || '');
    if(who){ const c = el(`<div class="ob2-chip" role="status"><small>✓ حسابت وصل شد</small><b dir="ltr"></b></div>`); c.querySelector('b').textContent = who; wrap.appendChild(c); }
    wrap.appendChild(obAsk(p.name ? `سلام ${p.name}! پروفایلت آماده‌ست؟` : 'حالا بیا پروفایلت رو بسازیم!', '', false));
    const big = el(`<div class="ob-big"></div>`);
    big.innerHTML = avatarMarkup(p); big.style.cssText = frameStyle(p);
    wrap.appendChild(big);
    const opts = el(`<div class="ob-opts"></div>`);
    const zoom = svg => svg.replace('viewBox="0 0 100 100"', 'viewBox="12 6 76 76"');
    const opt = (on, inner, label, fn) => { const b = el(`<button type="button" class="ob-opt ${on ? 'is-on' : ''}"><i>${inner}</i><span></span></button>`); b.querySelector('span').textContent = label; b.addEventListener('click', fn); opts.appendChild(b); };
    const set = (fn) => { const q = loadProfile(); fn(q); saveProfile(q); sfxSelect(); render(); };
    opt(!p.photo && !p.avatar, zoom(NBAvatar.svg(p.look)), 'آواتار من', () => set(q => { q.photo = ''; q.avatar = ''; }));
    opt(false, '🎲', 'تصادفی', () => set(q => {
      const L = NBAvatar.LISTS, r = n => Math.floor(Math.random() * n);
      Object.keys(NBAvatar.DEFAULT_LOOK).forEach(k => { let v = 0; for(let t = 0; t < 12; t++){ v = r(L[k].length); if(!partPrice(k, v) || q.parts.includes(k + ':' + v)) break; v = 0; } q.look[k] = v; });
      q.photo = ''; q.avatar = '';
    }));
    const isUpload = p.photo && p.photo.startsWith('data:');
    opt(isUpload, isUpload ? `<img src="${p.photo}" alt="">` : '📷', 'عکس خودم', () => {
      const f = el(`<input type="file" accept="image/*" hidden>`);
      f.addEventListener('change', () => { const file = f.files && f.files[0]; if(!file) return; photoFromFile(file).then(ph => set(q => { q.photo = ph; q.avatar = ''; })).catch(() => toastHome('این عکس باز نشد؛ یکی دیگه امتحان کن')); });
      document.body.appendChild(f); f.click(); setTimeout(() => f.remove(), 60000);
    });
    const acct = window.FB.account.photoURL();
    if(validPhoto(acct)){
      const on = p.photo === acct;
      opt(on, `<img src="${acct}" alt="" referrerpolicy="no-referrer">`, 'عکس حسابم', () => set(q => { q.photo = acct; q.avatar = ''; }));
    }
    wrap.appendChild(opts);
    wrap.appendChild(el(`<label class="ob-lbl" for="obName">اسمی که بقیه می‌بینن</label>`));
    const nm = el(`<input class="ob-inp" id="obName" type="text" maxlength="14" autocomplete="nickname" placeholder="مثلاً سارا" />`);
    nm.value = state.obName !== undefined ? state.obName : (p.name || (window.FB.account.displayName() || '').split(' ')[0].slice(0, 14));
    nm.addEventListener('input', () => { state.obName = nm.value; });
    wrap.appendChild(nm);
    const st = el(`<div class="ob-stack"></div>`);
    const cust = el(`<button type="button" class="ob-btn ob-btn--o">🎨 شخصی‌سازی کامل چهره</button>`);
    cust.addEventListener('click', openAvatarModal);
    const go = el(`<button type="button" class="ob-btn ob-btn--s">بزن بریم!</button>`);
    go.addEventListener('click', () => {
      const name = nm.value.trim().slice(0, 14);
      if(!name){ acc.err = 'یه اسم بنویس تا بقیه بشناسنت.'; render(); return; }
      if(NBSafety.bad(name)){ acc.err = 'این اسم مناسب نیست. یه اسم دیگه بنویس.'; render(); return; }
      const q = loadProfile(); q.name = name; saveProfile(q);
      LS.set('name', name); LS.set('welcomed', true);
      acc.err = ''; state.obName = undefined; sfxWin();
      state.screen = 'home'; render();
    });
    st.append(cust, go);
    obErr(st);
    wrap.appendChild(st);
  }
  return wrap;
}

// ---- home on portrait phones: the V2-C background and the framed poet mode cards ----
const HM_PHONE = window.matchMedia('(max-width:600px) and (orientation:portrait)');
const HMC_SIDE_FADE = .15;                             // side cards at 85% opacity (trial value; 65% was the old look)
const HMC_ART = {
  local:'assets/persian/mode-cards/card-local-saadi.webp', online:'assets/persian/mode-cards/card-online-hafez.webp',
  quick:'assets/persian/mode-cards/card-quick-khayyam.webp', nakhchin:'assets/persian/mode-cards/card-nakhchin-rumi.webp',
  homo:'assets/persian/mode-cards/card-homo-parvin.webp', daily:'assets/persian/mode-cards/card-daily-ferdowsi.webp',
  vajebaf:'assets/persian/mode-cards/card-vajebaf-dehkhoda.webp', gooyesh:'assets/persian/mode-cards/card-gooyesh-naser-khosrow.webp',
  nakhkeshi:'assets/persian/mode-cards/card-nakhkeshi-pouria.webp'
};
const HMC_LATE = ['vajebaf', 'gooyesh', 'nakhkeshi'];      // the last cards: their pictures wait until they come near the middle, so the first screen stays as light as before
const HMC_STAR = 'M24 1L27.75 5.17 32.8 2.75 34.67 8.04 40.26 7.74 39.96 13.33 45.25 15.2 42.83 20.25 47 24 42.83 27.75 45.25 32.8 39.96 34.67 40.26 40.26 34.67 39.96 32.8 45.25 27.75 42.83 24 47 20.25 42.83 15.2 45.25 13.33 39.96 7.74 40.26 8.04 34.67 2.75 32.8 5.17 27.75 1 24 5.17 20.25 2.75 15.2 8.04 13.33 7.74 7.74 13.33 8.04 15.2 2.75 20.25 5.17z';
// shared drawings: the 16-point shamseh medal (without its icon) and the flowered corner piece
const HMC_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<g id="hmcMedal"><path d="${HMC_STAR}" fill="#f1c552" stroke="#4a1a06" stroke-width="1.6" stroke-linejoin="round"/><circle cx="24" cy="24" r="17.2" fill="#fbe39a" stroke="#a8690f" stroke-width="1"/><circle cx="24" cy="24" r="14.5" fill="#13808e" stroke="#4a1a06" stroke-width="1.5"/><circle cx="24" cy="24" r="12.3" fill="none" stroke="#f8dc80" stroke-width=".9" stroke-dasharray="1.4 1.6"/></g>
<g id="hmcMedalB"><path d="M24 2c3 0 4.6 2.6 6.6 3.2 2.1.6 5-.6 7.2 1.2 2 1.8 1.4 4.8 2.4 6.8 1.1 2 3.8 3.4 3.8 6.6 0 3.4-2.4 4.6-3 6.8-.6 2.4.6 5.2-1.4 7.4-2.4 2.6-5.6 1.6-8 3.6C29.6 39.4 27.6 46 24 46s-5.6-6.6-7.6-8.4c-2.4-2-5.6-1-8-3.6-2-2.2-.8-5-1.4-7.4-.6-2.2-3-3.4-3-6.8 0-3.2 2.7-4.6 3.8-6.6 1-2 .4-5 2.4-6.8 2.2-1.8 5.1-.6 7.2-1.2C19.4 4.6 21 2 24 2z" fill="#f3c851" stroke="#8a5208" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 5.6c2.4 0 3.8 2.2 5.4 2.7 1.8.5 4.2-.5 6 1 1.6 1.5 1.1 4 2 5.6.9 1.7 3.1 2.8 3.1 5.5 0 2.8-2 3.8-2.5 5.6-.5 2 .5 4.3-1.2 6.1-2 2.2-4.6 1.3-6.6 3-1.7 1.4-3.6 6.5-6.2 6.5s-4.5-5.1-6.2-6.5c-2-1.7-4.6-.8-6.6-3-1.7-1.8-.7-4.1-1.2-6.1-.5-1.8-2.5-2.8-2.5-5.6 0-2.7 2.2-3.8 3.1-5.5.9-1.6.4-4.1 2-5.6 1.8-1.5 4.2-.5 6-1C20.2 7.8 21.6 5.6 24 5.6z" fill="url(#bMedalT)" stroke="#fff0b0" stroke-width=".9"/><circle cx="24" cy="21.5" r="12" fill="none" stroke="#f8dc80" stroke-width=".8" stroke-dasharray="1.4 1.6"/><path d="M24 40.2l2.4 2.4-2.4 2.4-2.4-2.4z" fill="#2fd3c4" stroke="#8a5208" stroke-width=".8"/></g>
<radialGradient id="bMedalT" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#1fa3a3"/><stop offset=".6" stop-color="#0d5f66"/><stop offset="1" stop-color="#073b42"/></radialGradient>
<linearGradient id="bGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#f3c851"/><stop offset="1" stop-color="#c98a1c"/></linearGradient>
<g id="hmcCorner"><path d="M1 1h21c-2 3-6 4-9 4-4 0-6 2-6 6 0 3-1 7-4 9H1z" fill="#17468f" stroke="#4a1a06" stroke-width="1.3" stroke-linejoin="round"/><path d="M2.6 2.6h14.5c-1.6 1.4-3.4 1.6-5 1.6-4.4 0-8 3.6-8 8 0 1.6-.2 3.4-1.5 5z" fill="none" stroke="#f3c95a" stroke-width="1.1"/><g transform="translate(8.2 8.2)"><g fill="#e2546b" stroke="#4a1a06" stroke-width=".6"><circle cx="0" cy="-2.6" r="1.9"/><circle cx="2.5" cy="-.8" r="1.9"/><circle cx="1.5" cy="2.1" r="1.9"/><circle cx="-1.5" cy="2.1" r="1.9"/><circle cx="-2.5" cy="-.8" r="1.9"/></g><circle r="1.3" fill="#f3c95a" stroke="#4a1a06" stroke-width=".5"/></g><path d="M15 3.6c2.4-.6 3.8.3 4.4 1.4-1.6.6-3.2.4-4.4-1.4zM3.6 15c-.6 2.4.3 3.8 1.4 4.4.6-1.6.4-3.2-1.4-4.4z" fill="#2fa36b" stroke="#4a1a06" stroke-width=".5"/></g>
</defs></svg>`;
// one card: picture (the poet art, or the mode's colour and icon until its art is made), then the dark text panel
function hmcMarkup(id, iconSvg){
  const inner = iconSvg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const medal = `<svg viewBox="0 0 48 48"><use class="b-no" href="#hmcMedal"/><use class="b-only" href="#hmcMedalB"/><g transform="translate(15 15) scale(.75)" fill="none" stroke="#FFF3D0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color:#FFF3D0">${inner}</g></svg>`;
  const ill = HMC_ART[id] ? `<img ${HMC_LATE.includes(id) ? 'data-' : ''}src="${HMC_ART[id]}" alt="" decoding="async">` : `<span class="hmc__ph"><i>${iconSvg}</i></span>`;
  const corners = [1, 2, 3, 4].map(n => `<svg class="hmc__c hmc__c--${n}" viewBox="0 0 24 24"><use href="#hmcCorner"/></svg>`).join('');
  return `<span class="hmc" aria-hidden="true"><span class="hmc__band"><span class="hmc__in"><span class="hmc__ill">${ill}</span><span class="hmc__txt">`
    + `<svg class="hmc__crest" viewBox="0 0 96 20" preserveAspectRatio="none"><path d="M0 20C18 20 26 14 34 8 40 3 44 1 48 1s8 2 14 7c8 6 16 12 34 12z" fill="#0f5a63" stroke="#f3c95a" stroke-width="2.5"/></svg>`
    + `<span class="hmc__badge">${medal}</span><span class="hmc__row"><span class="hmc__mini">${medal}</span><span class="hmc__t"></span></span><span class="hmc__d"></span>`
    + `<svg class="hmc__div" viewBox="0 0 110 10"><path d="M6 5h30M74 5h30" stroke="#c9963a" stroke-width="1" stroke-linecap="round"/><path d="M38 5c4-4 8-4 10 0-2 4-6 4-10 0zM72 5c-4-4-8-4-10 0 2 4 6 4 10 0z" fill="#2fa36b" stroke="#c9963a" stroke-width=".6"/><g transform="translate(55 5)"><circle r="1.6" fill="#f3c95a"/><g fill="#e2546b" stroke="#f3c95a" stroke-width=".5"><ellipse cx="0" cy="-2.6" rx="1.5" ry="2"/><ellipse cx="0" cy="2.6" rx="1.5" ry="2"/><ellipse cx="-2.6" cy="0" rx="2" ry="1.5"/><ellipse cx="2.6" cy="0" rx="2" ry="1.5"/></g><circle r="1.2" fill="#f3c95a"/></g><circle cx="6" cy="5" r="1.2" fill="#f3c95a"/><circle cx="104" cy="5" r="1.2" fill="#f3c95a"/></svg>`
    + `</span></span>${corners}</span></span>`;
}
// the background layers live in <body> (outside #app, so a re-render does not reload the picture); CSS shows them only on the home screen of a portrait phone
const HM_BG_PETALS = [['#f6a9c4', 9, 8, 15, 0], ['#ec7fa6', 11, 30, 17, 4], ['#fbd0de', 8, 55, 16, 9], ['#e86b95', 10, 74, 15.5, 2], ['#f8b8cf', 9, 92, 16.5, 12]];
function hmBgMount(){
  const st2b = (state.screen === 'settings' || state.screen === 'profile' || state.screen === 'setup') && HM_PHONE.matches;
  const on = (state.screen === 'home' && HM_PHONE.matches) || st2b;
  document.body.classList.toggle('hm-bg-on', on);
  document.body.classList.toggle('st2b-bg', st2b);
  if(!on) return;
  let bg = document.querySelector('.hm-bg');
  if(!bg){
    bg = document.createElement('div');
    bg.className = 'hm-bg'; bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = '<img class="hm-bg__base" alt="" decoding="async" src="assets/persian/backgrounds/home/base-v2-c.webp"><i class="hm-bg__shade hm-bg__shade--fr"></i><i class="hm-bg__shade hm-bg__shade--bt"></i><div class="hm-bg__scrim"></div><div class="hm-bg__water"></div>'
      + HM_BG_PETALS.map(([c, s, l, t, dl]) => `<i class="hm-bg__petal" style="--c:${c};--s:${s}px;--l:${l}%;--t:${t}s;--dl:${dl}s"></i>`).join('')
      + '<div class="hm-bg__birds"><svg viewBox="0 0 60 18" fill="none" stroke="#2a1a3a" stroke-width="1.6" stroke-linecap="round"><path d="M2 8q4-4 8 0q4-4 8 0"/><path d="M24 4q3-3 6 0q3-3 6 0"/><path d="M42 11q3.5-3.5 7 0q3.5-3.5 7 0"/></svg></div>';
    document.body.prepend(bg);
    const img = bg.querySelector('img');
    const ready = () => bg.classList.add('is-ready');
    if(img.decode) img.decode().then(ready, ready); else img.addEventListener('load', ready);
  }
  const r = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
  const set = (e, x, y, w, h) => Object.entries({ '--x':x, '--y':y, '--w':w, '--h':h }).forEach(([k, v]) => e.style.setProperty(k, v + 'px'));
  const fr = r('.hm2-fr'), dots = r('.hm2 > .hm2-dots'), btns = document.querySelectorAll('.hm2-extra__b');
  if(fr) set(bg.querySelector('.hm-bg__shade--fr'), fr.left - fr.width * .75, fr.top - 70, fr.width * 2.5, fr.height + 140);
  if(btns.length && dots){
    const jc = btns[btns.length - 1].getBoundingClientRect();
    set(bg.querySelector('.hm-bg__shade--bt'), jc.left - jc.width * .75, dots.top - 100, jc.width * 2.5, jc.bottom + 100 - (dots.top - 100));
  }
  // birds fly only in the empty strip between the friends row and the cards, and hide when it is under 18px
  const birds = bg.querySelector('.hm-bg__birds'), card = r('.hm2-mode.is-on .hmc') || r('.hm2-modes');
  const gap = fr && card ? card.top - fr.bottom - 6 : 0;
  birds.classList.toggle('is-on', gap >= 18);
  if(gap >= 18){ birds.style.setProperty('--by', (fr.bottom + 3) + 'px'); birds.style.setProperty('--bh', Math.min(22, gap) + 'px'); }
}
if(typeof window !== 'undefined'){
  let hmBgT = 0;
  const again = () => { clearTimeout(hmBgT); hmBgT = setTimeout(hmBgMount, 120); };
  window.addEventListener('resize', again);
  window.addEventListener('orientationchange', again);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(again);
}

// style B line icons (portrait phones only; CSS swaps them with the emoji/plain look elsewhere)
const HMB_ICO = {
  key:'<svg class="b-ico b-only" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/></svg>',
  resume:'<svg class="b-ico b-only" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4h-4"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>',
  phone:'<svg class="b-only" viewBox="0 0 24 24" fill="none" stroke="#f3c851" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/></svg>',
  invite:'<svg class="b-only" viewBox="0 0 24 24" fill="none" stroke="#fff3d0" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="8" r="3.5"/><path d="M3 20c.4-3.6 3-5.8 6.5-5.8 1.6 0 3 .5 4.1 1.3"/><path d="M18.5 13v7M15 16.5h7" stroke="#f3c851"/></svg>',
  friends:'<svg class="b-only" viewBox="0 0 24 24"><g fill="url(#bGold)" stroke="#5a3306" stroke-width="1.2" stroke-linejoin="round"><circle cx="16.6" cy="8.2" r="2.9"/><path d="M12.6 19.6c.3-3.3 2-5.3 4.4-5.3s4.2 2 4.4 5.3z"/><circle cx="9" cy="8" r="3.6"/><path d="M2.6 20.2c.3-4 2.9-6.3 6.4-6.3s6.1 2.3 6.4 6.3z"/></g></svg>',
  shop:'<svg class="b-only" viewBox="0 0 24 24"><g stroke="#5a3306" stroke-width="1.2" stroke-linejoin="round"><path d="M8.6 8.4V6.8a3.4 3.4 0 0 1 6.8 0v1.6" fill="none" stroke="#f3c851" stroke-width="2.2" stroke-linecap="round"/><path d="M4.8 8.2h14.4l-1.1 11.6a1.8 1.8 0 0 1-1.8 1.6H7.7a1.8 1.8 0 0 1-1.8-1.6z" fill="url(#bGold)"/><path d="M8.6 12.4h6.8" fill="none" stroke="#7a4a08" stroke-width="1.4" stroke-linecap="round"/></g></svg>'
};
// short portrait phones: when the home content does not fit even with the shorter cards, the page scrolls (the bottom bar stays fixed)
function hmFit(){
  const h = document.querySelector('.hm.hm2'); if(!h) return;
  h.classList.remove('b-scroll');
  if(HM_PHONE.matches && h.scrollHeight > h.clientHeight + 1) h.classList.add('b-scroll');
}
if(typeof window !== 'undefined') window.addEventListener('resize', () => requestAnimationFrame(hmFit));

function renderHome(){
  const wrap = el(`<div class="hm hm2"></div>`);

  // ---- top row: profile (right), logo (middle), settings (left) ----
  const top = el(`<div class="hm2-top"></div>`);
  const prof = loadProfile();
  const profChip = el(`<button class="hm-prof" aria-label="پروفایل">
    <span class="hm-prof__av" style="${frameStyle(prof).replace(/box-shadow:[^;]*;/,'')}">${avatarMarkup(prof)}</span>
  </button>`);
  profChip.addEventListener('click', () => { state.screen = 'profile'; render(); });
  top.appendChild(profChip);
  top.appendChild(el(`<div class="hm2-brand">${brandBadge()}<img class="hm2-logo" src="${HOME_LOGO}" alt="نخ بده" /></div>`));
  const gear = el(`<button class="hm-gear" aria-label="تنظیمات"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#EAF6FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg></button>`);
  gear.addEventListener('click', () => { state.screen = 'settings'; render(); });
  top.appendChild(gear);
  wrap.appendChild(top);

  const banner = homeBanner();
  if(banner){
    wrap.classList.add('has-banner');
    const b = el(`<div class="hm-banner hm-banner--${banner.kind}" role="status">
      <span class="hm-banner__ico" aria-hidden="true">${banner.kind === 'resume' ? banner.icon : `<span class="b-no">${banner.icon}</span>${HMB_ICO.phone}`}</span>
      <span class="hm-banner__txt">${banner.text}</span>
      ${banner.cta ? `<button class="hm-banner__cta">${banner.cta}</button>` : ''}
      <button class="hm-banner__x" aria-label="بستن"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6 L18 18 M18 6 L6 18"/></svg></button>
    </div>`);
    const cta = b.querySelector('.hm-banner__cta');
    if(cta) cta.addEventListener('click', banner.go);
    if(banner.kind === 'resume'){
      b.setAttribute('role', 'button'); b.tabIndex = 0;
      b.addEventListener('click', (ev) => { if(!ev.target.closest('.hm-banner__x')) banner.go(); });
      b.addEventListener('keydown', (ev) => { if(ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); banner.go(); } });
    }
    b.querySelector('.hm-banner__x').addEventListener('click', () => { banner.close(); render(); });
    wrap.appendChild(b);
  }

  // ---- friends ----
  const friends = loadFriends();
  const fr = el(`<section class="hm2-fr"><div class="hm2-frow"></div></section>`);
  const frow = fr.querySelector('.hm2-frow');
  const invite = el(`<button type="button" class="hm2-fr__item hm2-fr__add"><span class="hm2-fr__av"><span class="b-no">+</span>${HMB_ICO.invite}</span><small>دعوت</small></button>`);
  invite.addEventListener('click', shareGameLink);
  frow.appendChild(invite);
  friends.slice(0, 6).forEach(f => {
    const it = el(`<button type="button" class="hm2-fr__item"><span class="hm2-fr__av"></span><small></small></button>`);
    it.querySelector('.hm2-fr__av').textContent = Array.from(f.name)[0] || '؟';
    it.querySelector('small').textContent = f.name;
    it.addEventListener('click', () => { state.screen = 'friends'; render(); });
    frow.appendChild(it);
  });
  if(!friends.length) frow.appendChild(el(`<p class="hm2-fr__hint">دوستانت رو دعوت کن تا با هم بازی کنید.</p>`));
  wrap.appendChild(fr);

  // quick ways back in: a fresh game next to a saved one, and the room you left
  const quick = [];
  const sr = savedRoom();
  if(sr) quick.push([`بازگشت به اتاق ${sr.code}`, rejoinSavedRoom]);
  if(quick.length){
    const row = el(`<div class="hm-quick"></div>`);
    quick.forEach(([label, fn]) => {
      const chip = el(`<button class="hm-btn hm-btn--gold hm-qbtn"><span class="hm-btn__gloss"></span><span class="hm-out" data-text=""></span></button>`);
      const lab = chip.querySelector('.hm-out'); lab.textContent = label; lab.dataset.text = label;
      chip.addEventListener('click', fn);
      row.appendChild(chip);
    });
    wrap.appendChild(row);
  }

  // ---- the arena: the game modes as cards to swipe through, one big play button for the chosen one ----
  const dst = dailyStats();
  const MODE_ICONS = {
    local: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>',
    online: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9.5" r="2.4"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5"/><path d="M15.5 14.3c2.4.1 4.4 1.6 5 4.2"/></svg>',
    quick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3Z"/></svg>',
    nakhchin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M5 9.5c4 1.5 10 1.5 14 0M4.5 14c4.5 1.8 10.5 1.8 15 0M9 3.8c-2 5-2 11.4 0 16.4M15 3.8c2 5 2 11.4 0 16.4"/></svg>',
    homo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="8.5" height="12" rx="2"/><rect x="13" y="6" width="8.5" height="12" rx="2"/><path d="M5 12.5l1.6 1.6L9 11"/><path d="M15.5 10.5l3.5 3.5M19 10.5l-3.5 3.5"/></svg>',
    daily: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M12 13.2l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L9.1 15.3l2-.3Z" fill="currentColor"/></svg>',
    vajebaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17"/><path d="M9.2 9.2h5.6v5.6H9.2z" fill="currentColor"/></svg>',
    gooyesh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c4.3-4.4 6.5-7.8 6.5-11A6.5 6.5 0 0 0 5.5 10c0 3.2 2.2 6.6 6.5 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>',
    nakhkeshi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12h6.5M15 12h6.5"/><circle cx="12" cy="12" r="3"/><path d="M12 15v5M5.5 8.5 2.5 12l3 3.5M18.5 8.5l3 3.5-3 3.5"/></svg>'
  };
  const MODES = [
    { id:'local',  title:'روی همین گوشی',   text:'دور هم بشینید، تیم بچینید و گوشی رو دست‌به‌دست کنید.', go: () => { state.setupStep = 0; state.screen = 'setup'; render(); } },
    { id:'online', title:'آنلاین با دوستان', text:'اتاق بساز، لینکش رو بفرست و هر کی هر جا هست بیاد.', go: () => { state.screen = 'online-create'; render(); } },
    { id:'quick',  title:'بازی سریع',        text:'با فارسی‌زبان‌هایی که همین الان آنلاین‌اند بازی کن.', go: openQuick },
    { id:'nakhchin', title:'نخ‌چین',        text: ncStats().best ? `رکوردت ${faNum(ncStats().best)} امتیازه. از بین ۵۰ کلمه بهترین نخ‌ها رو بچین!` : 'از بین ۵۰ کلمه بهترین نخ‌ها رو بچین؛ یارت باید از بین ۴ گزینه کلمه رو پیدا کنه.', go: openNakhchin },
    { id:'homo',   title:'کدوم درسته؟',      text: homoStats().best ? `رکوردت ${faNum(homoStats().best)} امتیازه. حیاط یا حیات؟ صد یا سد؟` : 'حیاط یا حیات؟ صد یا سد؟ املای درست رو قبل از تموم شدن وقت پیدا کن.', go: openHomo },
    { id:'daily',  title:'حدس کلمه',         text: dst.n ? `${faNum(dst.n)} کلمه پشت‌هم! ببین تا کجا می‌تونی ادامه بدی.` : 'کلمه‌ی پنهان رو در شش حدس پیدا کن؛ هر چند تا کلمه که بخوای.', go: openDaily },
    { id:'vajebaf',   title:'واژه‌باف',  text:'جدول با نخی و دهخدا؛ دوازده جدول در سه سطح آسون، متوسط و سخت.', go: () => emOpen('vajebaf') },
    { id:'gooyesh',   title:'گویش‌گرد',  text:'سفر با نخی و ناصرخسرو؛ معنی واژه‌های محلی رو حدس بزن. (آزمایشی)', go: () => emOpen('gooyesh') },
    { id:'nakhkeshi', title:'نخ‌کشی',    text:'هم‌تیمی پوریای ولی شو و با کلمه ساختن، نخی رو بکش توی حوض!', go: () => emOpen('nakhkeshi') }
  ];
  let modeIdx = Math.max(0, MODES.findIndex(m => m.id === LS.get('homeMode', 'local')));
  const arena = el(`<div class="hm2-modes" role="listbox" aria-label="حالت بازی"><div class="hm2-modes__track"></div></div>`);
  const track = arena.querySelector('.hm2-modes__track');
  const cards = MODES.map((m, i) => {
    const c = el(`<button type="button" class="hm2-mode hm2-mode--${m.id}" role="option"><span class="hm2-mode__ill">${MODE_ICONS[m.id]}</span><span class="hm2-mode__t"></span><span class="hm2-mode__d"></span>${m.id === 'daily' && dst.n ? `<span class="hm2-mode__badge">🔥 ${faNum(dst.n)}</span>` : ''}</button>`);
    c.querySelector('.hm2-mode__t').textContent = m.title;
    c.querySelector('.hm2-mode__d').textContent = m.text;
    // the framed poet card (portrait phones only; the CSS shows either this or the plain card above)
    const hc = el(hmcMarkup(m.id, MODE_ICONS[m.id]));
    hc.querySelector('.hmc__t').textContent = m.title;
    hc.querySelector('.hmc__d').textContent = m.text;
    c.appendChild(hc);
    c.setAttribute('aria-label', `${m.title}. ${m.text}`);   // the visible text differs by screen size; screen readers get one name
    // a side card comes to the middle; the middle one starts its game
    c.addEventListener('click', () => { if(i === modeIdx) m.go(); else centre(i, true); });
    track.prepend(c);                                  // the track scrolls left-to-right: the first mode sits on the right
    return c;
  });
  arena.appendChild(el(HMC_DEFS));
  wrap.appendChild(arena);
  // short cards (under 220px) switch to the compact layout
  if(window.ResizeObserver) new ResizeObserver(() => arena.classList.toggle('is-short', cards[0].offsetHeight > 0 && cards[0].offsetHeight < 220)).observe(track);
  const dots = el(`<div class="hm2-dots" aria-hidden="true">${MODES.map(() => '<i></i>').join('')}</div>`);
  wrap.appendChild(dots);
  // the cards lean back and fade as they leave the middle (on portrait phones the side cards stay 85% opaque — a trial value)
  const fade = HM_PHONE.matches ? HMC_SIDE_FADE : .35;
  const paint = () => {
    const r = track.getBoundingClientRect(), mid = r.left + r.width / 2;
    let best = 0, bestD = 1e9;
    cards.forEach((c, i) => {
      const cr = c.getBoundingClientRect(), d = (cr.left + cr.width / 2 - mid) / cr.width;
      const k = Math.min(1, Math.abs(d));
      c.style.transform = `scale(${1 - .16 * k}) rotate(${Math.max(-1, Math.min(1, d)) * 6}deg)`;
      c.style.opacity = String(1 - fade * k);
      const late = Math.abs(d) < 2.5 && c.querySelector('img[data-src]');
      if(late){ late.src = late.dataset.src; late.removeAttribute('data-src'); }
      if(Math.abs(d) < bestD){ bestD = Math.abs(d); best = i; }
    });
    if(best !== modeIdx){ modeIdx = best; LS.set('homeMode', MODES[best].id); }
    cards.forEach((c, i) => { c.classList.toggle('is-on', i === modeIdx); c.setAttribute('aria-selected', String(i === modeIdx)); });
    dots.querySelectorAll('i').forEach((d, i) => d.classList.toggle('is-on', i === modeIdx));
  };
  const centre = (i, smooth) => {
    const c = cards[i];
    track.scrollTo({ left: track.scrollLeft + (c.getBoundingClientRect().left + c.offsetWidth / 2) - (track.getBoundingClientRect().left + track.clientWidth / 2), behavior: smooth ? 'smooth' : 'auto' });
  };
  let raf = 0;
  track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); }, { passive: true });
  requestAnimationFrame(() => { centre(modeIdx, false); paint(); });

  const play = el(`<button class="hm-btn hm-btn--gold hm2-play">
    <span class="hm-btn__gloss"></span>
    <span class="hm2-play__ico"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5.5 19 12 8 18.5 Z"/></svg></span>
    <span class="hm2-play__txt hm-out hm-out--gold" data-text="بازی کن">بازی کن</span></button>`);
  play.addEventListener('click', () => MODES[modeIdx].go());
  wrap.appendChild(play);

  const extra = el(`<div class="hm2-extra"></div>`);
  if(hasSavedGame()){
    const cont = el(`<button type="button" class="hm2-extra__b"><span class="b-no">⏯ </span>${HMB_ICO.resume}ادامه‌ی بازی قبلی</button>`);
    cont.addEventListener('click', resumeLocalGame);
    extra.appendChild(cont);
  }
  const code = el(`<button type="button" class="hm2-extra__b"><span class="b-no">🔑 </span>${HMB_ICO.key}ورود با کد</button>`);
  code.addEventListener('click', () => { state.homeSheet = 'join'; render(); });
  extra.appendChild(code);
  wrap.appendChild(extra);

  if(SHOW_BOTTOM_NAV){
    const ico = {
      profile: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c0-3.6 3.1-5.8 7-5.8s7 2.2 7 5.8"/></svg>`,
      friends: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.4" r="3.2"/><path d="M3 19.4c0-3.2 2.7-5.2 6-5.2s6 2 6 5.2"/><path d="M16.2 6.2a3 3 0 0 1 0 5.9"/><path d="M17.6 14.6c2.1.6 3.6 2.2 3.6 4.5"/></svg>`,
      home:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.2 12 4.6l8 6.6"/><path d="M6.4 10.6V19a1 1 0 0 0 1 1h9.2a1 1 0 0 0 1-1v-8.4"/></svg>`,
      cards:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="4" width="10" height="14" rx="2.2"/><path d="M6.4 6.6 4.4 16.2a2.2 2.2 0 0 0 1.7 2.6l4 .8"/></svg>`,
      shop:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5.6 8h12.8l-1 11.2a1.6 1.6 0 0 1-1.6 1.4H8.2a1.6 1.6 0 0 1-1.6-1.4Z"/><path d="M9 8V6.4a3 3 0 0 1 6 0V8"/></svg>`,
    };
    const nav = el(`<nav class="hm-nav"></nav>`);
    [['دوستان','friends',0], ['خانه','home',1], ['فروشگاه','shop',0]].forEach(([label, key, isHome]) => {
      const item = el(`<button class="hm-nav__item ${isHome ? 'is-home' : ''}">
        <span class="hm-nav__ico">${HMB_ICO[key] ? ico[key].replace('<svg ', '<svg class="b-no" ') + HMB_ICO[key] : ico[key]}</span><span class="hm-nav__lbl">${label}</span></button>`);
      if(key === 'profile') item.addEventListener('click', () => { state.screen = 'profile'; render(); });
      else if(key === 'shop' || key === 'friends' || key === 'cards') item.addEventListener('click', () => { state.shopReturn = null; state.screen = key; render(); });
      else if(!isHome) item.addEventListener('click', () => toastHome(label + ' به زودی'));
      nav.appendChild(item);
    });
    wrap.appendChild(nav);
  }

  if(state.homeSheet){
    const isJoin = state.homeSheet === 'join';
    const back = el(`<div class="hm-sheet-back" role="dialog" aria-modal="true" aria-label="${isJoin ? 'ورود به اتاق' : 'بازی جدید'}"></div>`);
    back.addEventListener('click', (e) => { if(e.target === back){ state.homeSheet = false; render(); } });
    const sheet = el(`<div class="hm-sheet"><span class="hm-sheet__grip"></span><h2>${isJoin ? 'ورود به اتاق' : 'بازی جدید'}</h2></div>`);
    if(isJoin){
      const form = el(`<form class="hm-join" novalidate>
        <label class="hm-join__lbl" for="hmCode">کد اتاق</label>
        <input class="hm-join__input hm-join__input--code" id="hmCode" type="text" dir="ltr" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" />
        <label class="hm-join__lbl" for="hmName">نام تو</label>
        <input class="hm-join__input" id="hmName" type="text" maxlength="20" autocomplete="off" />
        <div class="hm-join__err" role="alert" hidden></div>
        <button type="submit" class="hm-btn hm-btn--teal hm-sheet__opt"><span class="hm-btn__gloss"></span><span class="hm-sheet__t">ورود به اتاق</span></button>
      </form>`);
      const codeIn = form.querySelector('#hmCode'), nameIn = form.querySelector('#hmName'), err = form.querySelector('.hm-join__err');
      codeIn.value = state.joinCode || '';
      nameIn.value = LS.get('name', '') || '';
      codeIn.addEventListener('input', () => { codeIn.value = codeIn.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); err.hidden = true; });
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = codeIn.value.trim().toUpperCase(), name = nameIn.value.trim();
        if(!name || code.length < 5){
          err.textContent = !name ? 'لطفاً نام خودت رو وارد کن' : 'کد اتاق پنج حرفیه';
          err.hidden = false;
          (!name ? nameIn : codeIn).focus();
          return;
        }
        if(NBSafety.bad(name)){ err.textContent = 'این اسم مناسب نیست. یه اسم دیگه بنویس.'; err.hidden = false; nameIn.focus(); return; }
        const btn = form.querySelector('button[type=submit]');
        btn.disabled = true;
        onlineJoinRoom(code, name).then(() => {
          if(state.screen === 'online-lobby' || state.screen === 'online-board'){ state.homeSheet = false; state.joinCode = ''; }
        }).finally(() => { btn.disabled = false; });
      });
      sheet.appendChild(form);
      setTimeout(() => (codeIn.value ? nameIn : codeIn).focus(), 60);
    } else {
      const online = el(`<button class="hm-btn hm-btn--teal hm-sheet__opt"><span class="hm-btn__gloss"></span>
        <span class="hm-sheet__t">آنلاین با دوستان</span></button>`);
      online.addEventListener('click', () => { state.homeSheet = false; state.screen = 'online-create'; render(); });
      const local = el(`<button class="hm-btn hm-btn--gold hm-sheet__opt"><span class="hm-btn__gloss"></span>
        <span class="hm-sheet__t">روی همین گوشی</span></button>`);
      local.addEventListener('click', () => { state.homeSheet = false; state.screen = 'setup'; render(); });
      const quick = el(`<button class="hm-btn hm-btn--teal hm-sheet__opt"><span class="hm-btn__gloss"></span>
        <span class="hm-sheet__t">بازی سریع با فارسی‌زبان‌ها</span></button>`);
      quick.addEventListener('click', () => { state.homeSheet = false; openQuick(); });
      if(hasSavedGame()){
        // the unfinished local game is offered here, not as a message on the home screen
        const cont = el(`<button class="hm-btn hm-btn--red hm-sheet__opt"><span class="hm-btn__gloss"></span>
          <span class="hm-sheet__t">ادامه‌ی بازی قبلی</span></button>`);
        cont.addEventListener('click', () => { state.homeSheet = false; resumeLocalGame(); });
        sheet.appendChild(cont);
      }
      sheet.appendChild(quick); sheet.appendChild(online); sheet.appendChild(local);
    }
    back.appendChild(sheet);
    wrap.appendChild(back);
  }

  if(state.toast) wrap.appendChild(el(`<div class="home-toast" role="status" aria-live="polite">${state.toast}</div>`));
  return wrap;
}

function toastHome(msg){
  state.toast = msg;
  render();
  clearTimeout(window.__toastT);
  window.__toastT = setTimeout(() => { state.toast = null; if(!suDropToast() && !tvDropToast()) render(); }, 1900);
}

function fbRoomRef(path){
  const code = online.roomCode;
  return window.FB.ref(window.FB.db, path ? `rooms/${code}/${path}` : `rooms/${code}`);
}

function onlineTeamsArray(){
  const room = online.room;
  if(!room || !room.teams) return [];
  return Object.keys(room.teams).sort((a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10)).map(tid => {
    const t = room.teams[tid];
    const memberIds = Object.keys(room.players||{}).filter(pid => room.players[pid].teamId === tid).sort();
    return {
      id: tid,
      name: t.name,
      color: t.color,
      position: t.position||0,
      score: t.score||0,
      describerIdx: t.describerIdx||0,
      memberIds: memberIds,
      memberNames: memberIds.map(pid => NBSafety.clean((room.players[pid]||{}).name || '؟')),
      memberAv: memberIds.map(pid => (room.players[pid]||{}).av || null),
    };
  });
}

let onlineTicker = null;
function ensureOnlineTicker(){
  if(onlineTicker) return;
  onlineTicker = setInterval(() => {
    if(state.screen === 'online-lobby' && online.room && online.room.autoStartAt){ render(); return; }
    if(state.screen !== 'online-board') return;
    // nothing is counting down during the wheel / action-card overlay or the
    // round summary — re-rendering there only restarts their animations
    if(state.actionPickActive || state.roundEnded || state.animating) return;
    if(!state.timerRunning) return;
    syncStateFromOnlineRoom();
    if(!tickTimerOnly()) render();
  }, 1000);
}

// ---------------- ONLINE ROOM SCREENS (choose / create / join) ----------------
function roomHead(){
  return el(`<div class="setup-head"><div class="setup-brand setup-brand--logo">${brandBadge()}<img class="brand-logo" src="assets/logo.webp" alt="نخ بده" decoding="async"></div></div>`);
}

function roomField(id, label, opts){
  opts = opts || {};
  return el(`<div class="room-form__field">
    <label class="room-form__label" for="${id}">${label}</label>
    <input class="room-form__input${opts.code ? ' room-form__input--code' : ''}" type="text" id="${id}" maxlength="${opts.max || 20}" autocomplete="off"${opts.code ? ' dir="ltr" autocapitalize="characters" spellcheck="false"' : ''} />
    <div class="room-form__error" role="alert" style="display:none;"></div>
  </div>`);
}

// shows or clears the message under a field; returns true when the field is fine
function roomFieldCheck(field, ok, msg){
  const input = field.querySelector('input');
  const err = field.querySelector('.room-form__error');
  err.textContent = ok ? '' : msg;
  err.style.display = ok ? 'none' : 'block';
  input.classList.toggle('is-invalid', !ok);
  return ok;
}

// ---- step 1: choose create or join ----
function renderOnlineHome(){
  const wrap = el(`<div class="setup-page room-page"></div>`);
  wrap.appendChild(roomHead());

  wrap.appendChild(el(`<div class="room-choose__head">
    <h1 class="room-choose__title">بازی آنلاین با دوستان</h1>
    <p class="room-choose__sub">یه اتاق بساز و کدش رو برای دوستات بفرست، یا با کد دوستت وارد اتاقش شو.</p>
  </div>`));

  const createChoice = el(`<button class="room-choice room-choice--create">
    <span class="room-choice__icon"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg></span>
    <span class="room-choice__text"><span class="room-choice__label">ساخت اتاق</span><span class="room-choice__hint">میزبان بازی شو</span></span>
    <span class="room-choice__chev"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6 L8 12 L14 18"/></svg></span>
  </button>`);
  createChoice.addEventListener('click', () => { state.screen = 'online-create'; render(); });
  wrap.appendChild(createChoice);

  const joinChoice = el(`<button class="room-choice room-choice--join">
    <span class="room-choice__icon"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/></svg></span>
    <span class="room-choice__text"><span class="room-choice__label">ورود به اتاق</span><span class="room-choice__hint">با کد دوستت وارد شو</span></span>
    <span class="room-choice__chev"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6 L8 12 L14 18"/></svg></span>
  </button>`);
  joinChoice.addEventListener('click', () => { state.screen = 'online-join'; render(); });
  wrap.appendChild(joinChoice);

  const quickChoice = el(`<button class="room-choice room-choice--join">
    <span class="room-choice__icon">🌐</span>
    <span class="room-choice__text"><span class="room-choice__label">بازی سریع</span><span class="room-choice__hint">با فارسی‌زبان‌های دیگه بازی کن</span></span>
    <span class="room-choice__chev"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6 L8 12 L14 18"/></svg></span>
  </button>`);
  quickChoice.addEventListener('click', openQuick);
  wrap.appendChild(quickChoice);

  const sr = savedRoom();
  if(sr){
    const back = el(`<button class="team-card__add room-rejoin"></button>`);
    back.textContent = `بازگشت به اتاق ${sr.code}`;
    back.addEventListener('click', () => rejoinSavedRoom());
    wrap.appendChild(back);
  }
  return wrap;
}

// ---- step 2a: create a room ----
function renderOnlineCreate(){
  const wrap = el(`<div class="setup-page room-page"></div>`);
  wrap.appendChild(roomHead());

  const form = el(`<form class="team-card room-form-card" novalidate></form>`);
  form.appendChild(el(`<h2 class="set-card__title">ساخت اتاق جدید</h2>`));
  form.appendChild(el(`<p class="room-form__lead">اسمت رو بنویس. بعد از ساخت، یه کد ۵ حرفی می‌گیری که دوستات باهاش وارد می‌شن.</p>`));
  const nameField = roomField('createNameInput', 'نام تو');
  form.appendChild(nameField);
  const btn = el(`<button type="submit" class="setup-start"><span>ساخت اتاق</span></button>`);
  form.appendChild(btn);
  const nameInput = nameField.querySelector('input');
  nameInput.value = LS.get('name', '') || '';
  nameInput.addEventListener('input', () => { if(nameInput.value.trim()) roomFieldCheck(nameField, true); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    if(!roomFieldCheck(nameField, !!name, 'لطفاً اسمت رو وارد کن')){ nameInput.focus(); return; }
    if(NBSafety.bad(name)){ roomFieldCheck(nameField, false, 'این اسم مناسب نیست. یه اسم دیگه بنویس.'); nameInput.focus(); return; }
    btn.disabled = true;
    btn.firstChild.textContent = 'در حال ساخت…';
    onlineCreateRoom(name).finally(() => {
      btn.disabled = false;
      btn.firstChild.textContent = 'ساخت اتاق';
    });
  });
  wrap.appendChild(form);
  if(!nameInput.value) setTimeout(() => nameInput.focus(), 80);
  return wrap;
}

// ---- step 2b: join a friend's room ----
function renderOnlineJoin(){
  const wrap = el(`<div class="setup-page room-page"></div>`);
  wrap.appendChild(roomHead());

  const form = el(`<form class="team-card room-form-card" novalidate></form>`);
  form.appendChild(el(`<h2 class="set-card__title">ورود به اتاق دوستت</h2>`));
  form.appendChild(el(`<p class="room-form__lead">کد اتاق رو از کسی که اتاق رو ساخته بگیر.</p>`));
  const codeField = roomField('joinCodeInput', 'کد اتاق', { code: true, max: 5 });
  const nameField = roomField('joinNameInput', 'نام تو');
  form.appendChild(codeField);
  form.appendChild(nameField);
  const btn = el(`<button type="submit" class="setup-addteam"><span>ورود به اتاق</span></button>`);
  form.appendChild(btn);
  const codeInput = codeField.querySelector('input'), nameInput = nameField.querySelector('input');
  codeInput.value = state.joinCode || '';
  nameInput.value = LS.get('name', '') || '';
  codeInput.addEventListener('input', () => {
    codeInput.value = codeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if(codeInput.value.length >= 5) roomFieldCheck(codeField, true);
  });
  nameInput.addEventListener('input', () => { if(nameInput.value.trim()) roomFieldCheck(nameField, true); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = codeInput.value.trim().toUpperCase(), name = nameInput.value.trim();
    // check both fields so every problem shows at once
    const codeOk = roomFieldCheck(codeField, code.length === 5, 'کد اتاق پنج حرفیه');
    const nameOk = roomFieldCheck(nameField, !!name, 'لطفاً اسمت رو وارد کن');
    if(!codeOk){ codeInput.focus(); return; }
    if(!nameOk){ nameInput.focus(); return; }
    if(NBSafety.bad(name)){ roomFieldCheck(nameField, false, 'این اسم مناسب نیست. یه اسم دیگه بنویس.'); nameInput.focus(); return; }
    btn.disabled = true;
    btn.firstChild.textContent = 'در حال ورود…';
    onlineJoinRoom(code, name).then(() => { if(state.screen !== 'online-join') state.joinCode = ''; }).finally(() => {
      btn.disabled = false;
      btn.firstChild.textContent = 'ورود به اتاق';
    });
  });
  wrap.appendChild(form);
  setTimeout(() => (codeInput.value ? nameInput : codeInput).focus(), 80);
  return wrap;
}

// ---- quick match: play with other Persian speakers ----
state.quick = { mode: 'text', rooms: null, busy: false, err: '' };
function pubRoomsFrom(v){
  return Object.entries(v || {}).map(([code, e]) => Object.assign({ code }, e)).filter(e =>
    e && typeof e.n === 'string' && typeof e.c === 'number' && e.c >= 1 && e.c < 8 && (e.m === 'text' || e.m === 'voice') && typeof e.t === 'number' && srvNow() - e.t < 30 * 60 * 1000);
}
function openQuick(){
  state.quick.from = state.screen === 'online-home' ? 'online-home' : 'home';
  state.screen = 'online-quick';
  state.quick.err = '';
  render();
  loadQuickRooms();
}
function loadQuickRooms(){
  if(!window.FB || !window.FB.uid){ return; }
  window.FB.get(window.FB.ref(window.FB.db, 'publicRooms')).then(snap => {
    state.quick.rooms = pubRoomsFrom(snap.val()).sort((a, b) => b.c - a.c);
    if(state.screen === 'online-quick') render();
  }).catch(() => { state.quick.rooms = []; if(state.screen === 'online-quick') render(); });
}
// join the fullest open room that plays the way we want, otherwise open a new public room
// search: a search that can be given up, see dropSearch
async function quickMatch(name, mode, search, say){
  if(!fbReadyOrWarn(say)) return false;
  let rooms = [];
  try{ rooms = pubRoomsFrom((await window.FB.get(window.FB.ref(window.FB.db, 'publicRooms'))).val()); }catch(e){}
  if(search && !search.live) return false;
  rooms = rooms.filter(r => r.m === mode && r.h !== window.FB.uid).sort((a, b) => b.c - a.c);
  for(const r of rooms){
    if(await onlineJoinRoom(r.code, name, null, { silent: true, requireLobby: true, maxPlayers: 8, search })) return true;
    if(search && !search.live) return false;
  }
  return onlineCreateRoom(name, { public: true, mode, search, say });
}
function renderOnlineQuick(){
  const wrap = el(`<div class="setup-page room-page"></div>`);
  wrap.appendChild(roomHead());
  const q = state.quick;
  const form = el(`<form class="team-card room-form-card" novalidate></form>`);
  form.appendChild(el(`<h2 class="set-card__title">بازی سریع</h2>`));
  form.appendChild(el(`<p class="room-form__lead">اسمت رو بنویس و روش بازی رو انتخاب کن؛ ما یه اتاق باز پیدا می‌کنیم یا یکی می‌سازیم. وقتی ۴ نفر جمع بشن، بازی خودکار شروع می‌شه.</p>`));
  const nameField = roomField('quickNameInput', 'نام تو');
  form.appendChild(nameField);
  const nameInput = nameField.querySelector('input');
  if(drafts.quickName === undefined) drafts.quickName = LS.get('name', '') || '';
  keepInput(nameInput, 'quickName');
  const modes = el(`<div class="set-presets quick-modes"></div>`);
  [['text', '⌨️ متنی (پیشنهادی)'], ['voice', '🎙️ صحبتی']].forEach(([id, label]) => {
    const b = el(`<button type="button" class="set-chip ${q.mode === id ? 'is-on' : ''}"></button>`);
    b.textContent = label;
    b.addEventListener('click', () => { q.mode = id; render(); loadQuickRooms(); });
    modes.appendChild(b);
  });
  form.appendChild(modes);
  form.appendChild(el(`<small class="set-hint">${q.mode === 'text' ? 'با غریبه‌ها تایپ کنید؛ بدون نیاز به میکروفون.' : 'همه باید تو یه تماس صوتی باشید؛ میزبان لینکش رو می‌ذاره.'}</small>`));
  const btn = el(`<button type="submit" class="setup-start"><span>${q.busy ? 'در حال پیدا کردن…' : 'پیدا کردن بازی'}</span></button>`);
  btn.disabled = q.busy;
  form.appendChild(btn);
  const err = el(`<div class="room-form__error" role="alert" style="display:${q.err ? 'block' : 'none'};"></div>`);
  err.textContent = q.err;
  form.appendChild(err);
  form.appendChild(el(`<small class="set-hint">با ورود به بازی عمومی، رعایت ادب با بقیه رو می‌پذیری. هر پیام نامناسبی رو می‌شه گزارش یا بلاک کرد.</small>`));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim().slice(0, 20);
    if(!name){ q.err = 'لطفاً اسمت رو وارد کن'; render(); return; }
    if(NBSafety.bad(name)){ q.err = 'این اسم مناسب نیست. یه اسم دیگه بنویس.'; render(); return; }
    q.err = ''; q.busy = true; render();
    quickMatch(name, q.mode).finally(() => { q.busy = false; if(state.screen === 'online-quick') render(); });
  });
  wrap.appendChild(form);

  // open rooms you can pick yourself
  const list = el(`<div class="team-card quick-list"><h2 class="set-card__title">اتاق‌های باز</h2></div>`);
  if(q.rooms === null){
    list.appendChild(el(`<p class="room-form__lead">در حال بارگذاری…</p>`));
  } else if(!q.rooms.length){
    list.appendChild(el(`<p class="room-form__lead">الان اتاق بازی نیست. «پیدا کردن بازی» یکی می‌سازه و بقیه بهت می‌پیوندن.</p>`));
  } else {
    q.rooms.forEach(r => {
      const row = el(`<div class="quick-row"><span class="quick-row__t"></span><span class="quick-row__m"></span></div>`);
      row.querySelector('.quick-row__t').textContent = `اتاق ${NBSafety.clean(r.n)} · ${faNum(r.c)} نفر`;
      row.querySelector('.quick-row__m').textContent = r.m === 'text' ? '⌨️' : '🎙️';
      const go = el(`<button type="button" class="set-chip quick-row__go">ورود</button>`);
      go.addEventListener('click', () => {
        const name = (drafts.quickName || '').trim().slice(0, 20);
        if(!name){ q.err = 'اول اسمت رو بنویس'; render(); return; }
        if(NBSafety.bad(name)){ q.err = 'این اسم مناسب نیست. یه اسم دیگه بنویس.'; render(); return; }
        onlineJoinRoom(r.code, name, null, { silent: true, requireLobby: true, maxPlayers: 8 }).then(ok => {
          if(!ok && state.screen === 'online-quick'){ q.err = 'این اتاق پر یا شروع شده؛ دوباره امتحان کن.'; loadQuickRooms(); render(); }
        });
      });
      row.appendChild(go);
      list.appendChild(row);
    });
  }
  const refresh = el(`<button type="button" class="lobby-call__rm">تازه‌سازی فهرست</button>`);
  refresh.addEventListener('click', () => { q.rooms = null; render(); loadQuickRooms(); });
  list.appendChild(refresh);
  wrap.appendChild(list);
  return wrap;
}

// the host's steps of a friends' room, used by both of its pages
function addRoomTeam(){
  const n = onlineTeamsArray().length;
  if(n < 10) window.FB.update(fbRoomRef(`teams/t${n + 1}`), { name: 'تیم ' + (n + 1), color: TEAM_COLORS[n % TEAM_COLORS.length], position: 0, score: 0, describerIdx: 0 });
}
function goRoomStep(n){
  const locks = n === 2 && (online.room.lobbyStep | 0) <= 1;      // going on from the teams closes the room
  window.FB.update(fbRoomRef(), Object.assign({ lobbyStep: n }, locks ? roomLockPayload(true) : {}));
}
function renderOnlineLobby(){
  const wrap = el(`<div class="setup-page lobby"></div>`);
  wrap.appendChild(el(`<div class="setup-head"><div class="setup-brand setup-brand--logo">${brandBadge()}<img class="brand-logo" src="assets/logo.webp" alt="نخ بده" decoding="async"></div></div>`));
  const room = online.room;
  if(!room){
    wrap.appendChild(el(`<div class="lobby-wait">در حال اتصال به اتاق…</div>`));
    return wrap;
  }

  ensureOnlineTicker();
  // a friends' room goes through three steps (teams, words, map); a public room stays on one page
  const wiz = !room.public, step = wiz ? Math.min(3, Math.max(1, (room.lobbyStep | 0) || 1)) : 0;
  const show = (n) => !wiz || step === n;
  if(wiz){
    if(room.locked) wrap.appendChild(el(`<div class="lobby-locked">🔒 اتاق قفله؛ کس دیگه‌ای نمی‌تونه وارد بشه</div>`));
  }
  if(room.public){
    const left = room.autoStartAt ? Math.max(0, Math.ceil((room.autoStartAt - srvNow()) / 1000)) : 0;
    wrap.appendChild(el(`<div class="lobby-public">🌐 اتاق عمومی — ${room.autoStartAt
      ? `بازی تا ${faNum(left)} ثانیه‌ی دیگه شروع می‌شه`
      : 'وقتی ۴ نفر جمع بشن، بازی خودکار شروع می‌شه'}</div>`));
  }
  // ---- room code ----
  const playerCount = Object.keys(room.players || {}).length;
  const codeCard = el(`<div class="lobby-code">
    <span class="lobby-code__lbl">کد اتاق</span>
    <div class="lobby-code__val" dir="ltr">${online.roomCode}</div>
    <small class="lobby-code__hint">این کد رو به دوستات بده تا وارد بشن · ${faNum(playerCount)} نفر توی اتاقن</small>
  </div>`);
  const copyBtn = el(`<button class="lobby-code__copy">کپی کد</button>`);
  copyBtn.addEventListener('click', () => {
    const done = () => { copyBtn.textContent = 'کپی شد ✓'; setTimeout(() => { copyBtn.textContent = 'کپی کد'; }, 1500); };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(online.roomCode).then(done).catch(() => {});
    }
  });
  const shareBtn = el(`<button class="lobby-code__copy lobby-code__copy--share">دعوت دوستان</button>`);
  shareBtn.addEventListener('click', () => {
    const link = gameLink() + '?room=' + online.roomCode;
    const text = `بیا توی اتاق «نخ بده»! کد اتاق: ${online.roomCode}`;
    if(navigator.share){
      navigator.share({ title: 'نخ بده', text, url: link }).catch(() => {});
    } else if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text + '\n' + link).then(() => {
        shareBtn.textContent = 'لینک کپی شد ✓'; setTimeout(() => { shareBtn.textContent = 'دعوت دوستان'; }, 1500);
      }).catch(() => {});
    }
  });
  const codeActions = el(`<div class="lobby-code__actions"></div>`);
  codeActions.appendChild(copyBtn);
  codeActions.appendChild(shareBtn);
  codeCard.insertBefore(codeActions, codeCard.querySelector('.lobby-code__hint'));
  if(show(1)){
    wrap.appendChild(codeCard);
    wrap.appendChild(buildCallCard());
  }

  // ---- teams ----
  const teams = onlineTeamsArray();
  const myTeam = room.players[online.playerId] ? room.players[online.playerId].teamId : null;
  const unassigned = Object.keys(room.players || {}).filter(pid => !room.players[pid].teamId);

  let teamHost = wrap;
  if(show(1) && wiz && teams.length){ teamHost = el(`<div class="vs-grid"></div>`); teamHost.appendChild(buildVsBadge()); wrap.appendChild(teamHost); }
  if(show(1)){
  if(!teams.length){
    wrap.appendChild(el(`<div class="lobby-wait">${online.isHost ? 'اول چند تا تیم بساز تا بقیه بتونن بپیوندن.' : 'میزبان هنوز تیمی نساخته.'}</div>`));
  }
  teams.forEach(t => {
    const mine = myTeam === t.id;
    const block = el(`<div class="team-card lobby-team ${wiz ? 'vs-team' : ''} ${mine ? 'is-mine' : ''}" style="--tc:${t.color}"></div>`);
    block.appendChild(el(`<div class="team-card__head lobby-team__head">
      <span class="team-card__swatch" style="background:${t.color}"></span>
      <b class="lobby-team__name">${escHtml(t.name)}</b>
      <span class="lobby-team__count">${faNum(t.memberIds.length)} نفر</span>
    </div>`));
    const chips = el(`<div class="lobby-chips"></div>`);
    if(t.memberIds.length){
      t.memberIds.forEach((pid, k) => {
        const me = pid === online.playerId;
        const rd = wiz && room.players[pid] && room.players[pid].ready;
        chips.appendChild(el(`<span class="lobby-chip ${me ? 'is-me' : ''} ${rd ? 'is-ready' : ''}">${avatarHtmlFor(t.memberAv[k], t.memberNames[k])}<span class="lobby-chip__n">${rd ? '✓ ' : ''}${escHtml(t.memberNames[k])}${me ? ' (تو)' : ''}</span></span>`));
      });
    } else {
      chips.appendChild(el(`<span class="lobby-empty">هنوز کسی نیست</span>`));
    }
    block.appendChild(chips);
    if(mine){
      block.appendChild(el(`<div class="lobby-team__mine">✓ تیم توئه</div>`));
    } else {
      const joinBtn = el(`<button class="team-card__add">پیوستن به این تیم</button>`);
      joinBtn.addEventListener('click', () => {
        window.FB.update(fbRoomRef(`players/${online.playerId}`), {teamId: t.id});
      });
      block.appendChild(joinBtn);
    }
    teamHost.appendChild(block);
  });

  if(unassigned.length){
    const un = el(`<div class="lobby-unassigned"><span class="lobby-unassigned__lbl">بدون تیم</span></div>`);
    unassigned.forEach(pid => {
      const me = pid === online.playerId;
      un.appendChild(el(`<span class="lobby-chip ${me ? 'is-me' : ''}">${avatarHtmlFor(room.players[pid].av, room.players[pid].name)}<span class="lobby-chip__n">${escHtml(NBSafety.clean(room.players[pid].name))}${me ? ' (تو)' : ''}</span></span>`));
    });
    wrap.appendChild(un);
  }
  }

  // ---- ready (step 1 of a friends' room) ----
  const readyTeams = teams.filter(t => t.memberIds.length > 0);
  if(wiz && step === 1){
    const inTeams = Object.keys(room.players || {}).filter(pid => room.players[pid].teamId);
    const nReady = inTeams.filter(pid => room.players[pid].ready).length;
    const meP = room.players[online.playerId];
    if(meP && meP.teamId){
      const rb = el(`<button type="button" class="lobby-ready ${meP.ready ? 'is-on' : ''}" aria-pressed="${!!meP.ready}">${meP.ready ? '✓ آماده‌ام' : 'آماده‌ام'}</button>`);
      rb.addEventListener('click', () => { window.FB.update(fbRoomRef(`players/${online.playerId}`), { ready: !meP.ready }); });
      wrap.appendChild(rb);
    }
    if(inTeams.length) wrap.appendChild(el(`<div class="setup-note">${faNum(nReady)} از ${faNum(inTeams.length)} نفر آماده‌اند</div>`));
  }

  // ---- host / guest actions ----
  const roomPacks = Array.isArray(room.packs) && room.packs.length ? room.packs : onlinePacks();
  if(online.isHost){
    if(show(1) && teams.length < 10){
      const addTeamBtn = el(`<button class="setup-addteam">+ افزودن تیم</button>`);
      addTeamBtn.addEventListener('click', () => {
        addRoomTeam();
      });
      wrap.appendChild(addTeamBtn);
    }
    if(wiz && step === 1){
      const lk = el(`<button type="button" class="lobby-lock ${room.locked ? 'is-on' : ''}" role="switch" aria-checked="${!!room.locked}"><span>🔒 قفل اتاق<small>${room.locked ? 'کس دیگه‌ای نمی‌تونه وارد بشه' : 'هنوز هر کسی با کد می‌تونه بیاد'}</small></span><i aria-hidden="true"></i></button>`);
      lk.addEventListener('click', () => setRoomLock(!room.locked));
      wrap.appendChild(lk);
    }
    if(show(2)){
      if(wiz) wrap.appendChild(buildPackCarousel(roomPacks, ids => { window.FB.update(fbRoomRef(), { packs: ids }); }));
      else {
        const packCard = el(`<div class="team-card lobby-packs"><h2 class="set-card__title">مودهای بازی</h2></div>`);
        packCard.appendChild(buildPackPicker(roomPacks, ids => { window.FB.update(fbRoomRef(), { packs: ids }); }));
        wrap.appendChild(packCard);
      }
      wrap.appendChild(buildPlayModeCard());
    }
    if(show(3) && (wiz || MAPS.length > 1)){
      if(wiz) wrap.appendChild(buildMapViewer(mapOwned(room.mapId) ? room.mapId : selectedMapId(), id => { window.FB.update(fbRoomRef(), { mapId: id }); }));
      else {
        const mapCard = el(`<div class="team-card lobby-packs"><h2 class="set-card__title">نقشه‌ی بازی</h2></div>`);
        mapCard.appendChild(buildMapPicker(room.mapId || selectedMapId(), id => { window.FB.update(fbRoomRef(), { mapId: id }); }));
        wrap.appendChild(mapCard);
      }
    }
    if(wiz){
      if(step === 1){
        wrap.appendChild(buildSetupNav({ label: 'تایید و ادامه', disabled: readyTeams.length < 2, onNext: () => goRoomStep(2) }));
        if(readyTeams.length < 2) wrap.appendChild(el(`<div class="setup-note">حداقل ۲ تیم با عضو لازمه</div>`));
      } else if(step === 2){
        wrap.appendChild(buildSetupNav({ onPrev: () => goRoomStep(1), label: 'ادامه', onNext: () => goRoomStep(3) }));
      } else {
        wrap.appendChild(buildSetupNav({ onPrev: () => goRoomStep(2), label: 'شروع بازی برای همه', start: true, disabled: readyTeams.length < 2, onNext: () => startOnlineGame() }));
      }
    } else {
      const startBtn = el(`<button class="setup-start"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5.5 19 12 8 18.5 Z"/></svg><span>شروع بازی برای همه</span></button>`);
      startBtn.disabled = readyTeams.length < 2;
      startBtn.addEventListener('click', () => { startOnlineGame(); });
      wrap.appendChild(startBtn);
      if(readyTeams.length < 2) wrap.appendChild(el(`<div class="setup-note">حداقل ۲ تیم با عضو لازمه</div>`));
    }
  } else {
    if(show(2)){
      if(Array.isArray(room.packs) && room.packs.length){
        const names = WORD_PACKS.filter(p => room.packs.includes(p.id)).map(p => p.icon + ' ' + p.name).join('، ');
        const info = el(`<div class="team-card lobby-packs"><h2 class="set-card__title">مودهای بازی</h2><p class="lobby-packs__list"></p></div>`);
        info.querySelector('.lobby-packs__list').textContent = names;
        wrap.appendChild(info);
      }
      wrap.appendChild(buildPlayModeCard());
    }
    if(show(3) && room.mapId){ const mm = MAPS.find(x => x.id === room.mapId); if(mm){ const mi = el(`<div class="team-card lobby-packs"><h2 class="set-card__title">نقشه‌ی بازی</h2><p class="lobby-packs__list"></p></div>`); mi.querySelector('.lobby-packs__list').textContent = '🗺️ ' + mm.name; wrap.appendChild(mi); } }
    wrap.appendChild(el(`<div class="lobby-wait">${wiz ? `میزبان داره ${['', 'تیم‌ها', 'کلمه‌ها', 'نقشه'][step]} رو آماده می‌کنه…` : 'منتظر شروع بازی از طرف میزبان…'}</div>`));
  }

  const leaveBtn = el(`<button class="play-leave">خروج از اتاق</button>`);
  leaveBtn.addEventListener('click', onlineLeaveRoom);
  wrap.appendChild(leaveBtn);
  return wrap;
}

function startOnlineGame(){
  const teams = onlineTeamsArray().filter(t => t.memberIds.length > 0);
  if(teams.length < 2) return;
  const updates = {
    lobbyStep: 1,
    phase: 'playing',
    currentTeamId: teams[0].id,
    currentCardIdx: 0,
    wordSeed: Math.floor(Math.random() * 2147483646) + 1,
    packs: (online.room && Array.isArray(online.room.packs) && online.room.packs.length) ? online.room.packs : onlinePacks(),
    mapId: (online.room && online.room.mapId) || selectedMapId(),
    roundEndAt: null,
    correctCount: 0,
    skipCount: 0,
    roundEnded: false,
    actionPickActive: false,
    actionRevealedIdx: null,
    actionChosenCardIdx: null,
    winnerTeamId: null,
    lastRoundSummary: null,
    feed: null,
    lastCorrect: null,
    autoStartAt: null,
  };
  teams.forEach(t => {
    updates[`teams/${t.id}/position`] = 0;
    updates[`teams/${t.id}/score`] = 0;
    updates[`teams/${t.id}/describerIdx`] = 0;
  });
  window.FB.update(fbRoomRef(), updates);
}

function syncStateFromOnlineRoom(){
  const room = online.room;
  if(!room) return;
  setActiveMap(room.mapId || 'iran');
  const teams = onlineTeamsArray();
  state.teams = teams.map(t => ({
    id: t.id, name: t.name, color: t.color, position: t.position, score: t.score,
    describerIdx: t.describerIdx, members: t.memberNames.length ? t.memberNames : ['—'],
    memberIds: t.memberIds, memberAv: t.memberAv, timerOverride: room.teams[t.id].timerOverride || null,
    mods: room.teams[t.id].mods || {},
  }));
  const curIdx = state.teams.findIndex(t => t.id === room.currentTeamId);
  state.currentTeamIdx = curIdx >= 0 ? curIdx : 0;
  // the clock ring is scaled by the current team's timerOverride: online that is this round's length
  const curTeam = state.teams[state.currentTeamIdx];
  const roundTotal = (room.roundEndAt && room.roundTotal) ? room.roundTotal : ((curTeam && curTeam.timerOverride) || onlineBaseSec());
  if(curTeam) curTeam.timerOverride = roundTotal;
  state.correctCount = room.correctCount || 0;
  state.skipCount = room.skipCount || 0;
  state.roundEnded = !!room.roundEnded;
  state.foulCount = room.foulCount || 0;
  state.foulPending = !!room.foulPending;
  state.actionPickActive = !!room.actionPickActive;
  if(!state.actionPickActive){ resetWheel(); }
  else { state.wheelSpun = !!room.wheelSpun; }
  state.actionRevealedIdx = (room.actionRevealedIdx === undefined) ? null : room.actionRevealedIdx;
  state.actionChosenCard = (room.actionChosenCardIdx !== null && room.actionChosenCardIdx !== undefined) ? (ACTION_CARDS[room.actionChosenCardIdx] || null) : null;
  state.lastRoundSummary = room.lastRoundSummary || null;
  const curCardIdx = (room.currentCardIdx===undefined || room.currentCardIdx===null) ? 0 : room.currentCardIdx;
  state.currentCard = onlineWordAt(curCardIdx, room.wordSeed);
  if(room.winnerTeamId){
    const wt = state.teams.find(t => t.id === room.winnerTeamId);
    if(wt && !state.winner){ sfxVictory(); }
    state.winner = wt || null;
  } else {
    state.winner = null;
  }
  if(room.roundEndAt){
    state.timeLeft = Math.max(0, Math.ceil((room.roundEndAt - (room.foulPending ? (room.foulPausedAt || srvNow()) : srvNow()))/1000));
    state.timerRunning = state.timeLeft > 0;
  } else {
    state.timeLeft = roundTotal;
    state.timerRunning = false;
  }
}

function onlineMyTeamId(){
  const room = online.room;
  return room && room.players && room.players[online.playerId] ? room.players[online.playerId].teamId : null;
}

function onlineStartTimer(){
  const t = currentTeam();
  const nextCardIdx = onlineNextWordIdx();
  const myTeamRoom = online.room && online.room.teams && online.room.teams[t.id];
  const dur = (myTeamRoom && myTeamRoom.timerOverride) || onlineBaseSec();
  const endAt = srvNow() + dur*1000;
  window.FB.update(fbRoomRef(), { roundEndAt: endAt, roundTotal: dur, [`teams/${t.id}/timerOverride`]: null, correctCount: 0, skipCount: 0, foulCount: 0, foulPending: false, foulPausedAt: null, currentCardIdx: nextCardIdx, feed: null, lastCorrect: null });
  ensureOnlineLocalCountdown();
}

let onlineFinishTimeout = null;
// Every phone watches the round's deadline, so the round still ends when the describer's phone
// drops or reloads. The describer's phone acts first; the others only step in a moment later.
function ensureOnlineLocalCountdown(){
  if(onlineFinishTimeout){ clearTimeout(onlineFinishTimeout); onlineFinishTimeout = null; }
  const room = online.room;
  if(!room || !room.roundEndAt || room.foulPending) return;   // a foul freezes the round
  const t = onlineTeamsArray().find(x => x.id === room.currentTeamId);
  const mine = !!(t && t.memberIds.length && t.memberIds[(t.describerIdx || 0) % t.memberIds.length] === online.playerId);
  const wait = Math.max(0, room.roundEndAt - srvNow()) + (mine ? 150 : 2500);
  onlineFinishTimeout = setTimeout(() => {
    onlineFinishTimeout = null;
    const r = online.room;
    if(!r || !r.roundEndAt || r.foulPending) return;
    if(r.roundEndAt <= srvNow() + 200) finishRoundOnline();
    else ensureOnlineLocalCountdown();
  }, wait);
}

function onlineCorrect(){
  if(!state.timerRunning || state.foulPending) return;
  sfxCorrect();
  const nextCardIdx = onlineNextWordIdx();
  window.FB.update(fbRoomRef(), { correctCount: (state.correctCount||0)+1, currentCardIdx: nextCardIdx });
}
function onlineFoul(){
  if(!state.timerRunning || state.foulPending) return;
  sfxWrong();
  // everyone's clock has to stop, so we record when the pause began and
  // push the deadline back by the same amount when play resumes
  window.FB.update(fbRoomRef(), { foulPending: true, foulPausedAt: srvNow() });
}

function onlineResolveFoul(counted){
  const room = online.room;
  if(!room || !room.foulPending) return;
  const pausedFor = Math.max(0, srvNow() - (room.foulPausedAt || srvNow()));
  const updates = {
    foulPending: false,
    foulPausedAt: null,
    roundEndAt: (room.roundEndAt || srvNow()) + pausedFor
  };
  if(counted) updates.foulCount = (room.foulCount || 0) + 1;
  window.FB.update(fbRoomRef(), updates);
}

function onlineSkip(){
  if(!state.timerRunning || state.foulPending) return;
  sfxWrong();
  const nextCardIdx = onlineNextWordIdx();
  window.FB.update(fbRoomRef(), { skipCount: (state.skipCount||0)+1, currentCardIdx: nextCardIdx });
}

function finishRoundOnline(){
  const room = online.room;
  if(!room || !room.roundEndAt) return;
  const t = currentTeam();
  const outcome = computeRoundOutcome(t, room.correctCount||0, room.skipCount||0, room.foulCount||0);
  const scoreChange = outcome.scoreChange;
  const moved = outcome.moved;
  const newPos = Math.max(0, Math.min(t.position + moved, state.trackLength - 1));
  const newScore = t.score + scoreChange;
  const updates = {};
  updates[`teams/${t.id}/position`] = newPos;
  updates[`teams/${t.id}/score`] = newScore;
  updates[`teams/${t.id}/mods`] = {}; // clear one-round mods after use (shieldAttack intentionally dropped too if unused this round in v1)
  updates['roundEndAt'] = null;
  updates['lastRoundSummary'] = { teamName: t.name, correct: room.correctCount||0, skip: room.skipCount||0, foul: room.foulCount||0, scoreChange, moved, landedCell: newPos };
  if(newPos >= state.trackLength - 1){
    updates['winnerTeamId'] = t.id;
    updates['roundEnded'] = false;
  } else if(state.obstacles.includes(newPos)){
    updates['actionPickActive'] = true;
    updates['actionRevealedIdx'] = null;
    updates['actionChosenCardIdx'] = drawActionCard();
    updates['wheelSpun'] = false;
    updates['roundEnded'] = false;
  } else {
    updates['roundEnded'] = true;
  }
  window.FB.update(fbRoomRef(), updates);
}

function computeActionEffectUpdates(effect, selfTeam, targetTeam){
  const updates = {};
  if(!effect) return updates;
  if(effect.attack && targetTeam && targetTeam.mods && targetTeam.mods.shieldAttack){
    updates[`teams/${targetTeam.id}/mods/shieldAttack`] = false;
    return updates;
  }
  switch(effect.type){
    case 'moveNow':
      updates[`teams/${selfTeam.id}/position`] = Math.max(0, Math.min(selfTeam.position + effect.delta, state.trackLength-1));
      break;
    case 'timeBonusSelf':
      updates[`teams/${selfTeam.id}/timerOverride`] = onlineBaseSec() + effect.seconds;
      break;
    case 'timeStealChoose':
      if(targetTeam) updates[`teams/${targetTeam.id}/timerOverride`] = Math.max(10, onlineBaseSec() - effect.seconds);
      updates[`teams/${selfTeam.id}/timerOverride`] = onlineBaseSec() + effect.seconds;
      break;
    case 'shieldFirstNegative':
      updates[`teams/${selfTeam.id}/mods/shieldNegative`] = true;
      break;
    case 'doubleFirstCorrect':
      updates[`teams/${selfTeam.id}/mods/doubleFirstCorrect`] = true;
      break;
    case 'bonusIfScoreAtLeast':
      updates[`teams/${selfTeam.id}/mods/bonusThreshold`] = effect.threshold;
      updates[`teams/${selfTeam.id}/mods/bonusAmount`] = effect.bonus;
      break;
    case 'perSkipPenaltyChoose':
      if(targetTeam) updates[`teams/${targetTeam.id}/mods/skipPenalty`] = effect.penalty;
      break;
    case 'blockSkipChoose':
      if(targetTeam) updates[`teams/${targetTeam.id}/mods/blockSkip`] = true;
      break;
    case 'blockMoveChoose':
      if(targetTeam) updates[`teams/${targetTeam.id}/mods/blockMoveThreshold`] = effect.threshold;
      break;
    case 'shieldNextAttack':
      updates[`teams/${selfTeam.id}/mods/shieldAttack`] = true;
      break;
    default: break;
  }
  return updates;
}

function onlineContinueNextTurn(effectUpdates){
  resetMapCamera();
  const room = online.room;
  const teams = onlineTeamsArray();
  const t = currentTeam();
  const nextDescriberIdx = ((t.describerIdx||0) + 1);
  const curIdx = teams.findIndex(x => x.id === t.id);
  const nextTeam = teams[(curIdx+1) % teams.length];
  const nextCardIdx = onlineNextWordIdx();
  const updates = Object.assign({
    [`teams/${t.id}/describerIdx`]: nextDescriberIdx,
    currentTeamId: nextTeam.id,
    currentCardIdx: nextCardIdx,
    roundEnded: false,
    actionPickActive: false,
    actionRevealedIdx: null,
    actionChosenCardIdx: null,
    feed: null,
    lastCorrect: null,
  }, effectUpdates || {});
  window.FB.update(fbRoomRef(), updates);
}

// ---------------- ONLINE: group call link + text mode ----------------
// The game is spoken, so players need a call. We don't run one: the host drops the link of
// any call (WhatsApp, Telegram, Google Meet...) into the room and everyone gets a join button.
function safeCallUrl(u){
  try{
    if(typeof u !== 'string' || u.length > 300) return null;
    const x = new URL(u.trim());
    return x.protocol === 'https:' ? x.href : null;
  }catch(e){ return null; }
}
function buildCallCard(){
  const room = online.room || {};
  const url = safeCallUrl(room.callUrl);
  const card = el(`<div class="team-card lobby-call"><h2 class="set-card__title">تماس صوتی</h2></div>`);
  const link = gameLink() + '?room=' + online.roomCode;
  const msg = `بیا توی اتاق «نخ بده»! کد اتاق: ${online.roomCode}`;
  if(url){
    const host = new URL(url).hostname.replace(/^www\./, '');
    card.appendChild(el(`<p class="lobby-call__txt">میزبان یه تماس گروهی گذاشته. وارد شو تا همدیگه رو بشنوید.</p>`));
    const a = el(`<a class="lobby-call__join" target="_blank" rel="noopener noreferrer"><span>پیوستن به تماس</span><small dir="ltr"></small></a>`);
    a.href = url;
    a.querySelector('small').textContent = host;
    card.appendChild(a);
  } else {
    card.appendChild(el(`<p class="lobby-call__txt">${online.isHost
      ? 'بازی با حرف زدنه. یه تماس گروهی بساز (واتس‌اپ، تلگرام یا Google Meet) و لینکش رو اینجا بذار تا بقیه با یه دکمه وارد بشن.'
      : 'میزبان هنوز لینک تماسی نذاشته. می‌تونید خودتون هم تو واتس‌اپ یا تلگرام تماس بگیرید.'}</p>`));
  }
  if(online.isHost){
    const quick = el(`<div class="lobby-call__quick"></div>`);
    const mk = (label, href) => { const a = el(`<a class="lobby-call__q" target="_blank" rel="noopener noreferrer"></a>`); a.textContent = label; a.href = href; return a; };
    quick.appendChild(mk('ساخت تماس Google Meet', 'https://meet.google.com/new'));
    quick.appendChild(mk('ارسال به تلگرام', 'https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + encodeURIComponent(msg)));
    quick.appendChild(mk('ارسال به واتس‌اپ', 'https://wa.me/?text=' + encodeURIComponent(msg + '\n' + link)));
    card.appendChild(quick);
    const form = el(`<form class="lobby-call__form" autocomplete="off"><input class="room-form__input lobby-call__in" type="url" dir="ltr" placeholder="https://… لینک تماس رو اینجا بذار" maxlength="300"><button type="submit" class="lobby-call__save">ذخیره</button></form>`);
    keepInput(form.querySelector('input'), 'callUrl');
    const err = el(`<div class="lobby-call__err" role="alert" hidden>لینک باید با https شروع بشه.</div>`);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = safeCallUrl(form.querySelector('input').value);
      if(!v){ err.hidden = false; return; }
      err.hidden = true;
      drafts.callUrl = '';
      window.FB.update(fbRoomRef(), { callUrl: v });
    });
    card.appendChild(form);
    card.appendChild(err);
    if(url){
      const rm = el(`<button class="lobby-call__rm" type="button">حذف لینک تماس</button>`);
      rm.addEventListener('click', () => { window.FB.update(fbRoomRef(), { callUrl: null }); });
      card.appendChild(rm);
    }
  }
  return card;
}

const ROUND_CHOICES = [60, 90, 120, 180];
function buildPlayModeCard(){
  const room = online.room || {};
  const mode = room.mode === 'text' ? 'text' : 'voice';
  const sec = onlineBaseSec();
  const card = el(`<div class="team-card lobby-mode"><h2 class="set-card__title">روش بازی</h2></div>`);
  if(online.isHost){
    const modes = el(`<div class="set-presets"></div>`);
    [['voice', '🎙️ صحبتی'], ['text', '⌨️ متنی']].forEach(([id, label]) => {
      const b = el(`<button type="button" class="set-chip ${mode === id ? 'is-on' : ''}"></button>`);
      b.textContent = label;
      b.addEventListener('click', () => {
        const upd = { mode: id };
        if(id === 'text' && sec < 120) upd.roundSec = 120;   // typing is slower than talking
        window.FB.update(fbRoomRef(), upd);
      });
      modes.appendChild(b);
    });
    card.appendChild(modes);
  } else {
    card.appendChild(el(`<p class="lobby-packs__list">${mode === 'text' ? '⌨️ متنی' : '🎙️ صحبتی'}</p>`));
  }
  card.appendChild(el(`<small class="set-hint">${mode === 'text'
    ? 'توضیح‌دهنده سرنخ رو تایپ می‌کنه و هم‌تیمی‌ها حدسشون رو تایپ می‌کنن. حدس درست خودکار ثبت می‌شه و سرنخی که خود کلمه رو داشته باشه ارسال نمی‌شه.'
    : 'توضیح‌دهنده با صدا توضیح می‌ده (بهتره همه تو یه تماس باشید).'}</small>`));
  card.appendChild(el(`<h2 class="set-card__title lobby-mode__sub">زمان هر راند</h2>`));
  if(online.isHost){
    const row = el(`<div class="set-presets"></div>`);
    ROUND_CHOICES.forEach(v => {
      const b = el(`<button type="button" class="set-chip ${sec === v ? 'is-on' : ''}">${faNum(v)}</button>`);
      b.addEventListener('click', () => { window.FB.update(fbRoomRef(), { roundSec: v }); });
      row.appendChild(b);
    });
    card.appendChild(row);
  } else {
    card.appendChild(el(`<p class="lobby-packs__list">${faNum(sec)} ثانیه</p>`));
  }
  return card;
}

// ---- report and block ----
// Blocking is local (that player's messages are hidden on this phone). A report sends the
// message to the developers' inbox in the database; clients can write it but never read it.
function blockedMap(){ const b = LS.get('blocked', {}); return b && typeof b === 'object' ? b : {}; }
function isBlocked(uid){ return !!uid && !!blockedMap()[uid]; }
function blockPlayer(uid, name){
  const b = blockedMap(); b[uid] = { n: String(name || '').slice(0, 20), at: Date.now() };
  const keys = Object.keys(b); if(keys.length > 200) delete b[keys[0]];
  LS.set('blocked', b);
}
function reportMessage(m){
  if(!window.FB || !window.FB.uid) return;
  const id = 'r' + srvNow().toString(36) + Math.random().toString(36).slice(2, 6);
  window.FB.set(window.FB.ref(window.FB.db, 'reports/' + id), {
    r: String(online.roomCode || '').slice(0, 5), u: String(m.p || '').slice(0, 40), n: String(m.n || '').slice(0, 20),
    t: String(m.t || '').slice(0, 80), b: window.FB.uid, at: srvNow(),
  }).catch(() => {});
}
function openReportSheet(m){
  const back = el(`<div class="rp-back" role="dialog" aria-modal="true"></div>`);
  const sheet = el(`<div class="rp-sheet"><h3 class="rp-sheet__t">گزارش یا بلاک</h3><p class="rp-sheet__who"></p><p class="rp-sheet__msg"></p></div>`);
  sheet.querySelector('.rp-sheet__who').textContent = NBSafety.clean(String(m.n || '').slice(0, 20));
  sheet.querySelector('.rp-sheet__msg').textContent = NBSafety.clean(String(m.t || '').slice(0, 80));
  const close = () => { back.remove(); patchTextFeed(); };
  const mk = (label, cls, fn) => { const b = el(`<button type="button" class="rp-btn ${cls}"></button>`); b.textContent = label; b.addEventListener('click', fn); sheet.appendChild(b); };
  mk('گزارش پیام و بلاک این بازیکن', 'rp-btn--danger', () => { reportMessage(m); blockPlayer(m.p, m.n); close(); });
  mk('فقط بلاک (پیام‌هاش دیده نشه)', '', () => { blockPlayer(m.p, m.n); close(); });
  mk('انصراف', 'rp-btn--ghost', () => back.remove());
  back.addEventListener('click', (e) => { if(e.target === back) back.remove(); });
  back.appendChild(sheet);
  document.body.appendChild(back);
}

// ---- text mode: typed clues and guesses ----
// (nbNorm / nbParts live in safety.js)
// true when a clue gives the word away: it contains the whole word, or (for a
// several-word card) one of its words on its own
function clueHasWord(clue, word){
  const wn = nbNorm(word), cn = nbNorm(clue);
  if(wn.length >= 2 && cn.includes(wn)) return true;
  const wp = nbParts(word);
  if(wp.length > 1){
    const cp = nbParts(clue);
    return wp.some(p => p.length >= 3 && cp.includes(p));
  }
  return false;
}

let tpLastSend = 0;
function onlineTextSend(kind, text){
  const room = online.room;
  text = String(text || '').trim().slice(0, 80);
  if(!room || !text) return 'empty';
  if(NBSafety.bad(text)) return 'bad';
  if(kind === 'c' && clueHasWord(text, onlineWordAt(room.currentCardIdx || 0, room.wordSeed))) return 'word';
  if(Date.now() - tpLastSend < 350) return 'fast';
  tpLastSend = Date.now();
  const me = (room.players && room.players[online.playerId]) || {};
  const key = 'm' + srvNow().toString(36) + Math.random().toString(36).slice(2, 5);
  window.FB.set(fbRoomRef('feed/' + key), { c: room.currentCardIdx || 0, p: online.playerId, n: String(me.name || online.playerName || '').slice(0, 20), k: kind, t: text });
  return null;
}

// Only the describer's phone judges guesses (it is the one that already moves the
// round forward), so two teammates guessing at once can never count twice.
const tpJudged = new Set();
function onlineTextJudge(){
  const room = online.room;
  if(!room || room.mode !== 'text' || !room.feed || !room.roundEndAt || room.foulPending || room.roundEnded) return;
  if(room.roundEndAt <= srvNow()) return;
  const t = onlineTeamsArray().find(x => x.id === room.currentTeamId);
  if(!t || !t.memberIds.length) return;
  if(t.memberIds[(t.describerIdx || 0) % t.memberIds.length] !== online.playerId) return;
  const cur = room.currentCardIdx || 0;
  const word = onlineWordAt(cur, room.wordSeed);
  const wn = nbNorm(word);
  for(const k of Object.keys(room.feed).sort()){
    const m = room.feed[k];
    if(!m || m.k !== 'g' || m.c !== cur || m.ok || tpJudged.has(k)) continue;
    const g = room.players && room.players[m.p];
    if(!g || g.teamId !== t.id || m.p === online.playerId) continue;   // only teammates guess
    tpJudged.add(k);
    if(nbNorm(m.t) === wn){
      sfxCorrect();
      window.FB.update(fbRoomRef(), {
        correctCount: (room.correctCount || 0) + 1,
        currentCardIdx: cur + 1,
        ['feed/' + k + '/ok']: true,
        lastCorrect: { c: cur, w: word, n: String(m.n || '') },
      });
      return;
    }
  }
}

function buildTextFeed(room){
  const cur = room.currentCardIdx || 0;
  const box = el(`<div class="tp-feed" aria-live="polite"></div>`);
  const lc = room.lastCorrect;
  if(lc && lc.c === cur - 1){
    const ok = el(`<div class="tp-ok"></div>`);
    ok.textContent = `✓ «${lc.w}» درست بود${lc.n ? ' — ' + NBSafety.clean(String(lc.n).slice(0, 20)) : ''}`;
    box.appendChild(ok);
  }
  const msgs = Object.keys(room.feed || {}).sort().map(k => room.feed[k]).filter(m => m && m.c === cur && (m.k === 'c' || m.k === 'g') && !isBlocked(m.p)).slice(-8);
  if(!msgs.length && !(lc && lc.c === cur - 1)){
    box.appendChild(el(`<div class="tp-empty">${state.timerRunning ? 'هنوز سرنخی نیومده…' : 'بعد از شروع تایمر، سرنخ‌ها و حدس‌ها اینجا نشون داده می‌شن.'}</div>`));
  }
  msgs.forEach(m => {
    const b = el(`<div class="tp-msg ${m.k === 'c' ? 'tp-msg--clue' : 'tp-msg--guess'} ${m.ok ? 'is-ok' : ''}"><b class="tp-msg__n"></b><span class="tp-msg__t"></span></div>`);
    b.querySelector('.tp-msg__n').textContent = (m.k === 'c' ? '💡 ' : '') + NBSafety.clean(String(m.n || '').slice(0, 20));
    b.querySelector('.tp-msg__t').textContent = NBSafety.clean(String(m.t || '').slice(0, 80));
    if(m.p && m.p !== online.playerId){
      const flag = el(`<button type="button" class="tp-flag" aria-label="گزارش یا بلاک">⚑</button>`);
      flag.addEventListener('click', () => openReportSheet(m));
      b.appendChild(flag);
    }
    box.appendChild(b);
  });
  return box;
}
function patchTextFeed(){
  const old = document.querySelector('.tp-feed');
  if(!old || !online.room) return false;
  old.replaceWith(buildTextFeed(online.room));
  return true;
}

function buildTextPlay(isDescriber, isTurnTeam){
  const room = online.room;
  const box = el(`<div class="tp"></div>`);
  box.appendChild(buildTextFeed(room));
  if(!isDescriber && !isTurnTeam) return box;      // the rival team only watches
  const kind = isDescriber ? 'c' : 'g';
  const active = state.timerRunning && !state.foulPending;
  const form = el(`<form class="tp-form" autocomplete="off"><input class="tp-input" type="text" maxlength="80" enterkeyhint="send" autocapitalize="off"><button class="tp-send" type="submit">ارسال</button></form>`);
  const inp = form.querySelector('input');
  keepInput(inp, isDescriber ? 'tpClue' : 'tpGuess');
  inp.disabled = !active;
  inp.placeholder = !active ? 'منتظر شروع تایمر…' : (isDescriber ? 'سرنخ بنویس (نه خود کلمه!)' : 'حدست رو بنویس');
  form.querySelector('button').disabled = !active;
  const err = el(`<div class="tp-err" role="alert" hidden></div>`);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const r = onlineTextSend(kind, inp.value);
    if(r === 'word'){ err.textContent = 'سرنخ نباید خود کلمه (یا بخشی از اون) رو داشته باشه.'; err.hidden = false; return; }
    if(r === 'bad'){ err.textContent = 'لطفاً مؤدبانه بنویس.'; err.hidden = false; return; }
    err.hidden = true;
    if(r === null){ drafts[isDescriber ? 'tpClue' : 'tpGuess'] = ''; inp.value = ''; }
  });
  box.appendChild(form);
  box.appendChild(err);
  return box;
}

function renderOnlineBoard(){
  ensureOnlineTicker();
  syncStateFromOnlineRoom();
  const wrap = el(`<div class="play-screen"></div>`);
  const room = online.room;
  if(!room || !state.teams.length){
    wrap.appendChild(el(`<div class="card">در حال بارگذاری بازی…</div>`));
    return wrap;
  }

  if(state.winner){
    wrap.appendChild(renderWinner());
    const backBtn = el(`<button class="btn btn-ghost">خروج از اتاق</button>`);
    backBtn.addEventListener('click', onlineLeaveRoom);
    wrap.appendChild(backBtn);
    return wrap;
  }

  const t = currentTeam();
  const myTeamId = onlineMyTeamId();
  const isTurnTeam = myTeamId === t.id;
  const describerPid = t.memberIds && t.memberIds.length ? t.memberIds[(t.describerIdx||0) % t.memberIds.length] : null;
  const isDescriber = isTurnTeam && describerPid === online.playerId;

  let roleLabel = 'ناظر (تیم دیگر)';
  if(isDescriber) roleLabel = 'توضیح‌دهنده';
  else if(isTurnTeam) roleLabel = 'هم‌تیمی توضیح‌دهنده';

  const header = el(`<div class="play-head"></div>`);
  header.appendChild(el(`<div class="play-turn"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7.5.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM9 13c-3.3 0-6 1.8-6 4v2h12v-2c0-2.2-2.7-4-6-4Zm7.5.5c-.7 0-1.4.1-2 .3 1.2 1 2 2.3 2 3.7V19H22v-1.8c0-2-2.4-3.7-5.5-3.7Z"/></svg><span>نوبت ${escHtml(t.name)}</span></div>`));
  header.appendChild(el(`<div class="play-brand play-brand--logo">${brandBadge()}<img class="brand-logo" src="assets/logo.webp" alt="نخ بده" decoding="async"></div>`));
  header.classList.add('play-head--nb'); header.prepend(nbUI.round('back', 'برگشت', goBack)); header.append(nbUI.round('help', 'روش بازی', groupHelp));
  wrap.appendChild(header);

  const status = el(`<div class="play-status"></div>`);
  status.appendChild(el(`<div class="play-status__item"><svg viewBox="0 0 24 24" width="16" height="16" fill="#E9B94C"><path d="M12 3 2.5 11h2.3v9h5.1v-5.6h4.2V20h5.1v-9h2.3L12 3Z"/></svg><span>خانه ${faNum(t.position + 1)} از ${faNum(state.trackLength)}</span></div>`));
  status.appendChild(el(`<span class="play-status__sep"></span>`));
  const dIdx = t.memberIds && t.memberIds.length ? (t.describerIdx||0) % t.memberIds.length : -1;
  const dName = dIdx >= 0 ? (t.members[dIdx] || '') : '';
  status.appendChild(el(`<div class="play-status__item play-status__role">${dIdx >= 0 ? avatarHtmlFor(t.memberAv && t.memberAv[dIdx], dName) : ''}<span>${roleLabel}</span></div>`));
  wrap.appendChild(status);

  if(state.roundEnded){
    const pendingAction = state.actionPickActive;
    wrap.appendChild(buildRoundResult(() => {
      // only clear the summary; the action phase advances the turn
      if(pendingAction){ window.FB.update(fbRoomRef(), { roundEnded: false }); return; }
      onlineContinueNextTurn();
    }, pendingAction ? 'روی خونه‌ی ویژه افتادی — برو سراغ گردونه' : null));
    return wrap;
  }

  if(state.actionPickActive){
    const s = state.lastRoundSummary || {};
    wrap.appendChild(renderMapFullScreen());
    wrap.appendChild(el(`<div class="action-banner" style="border-color:var(--teal); background:rgba(51,201,181,.12); text-align:right; margin-bottom:10px;">
      <div class="cardtag" style="color:var(--teal);">خلاصه‌ی این راند — ${escHtml(s.teamName || '')}</div>
      <p style="margin:0 0 4px;">✓ درست: ${faNum(s.correct ?? 0)} &nbsp; | &nbsp; ✕ رد شده: ${faNum(s.skip ?? 0)}</p>
      <p style="margin:0;">تغییر امتیاز: ${(s.scoreChange ?? 0) >= 0 ? '+' : '−'}${faNum(Math.abs(s.scoreChange ?? 0))} — حرکت: ${(s.moved ?? 0) >= 0 ? '+' : '−'}${faNum(Math.abs(s.moved ?? 0))} خانه</p>
    </div>`));
    const backdrop = el(`<div class="card-modal-backdrop"></div>`);
    const modal = el(`<div class="card-modal"></div>`);
    if(!state.wheelDone){
      modal.appendChild(el(`<div class="act-lead">تیم «${escHtml(t.name)}» روی خونه‌ی کارت ویژه فرود اومد!</div>`));
      modal.appendChild(renderWheelStage(room.actionChosenCardIdx || 0, state.wheelSpun, isTurnTeam, () => {
        sfxHop();
        window.FB.update(fbRoomRef(), { wheelSpun: true });
      }));
      backdrop.appendChild(modal);
      wrap.appendChild(backdrop);
      wrap.appendChild(renderScoreboard());
      return wrap;
    }
    modal.appendChild(el(`<div class="act-lead">گردونه این کارت رو آورد!</div>`));
    modal.appendChild(renderActionCard(state.actionChosenCard, room.actionChosenCardIdx));
    const effect = ACTION_EFFECTS[room.actionChosenCardIdx];
    if(isTurnTeam && effect){
      const choiceUI = buildEffectChoiceUI(effect, t.id, (targetId) => {
        const targetTeam = targetId ? state.teams.find(x => x.id === targetId) : null;
        const effectUpdates = computeActionEffectUpdates(effect, t, targetTeam);
        onlineContinueNextTurn(effectUpdates);
      });
      modal.appendChild(choiceUI);
    } else {
      modal.appendChild(el(`<div style="color:#F3D37A; font-size:13px; text-align:center; margin-top:10px;">منتظر تیم «${escHtml(t.name)}» بمون…</div>`));
    }
    backdrop.appendChild(modal);
    wrap.appendChild(backdrop);
    wrap.appendChild(renderScoreboard());
    return wrap;
  }

  const cardViewEl = renderCardView(isDescriber, isTurnTeam);
  if(state.flashFeedback === 'correct') cardViewEl.classList.add('flash-correct');
  if(state.flashFeedback === 'wrong') cardViewEl.classList.add('flash-wrong');
  applyScene(wrap);
  wrap.appendChild(sceneStage(renderPlayTimer(), cardViewEl));
  wrap.appendChild(buildFoulRow(onlineFoul, onlineResolveFoul));
  if(room.mode === 'text') wrap.appendChild(buildTextPlay(isDescriber, isTurnTeam));

  if(isDescriber){
    const blocked = t.mods && t.mods.blockSkip;
    const actions = el(`<div class="play-actions"></div>`);
    const skipBtn = el(`<button class="play-act play-act--skip"><span class="play-act__ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6 L18 18 M18 6 L6 18"/></svg></span><span>رد شد${blocked ? ' (قفل)' : ''}</span></button>`);
    skipBtn.disabled = !state.timerRunning || blocked;
    skipBtn.addEventListener('click', onlineSkip);
    const startBtn = el(`<button class="play-act play-act--start"><span class="play-act__ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5.5 19 12 8 18.5 Z"/></svg></span><span>شروع تایمر</span></button>`);
    startBtn.disabled = state.timerRunning;
    startBtn.addEventListener('click', onlineStartTimer);
    const correctBtn = el(`<button class="play-act play-act--ok"><span class="play-act__ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 L10 17.5 L19 7"/></svg></span><span>درست گفت</span></button>`);
    correctBtn.disabled = !state.timerRunning;
    correctBtn.addEventListener('click', onlineCorrect);
    actions.appendChild(correctBtn);
    actions.appendChild(startBtn);
    actions.appendChild(skipBtn);
    wrap.appendChild(actions);
  } else if(isTurnTeam){
    wrap.appendChild(el(`<div class="play-note">🙈 نوبت تیمته؛ فقط توضیح‌دهنده دکمه‌ها رو می‌زنه.</div>`));
  } else {
    wrap.appendChild(el(`<div class="play-note">منتظر بمون، نوبت تیم «${escHtml(t.name)}»ه.</div>`));
  }

  wrap.appendChild(buildPlayScore());
  const callUrl = safeCallUrl(room.callUrl);
  if(callUrl){
    const callBtn = el(`<a class="play-call" target="_blank" rel="noopener noreferrer">🎙️ پیوستن به تماس</a>`);
    callBtn.href = callUrl;
    wrap.appendChild(callBtn);
  }
  const leaveBtn = el(`<button class="play-leave">خروج از بازی</button>`);
  leaveBtn.classList.add('play-out'); leaveBtn.addEventListener('click', askLeaveOnline);
  wrap.appendChild(leaveBtn);
  return wrap;
}

// The map preferences as they are saved now. LITE_MAP and MAP_FX were read once at
// start-up, so the two can differ until the game is closed and opened again.
function savedLiteMap(){ const v = LS.get('liteMap', null); return v === null || v === undefined ? weakDevice() : v === true; }
function savedMapFx(){ const v = LS.get('mapFx', null); return v === null || v === undefined ? !savedLiteMap() : v === true; }
const BOOT_MAP_FX_PREF = savedMapFx();
const ST2_BACK = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4a1a06" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12H21M13 4l8 8-8 8"/></svg>';

const ST2B_I = (d, extra) => `<svg class="b-only st2b-i" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="url(#st2bGold)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra || ''}>${d}</svg>`;
const ST2B_ICO = {
  sound: ST2B_I('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="url(#st2bGold)"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  music: ST2B_I('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5" fill="url(#st2bGold)"/><circle cx="16.5" cy="16" r="2.5" fill="url(#st2bGold)"/>'),
  haptic: ST2B_I('<rect x="8" y="3.5" width="8" height="17" rx="2"/><path d="M11 17.5h2M4.5 8.5l-1.5 1.5 1.5 1.5-1.5 1.5 1.5 1.5M19.5 8.5l1.5 1.5-1.5 1.5 1.5 1.5-1.5 1.5"/>'),
  map: ST2B_I('<path d="M3.5 6.5l5-2 7 2.5 5-2v13l-5 2-7-2.5-5 2z"/><path d="M8.5 4.5v13M15.5 7v13"/>'),
  timer: ST2B_I('<circle cx="12" cy="13.5" r="7"/><path d="M12 9.5v4l2.5 2M10 3h4M12 3v3.5"/>'),
  lite: ST2B_I('<path d="M19.5 4.5c-7 0-12.5 5-13 12.5l-2 3"/><path d="M19.5 4.5c0 7-5 11.5-12 12.5M10 14l4-4"/>'),
  fx: ST2B_I('<path d="M12 21v-8M12 13c0-4 2.5-6.5 5-7.5M12 13c0-4-2.5-6.5-5-7.5M12 9.5c0-2.5 0-4.5 0-6"/><path d="M5 21h14M7 17.5h10"/>'),
  guide: ST2B_I('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.6v.5"/><circle cx="12" cy="16.8" r=".6" fill="url(#st2bGold)"/>'),
  info: ST2B_I('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".7" fill="url(#st2bGold)"/>'),
  user: ST2B_I('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>'),
  note: ST2B_I('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".7" fill="url(#st2bGold)"/>', ' width="18" height="18"'),
  trophy: ST2B_I('<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6h-3c0 3 1.5 4.5 3.3 4.7M16.5 6h3c0 3-1.5 4.5-3.3 4.7M12 13.5V17M8.5 20h7l-.8-3h-5.4z"/>'),
  edit: ST2B_I('<path d="M4 20l1-4.5L15.5 5a2 2 0 0 1 3 3L8 18.5z"/><path d="M13.5 7l3 3"/>'),
  key: ST2B_I('<circle cx="8" cy="12" r="3.8"/><path d="M11.8 12H21M17.5 12v3.5M20 12v2.5"/>'),
  shop: ST2B_I('<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>'),
  trash: ST2B_I('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>', ' style="stroke:#ffb4a0"'),
};
const ST2B_DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="st2bGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#f3c851"/><stop offset="1" stop-color="#d89a2a"/></linearGradient><linearGradient id="st2bGrey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9b4b8"/><stop offset="1" stop-color="#5d6b70"/></linearGradient></defs></svg>';
// emoji on desktop/tablet/landscape (unchanged), a gold line icon on a portrait phone
const st2bI = (emoji, key) => `<span class="b-no">${emoji}</span>${ST2B_ICO[key]}`;
// a heading or button label: the old text exactly as before (desktop), icon + text on the phone
const st2bT = (emoji, key, text) => `<span class="b-no">${emoji} ${text}</span><span class="b-only st2b-l">${ST2B_ICO[key]}<span>${text}</span></span>`;
function st2Hud(title, left){
  const hud = el(`<div class="st2-hud"><button class="st2-bk" type="button" aria-label="برگشت">${ST2_BACK.replace('<svg ', '<svg class="b-no" ')}<svg class="b-only" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff3d0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12H21M13 4l8 8-8 8"/></svg></button><div class="st2-rib"></div>${left || '<div class="st2-sp"></div>'}</div>`);
  hud.querySelector('.st2-rib').textContent = title;
  hud.querySelector('.st2-bk').addEventListener('click', goBack);
  return hud;
}
function st2Reduced(){ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }

function renderSettings(){
  const wrap = el(`<div class="st2-pg st2b"></div>`);
  wrap.appendChild(el(ST2B_DEFS));
  wrap.appendChild(st2Hud('تنظیمات'));
  const swHtml = (on) => `<span class="st2-sw ${on ? 'on' : 'off'}" aria-hidden="true"><b>${on ? 'روشن' : 'خاموش'}</b><i></i></span>`;
  const swRow = (icon, label, small, on) => {
    const r = el(`<button class="st2-row" type="button" role="switch" aria-checked="${on}"><span class="st2-ic" aria-hidden="true">${icon}</span><span class="st2-t"></span>${swHtml(on)}</button>`);
    const t = r.querySelector('.st2-t'); t.textContent = label;
    if(small){ const sm = document.createElement('small'); sm.textContent = small; t.appendChild(sm); }
    return r;
  };
  const setSw = (r, on) => { r.setAttribute('aria-checked', String(on)); r.querySelector('.st2-sw').outerHTML = swHtml(on); };

  // ---- sound & vibration ----
  const snd = el(`<section class="st2-card"><h2>${st2bT('🔊', 'sound', 'صدا و لرزش')}</h2></section>`);
  [['sound', st2bI('🔔', 'sound'), 'صدای بازی'], ['music', st2bI('🎵', 'music'), 'موسیقی پس‌زمینه'], ['haptic', st2bI('📳', 'haptic'), 'لرزش']].forEach(([key, ic, label]) => {
    const row = swRow(ic, label, '', !!prefs[key]);
    row.addEventListener('click', () => {
      prefs[key] = !prefs[key];
      LS.set(key, prefs[key]);
      if(key === 'music') musicSync();
      if(prefs[key]) sfxTap();
      setSw(row, prefs[key]);
    });
    snd.appendChild(row);
  });
  wrap.appendChild(snd);

  // ---- the map game: round length and board quality ----
  const MIN = 10, MAX = 180, STEP = 5, OFFICIAL = 90;
  const map = el(`<section class="st2-card"><h2>${st2bT('🗺️', 'map', 'بازی روی نقشه')}</h2><div class="st2-sub">${st2bT('⏱️', 'timer', 'مدت هر راند')}</div>
    <div class="st2-step">
      <button class="st2-sb" type="button" aria-label="بیشتر" data-d="1"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
      <div class="st2-val" aria-live="polite"><b></b><span>ثانیه</span></div>
      <button class="st2-sb" type="button" aria-label="کمتر" data-d="-1"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg></button>
    </div><div class="st2-chips"></div>
    <p class="st2-hint">برای بازی روی نقشه و اتاق‌های خصوصی‌ای که خودت می‌سازی. با بستن بازی به ${faNum(OFFICIAL)} برمی‌گرده.<small>مدت بازی ذخیره‌شده با «ادامه بازی» برمی‌گرده. از ${faNum(MIN)} تا ${faNum(MAX)} ثانیه.</small></p></section>`);
  const chips = map.querySelector('.st2-chips');
  [60, 90, 120].forEach(v => {
    const c = el(`<button class="st2-chip" type="button" data-v="${v}">${faNum(v)}${v === OFFICIAL ? ' · رسمی' : ''}</button>`);
    c.addEventListener('click', () => setDur(v));
    chips.appendChild(c);
  });
  // repaint in place: the tapped button keeps its focus (a disabled button would drop it)
  const paintDur = () => {
    const d = state.roundDuration;
    map.querySelector('.st2-val b').textContent = faNum(d);
    map.querySelectorAll('.st2-sb').forEach(b => b.setAttribute('aria-disabled', String(b.dataset.d === '1' ? d >= MAX : d <= MIN)));
    chips.querySelectorAll('.st2-chip').forEach(c => { const on = +c.dataset.v === d; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); });
  };
  const setDur = v => { state.roundDuration = Math.max(MIN, Math.min(MAX, v)); sfxTap(); paintDur(); };
  map.querySelectorAll('.st2-sb').forEach(b => b.addEventListener('click', () => {
    if(b.getAttribute('aria-disabled') === 'true') return;
    setDur(state.roundDuration + (+b.dataset.d) * STEP);
  }));
  paintDur();

  const liteRow = swRow(st2bI('🪶', 'lite'), 'نقشه‌ی سبک', 'برای گوشی‌های ضعیف‌تر', savedLiteMap());
  const fxRow = swRow(st2bI('⛲', 'fx'), 'انیمیشن‌های نقشه', 'فواره، آب، دود', savedMapFx());
  map.appendChild(liteRow);
  map.appendChild(fxRow);
  map.appendChild(el(`<div class="st2-note"><span aria-hidden="true">${st2bI('ℹ️', 'note')}</span><span>تغییرهای نقشه بعد از بستن و باز کردن دوباره‌ی بازی دیده می‌شن.</span></div>`));
  wrap.appendChild(map);

  // ---- guide, read-only facts, account, about ----
  const guide = el(`<section class="st2-card"><h2>${st2bT('📘', 'guide', 'راهنما و اطلاعات')}</h2><button class="st2-link" type="button"><span>قوانین و آموزش بازی</span><i aria-hidden="true">←</i></button></section>`);
  guide.querySelector('.st2-link').addEventListener('click', () => { state.screen = 'tutorial'; render(); });
  wrap.appendChild(guide);
  wrap.appendChild(el(`<section class="st2-card st2-info" aria-label="اطلاعات نقشه، فقط برای دیدن"><div class="st2-ro">اطلاعات نقشه · فقط برای دیدن</div>
    <div class="st2-kv"><span>خانه‌ها</span><b>${faNum(state.trackLength)}</b></div>
    <div class="st2-kv"><span>خانه‌های ویژه</span><b>${faNum(state.obstacles.length)}</b></div>
    <div class="st2-kv"><span>کلمه‌ها</span><b>${faNum(state.wordSource.length)}</b></div></section>`));
  const accCard = el(`<section class="st2-card"><h2>${st2bT('👤', 'user', 'حساب')}</h2><button class="st2-link" type="button"><span>حساب و پروفایل من</span><i aria-hidden="true">←</i></button></section>`);
  accCard.querySelector('.st2-link').addEventListener('click', () => { state.screen = 'profile'; render(); });
  wrap.appendChild(accCard);
  wrap.appendChild(el(`<section class="st2-card"><h2>${st2bT('ℹ️', 'info', 'درباره')}</h2><a class="st2-link" href="privacy.html" target="_blank" rel="noopener"><span>سیاست حریم خصوصی</span><i aria-hidden="true">←</i></a>
    <div class="st2-credit" dir="ltr">Music: “Fun - Fun Music” by andriih (Pixabay Content License)</div></section>`));
  wrap.appendChild(el(`<div class="st2-ver">نخ بده · نسخه‌ی ${faNum(String(self.NB_VERSION || '').replace(/^v/, ''))}</div>`));

  // ---- restart notice: lists every map change that waits for a restart ----
  const toast = el(`<div class="st2-toast" role="status" aria-live="polite" hidden><img src="assets/persian/characters/nakhi-b-front.webp" alt="" width="50" height="59"><span></span></div>`);
  wrap.appendChild(toast);
  const fit = () => {
    wrap.style.paddingBottom = toast.hidden ? '' : `calc(${toast.offsetHeight + 30}px + env(safe-area-inset-bottom, 0px))`;
  };
  const paintNotice = () => {
    const lite = savedLiteMap(), fx = savedMapFx(), items = [];
    if(lite !== LITE_MAP) items.push(`نقشه‌ی سبک ${lite ? 'روشن' : 'خاموش'}`);
    if(fx !== BOOT_MAP_FX_PREF) items.push(`انیمیشن‌های نقشه ${fx ? 'روشن' : 'خاموش'}`);
    toast.hidden = !items.length;
    if(items.length) toast.querySelector('span').textContent = `${items.join(' و ')} ذخیره شد. ${items.length > 1 ? 'این تغییرها' : 'این تغییر'} بعد از بستن و باز کردن دوباره‌ی بازی اعمال می‌شه.`;
    fit();
  };
  // only right after a tap, and only if the notice now covers the row that was tapped
  const keepVisible = (row) => {
    if(toast.hidden) return;
    const a = row.getBoundingClientRect(), t = toast.getBoundingClientRect();
    const over = a.bottom - (t.top - 12);
    if(over > 0) window.scrollBy({ top: over, behavior: st2Reduced() ? 'auto' : 'smooth' });
  };
  const onMapTap = (row, key, next) => {
    LS.set(key, next);
    sfxTap();
    setSw(liteRow, savedLiteMap());
    setSw(fxRow, savedMapFx());
    paintNotice();
    keepVisible(row);
  };
  liteRow.addEventListener('click', () => onMapTap(liteRow, 'liteMap', !savedLiteMap()));
  fxRow.addEventListener('click', () => onMapTap(fxRow, 'mapFx', !savedMapFx()));
  if(window.ResizeObserver) new ResizeObserver(fit).observe(toast);
  requestAnimationFrame(paintNotice);
  paintNotice();
  return wrap;
}

// ---------------- SHOP SCREEN ----------------
let shopTab = 'pack';
// buying and using, the same for both views of the shop. The profile is written in one go: coins and the thing together, or neither.
function shopUsing(it, p){ return (it.kind === 'avatar' && p.avatar === it.value) || (it.kind === 'frame' && p.frame === it.id) || (it.kind === 'confetti' && p.confetti === it.id) || (it.kind === 'scene' && p.scene === it.id) || (it.kind === 'wheel' && p.wheel === it.id) || (it.kind === 'map' && selectedMapId() === it.value); }
function shopBuy(it){
  const q = loadProfile();
  if(!SHOP_ITEMS.includes(it) || it.free || q.owned.includes(it.id)) return 'own';
  if(q.coins < it.price) return 'few';
  const packs = it.kind === 'pack' ? selectedPacks() : null;
  q.coins -= it.price; q.owned.push(it.id);
  if(['frame', 'scene', 'wheel', 'confetti'].includes(it.kind)) q[it.kind] = it.id; else if(it.kind === 'avatar') q.avatar = it.value;
  if(!saveProfile(q)) return 'full';
  if(it.kind === 'map'){ LS.set('mapId', it.value); setActiveMap(it.value); }
  if(packs && !packs.includes(it.value)) LS.set('packs', packs.concat(it.value));
  warmShop([it]);
  return 'ok';
}
function shopUse(it, noPhoto){
  const q = loadProfile(), on = shopUsing(it, q);
  if(it.kind === 'map'){ LS.set('mapId', it.value); setActiveMap(it.value); }
  else if(it.kind === 'avatar'){ q.avatar = it.value; if(noPhoto) q.photo = ''; }
  else if(it.kind === 'scene' || it.kind === 'wheel') q[it.kind] = it.id;
  else q[it.kind] = on ? '' : it.id;      // a frame or a celebration can also be taken off
  return saveProfile(q);
}
// the pictures of the player's own things are asked for early, so they are there without internet (the service worker stores them)
async function warmShop(list){
  let all = true;
  for(const u of list.flatMap(i => i.fresh ? [i.art, i.atlas, i.big] : [])) if(u) try{ const r = await fetch(u); await r.blob(); if(!r.ok) all = false; }catch(e){ all = false; }
  return all;
}
// at a start: once for every version and every new purchase
function warmOwned(){
  if(!self.NB_SHOP || !navigator.serviceWorker || !navigator.serviceWorker.controller) return;
  const own = loadProfile().owned, list = SHOP_ITEMS.filter(i => i.fresh && own.includes(i.id)), key = `${self.NB_VERSION}:${list.length}`;
  if(list.length && LS.get('shopWarm', '') !== key) warmShop(list).then(ok => { if(ok) LS.set('shopWarm', key); });
}
function renderShop(){
  const p = loadProfile();
  const wrap = el(`<div class="setup-page shop"></div>`);
  wrap.appendChild(el(`<div class="setup-head"><div class="setup-brand">فروشگاه</div></div>`));
  wrap.appendChild(el(`<div class="team-card shop-wallet">
    <div class="shop-wallet__bal"><span>🪙</span><b>${faNum(p.coins)}</b></div>
    <p>سکه را با بازی کردن به دست می‌آوری: هر کلمه‌ی درست ۲ سکه، راند ۵ کلمه‌ای ۵ سکه‌ی جایزه، ورود به شهر جدید ۱۵ سکه و تمام کردن بازی ۳۰ سکه.</p>
  </div>`));
  const tabs = el(`<div class="shop-tabs" role="tablist"></div>`);
  SHOP_TABS.forEach(([k, label]) => {
    const t = el(`<button class="shop-tab ${k === shopTab ? 'is-on' : ''}" role="tab" aria-selected="${k === shopTab}">${label}</button>`);
    t.addEventListener('click', () => { shopTab = k; render(); });
    tabs.appendChild(t);
  });
  wrap.appendChild(tabs);

  const grid = el(`<div class="shop-grid"></div>`);
  const ownedPackOrMap = (i) => (i.kind === 'pack' || i.kind === 'map') && (i.free || p.owned.includes(i.id));
  const shown = SHOP_ITEMS.filter(i => i.kind === shopTab && (!i.free || i.kind === 'scene' || i.kind === 'pack' || i.kind === 'wheel' || i.kind === 'map') && !ownedPackOrMap(i));
  if(!shown.length && (shopTab === 'pack' || shopTab === 'map')) grid.appendChild(el(`<p class="shop-empty">${shopTab === 'pack' ? 'همه‌ی مودها رو داری! 🎉' : 'همه‌ی نقشه‌ها رو داری! 🎉'}</p>`));
  shown.forEach(it => {
    const owned = it.free || p.owned.includes(it.id);
    const equipped = shopUsing(it, p);
    let preview = '';
    if(it.fresh) preview = `<div class="shop-prev shop-prev--pic shop-prev--${it.kind}"><img src="${it.art}" alt="" loading="lazy" decoding="async">${it.kind === 'pack' ? `<small>${faNum(it.words.length)} کلمه</small>` : ''}</div>`;
    else if(it.kind === 'avatar') preview = `<div class="shop-prev shop-prev--av">${it.value}</div>`;
    else if(it.kind === 'frame') preview = `<div class="shop-prev shop-prev--av" style="border-color:${it.value}; box-shadow:0 0 0 3px ${it.value}55;">${avatarFace(p)}</div>`;
    else if(it.kind === 'pack'){ const pk = WORD_PACKS.find(x => x.id === it.value); const ws = pk.words || WORD_LIST; preview = `<div class="shop-prev shop-prev--pk">${packIsFresh(pk) ? '<i class="pk-new">تازه</i>' : ''}<b>${pk.icon}</b><small>${faNum(ws.length)} کلمه</small><em>${escHtml(ws[0])} · ${escHtml(ws[3] || '')}</em></div>`; }
    else if(it.kind === 'map'){ const mm = MAPS.find(x => x.id === it.value); preview = `<div class="shop-prev shop-prev--map" style="background-image:url('${mm.preview || mm.lite}')"><small>${escHtml(mm.blurb)}</small></div>`; }
    else if(it.kind === 'wheel') preview = it.id === 'wh_slot' ? `<div class="shop-prev shop-prev--slot"><i>⭐</i><b>وقت اضافه</b></div>` : it.id === 'wh_classic' ? `<div class="shop-prev shop-prev--wh"><span class="wh-classic"></span></div>` : `<div class="shop-prev shop-prev--wh">${NBWheel.svg(it.id, true)}</div>`;
    else if(it.kind === 'scene') preview = `<div class="shop-prev shop-prev--sc" data-sc="${it.value}"><span>نخ بده</span></div>`;
    else preview = `<div class="shop-prev shop-prev--cf">${it.value.map((c, i) => `<i style="background:${c}; left:${8 + i * 17}%; top:${14 + (i % 2) * 26}%; transform:rotate(${i * 37}deg);"></i>`).join('')}</div>`;
    const cell = el(`<div class="shop-item ${owned ? 'is-owned' : ''} ${equipped ? 'is-eq' : ''}">${preview}<b class="shop-item__name"></b><button class="shop-buy"></button></div>`);
    cell.querySelector('.shop-item__name').textContent = it.name;
    const btn = cell.querySelector('.shop-buy');
    if(!owned){
      btn.innerHTML = `🪙 ${faNum(it.price)}`;
      btn.classList.toggle('is-cant', p.coins < it.price);
      btn.addEventListener('click', () => {
        const q = loadProfile();
        if(q.coins < it.price){ toastHome(`برای «${it.name}» ${faNum(it.price - q.coins)} سکه‌ی دیگر لازم داری`); return; }
        nbUI.open({ title:`خرید «${it.name}»`, text:`${faNum(it.price)} سکه از سکه‌هات کم می‌شه.`, list:[['خرید', 'gold', () => {
          if(shopBuy(it) === 'full'){ toastHome('حافظه‌ی گوشی اجازه‌ی ذخیره نداد؛ خرید انجام نشد'); return; }
          sfxWin(); render();
        }], ['انصراف', 'cream']] });
      });
    } else if(it.kind === 'pack'){
      btn.textContent = it.free ? 'رایگان' : 'در اختیار توست ✓';
      btn.classList.add('is-own'); btn.disabled = true;
    } else {
      btn.textContent = equipped ? ((it.kind === 'avatar' || it.kind === 'scene' || it.kind === 'wheel' || it.kind === 'map') ? 'در حال استفاده' : 'برداشتن') : 'استفاده';
      btn.classList.add('is-own');
      btn.addEventListener('click', () => {
        shopUse(it); sfxTap(); render();
      });
    }
    grid.appendChild(cell);
  });
  wrap.appendChild(grid);
  wrap.appendChild(el(`<p class="prof-note">همه‌ی چیزها فقط ظاهری‌اند و روی امتیاز بازی اثری ندارند. سکه‌ها روی همین گوشی ذخیره می‌شوند.</p>`));
  return wrap;
}

// ---------------- PROFILE EDITOR (avatar builder + banner) ----------------
let profTab = 'face';
const PROF_TABS = [['photo','عکس من'],['face','چهره'],['hair','مو و ریش'],['acc','عینک و کلاه'],['look','لباس و پس‌زمینه'],['cover','کاور و قاب'],['emoji','شکلک']];
// The avatar editor edits a working copy (work.p); the caller stores it only on «ثبت تغییرات».
function buildAvatarEditor(work){
  const A = NBAvatar;
  const card = el(`<div class="team-card pe">
    <div class="pe-cover"></div>
    <div class="pe-who">
      <div class="pe-av"></div>
      <div class="prof-coins"><span>🪙</span><b></b><span>سکه</span></div>
    </div>
    <div class="pe-tabs" role="tablist"></div>
    <div class="pe-panel"></div>
    <div class="pe-acts"><button type="button" class="pe-btn" data-a="rnd">🎲 تصادفی</button><button type="button" class="pe-btn" data-a="rst">بازنشانی چهره</button></div>
  </div>`);

  const zoom = svg => svg.replace('viewBox="0 0 100 100"', 'viewBox="12 6 76 76"');
  const lockedLabel = (kind, i, p) => { const pr = partPrice(kind, i); return pr && !p.parts.includes(kind + ':' + i) ? pr : 0; };

  // buy a locked piece, or just pick an owned one; returns true if the pick went through
  function pick(kind, i, sure){
    const q = work.p, pr = lockedLabel(kind, i, q);
    if(pr){
      if(q.coins < pr){ toastHome(`برای این گزینه ${faNum(pr - q.coins)} سکه‌ی دیگر لازم داری`); return false; }
      if(!sure){ nbUI.open({ title:'خرید این گزینه', text:`${faNum(pr)} سکه از سکه‌هات کم می‌شه.`, list:[['خرید', 'gold', () => { if(pick(kind, i, true)) refresh(); }], ['انصراف', 'cream']] }); return false; }
      q.coins -= pr; q.parts.push(kind + ':' + i); sfxWin();
    } else sfxTap();
    if(kind === 'cover' || kind === 'ring') q[kind] = i; else { q.look[kind] = i; q.photo = ''; }
    q.avatar = '';
    return true;
  }

  function sw(title, kind, arr, names){
    const p = work.p, cur = kind === 'ring' ? p.ring : p.look[kind];
    const row = el(`<div class="pe-row"><h3></h3><div class="pe-sws"></div></div>`);
    row.querySelector('h3').textContent = title;
    arr.forEach((c, i) => {
      const lk = lockedLabel(kind, i, p);
      const b = el(`<button type="button" class="pe-sw ${i === cur && !p.avatar ? 'is-on' : ''}" style="background:${c}" aria-pressed="${i === cur}"></button>`);
      b.setAttribute('aria-label', names ? names[i] : String(c));
      if(lk) b.innerHTML = `<span class="pe-sw__lock">🔒</span>`;
      b.addEventListener('click', () => { if(pick(kind, i)) refresh(); });
      row.querySelector('.pe-sws').appendChild(b);
    });
    return row;
  }
  function grid(title, kind, list, render){
    const p = work.p, cur = kind === 'cover' ? p.cover : p.look[kind];
    const row = el(`<div class="pe-row"><h3></h3><div class="pe-opts"></div></div>`);
    row.querySelector('h3').textContent = title;
    list.forEach((it, i) => {
      const lk = lockedLabel(kind, i, p);
      const b = el(`<button type="button" class="pe-opt ${i === cur && !(p.avatar && kind !== 'cover') ? 'is-on' : ''}" aria-pressed="${i === cur}">${render(i, p)}${lk ? `<span class="pe-opt__lock">🔒 ${faNum(lk)}</span>` : ''}</button>`);
      b.setAttribute('aria-label', it[0]);
      b.addEventListener('click', () => { if(pick(kind, i)) refresh(); });
      row.querySelector('.pe-opts').appendChild(b);
    });
    return row;
  }
  const variant = (p, k, i) => { const l = Object.assign({}, p.look); l[k] = i; return zoom(A.svg(l)); };

  function panel(){
    const p = work.p, box = card.querySelector('.pe-panel');
    box.textContent = '';
    if(profTab === 'photo'){
      const row = el(`<div class="pe-row pe-photo"><h3>عکس خودت</h3>
        <p class="pe-photo__hint">یک عکس از گالری یا دوربین انتخاب کن؛ وسطش به شکل دایره روی پروفایلت می‌نشیند. این عکس فقط روی گوشی خودت و در حساب خودت می‌ماند و بازیکنان دیگر آواتار ساخته‌شده‌ات را می‌بینند.</p>
        <div class="pe-photo__acts"><label class="pe-btn pe-btn--save pe-photo__pick">📷 انتخاب عکس<input type="file" accept="image/*" hidden></label>${p.photo ? '<button type="button" class="pe-btn" data-a="nophoto">حذف عکس</button>' : ''}</div>
        <div class="prof-err" role="alert" hidden></div></div>`);
      const err = row.querySelector('.prof-err');
      row.querySelector('input').addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0]; e.target.value = '';
        if(!f) return;
        photoFromFile(f).then((ph) => { const q = work.p; q.photo = ph; q.avatar = ''; sfxSelect(); refresh(); })
          .catch(() => { err.textContent = 'این عکس باز نشد. یک عکس دیگر امتحان کن.'; err.hidden = false; });
      });
      const rm = row.querySelector('[data-a="nophoto"]');
      if(rm) rm.addEventListener('click', () => { work.p.photo = ''; sfxTap(); refresh(); });
      box.appendChild(row);
    } else if(profTab === 'face'){
      box.appendChild(sw('رنگ پوست', 'skin', A.SKIN));
      box.appendChild(grid('شکل صورت', 'head', A.HEAD, (i, q) => variant(q, 'head', i)));
      box.appendChild(grid('چشم', 'eyes', A.EYES, (i, q) => variant(q, 'eyes', i)));
      box.appendChild(grid('دهان', 'mouth', A.MOUTH, (i, q) => variant(q, 'mouth', i)));
    } else if(profTab === 'hair'){
      box.appendChild(grid('مدل مو', 'hair', A.HAIR, (i, q) => variant(q, 'hair', i)));
      box.appendChild(sw('رنگ مو', 'hairC', A.HAIRC));
      box.appendChild(grid('ریش و سبیل', 'beard', A.BEARD, (i, q) => variant(q, 'beard', i)));
    } else if(profTab === 'acc'){
      box.appendChild(grid('عینک', 'glass', A.GLASS, (i, q) => variant(q, 'glass', i)));
      box.appendChild(grid('کلاه و تاج', 'hat', A.HAT, (i, q) => variant(q, 'hat', i)));
    } else if(profTab === 'look'){
      box.appendChild(sw('رنگ لباس', 'cloth', A.CLOTH));
      box.appendChild(sw('پس‌زمینه‌ی آواتار', 'bg', A.BG));
    } else if(profTab === 'cover'){
      box.appendChild(grid('کاور پشت عکس', 'cover', A.COVERS, i => A.cover(i)));
      box.appendChild(sw('رنگ قاب دور آواتار', 'ring', A.RING.map(r => r[0]), A.RING.map(r => r[1])));
    } else {
      const row = el(`<div class="pe-row"><h3>شکلک به جای چهره</h3><div class="prof-avs" role="radiogroup" aria-label="شکلک"></div></div>`);
      const g = row.querySelector('.prof-avs');
      const mine = el(`<button type="button" class="prof-avs__btn ${p.avatar ? '' : 'is-on'}" aria-label="چهره‌ی ساخته‌شده" style="padding:2px">${zoom(A.svg(p.look))}</button>`);
      mine.addEventListener('click', () => { const q = work.p; q.avatar = ''; q.photo = ''; sfxTap(); refresh(); });
      g.appendChild(mine);
      const ownedAv = SHOP_ITEMS.filter(i => i.kind === 'avatar' && (i.free || p.owned.includes(i.id))).map(i => i.value);
      [...new Set([...AVATARS, ...ownedAv])].forEach(av => {
        const b = el(`<button type="button" class="prof-avs__btn ${av === p.avatar ? 'is-on' : ''}" aria-label="شکلک"></button>`);
        if(PIC_AV.has(av)){ b.appendChild(el(`<img class="av-pic" src="${PIC_AV.get(av).art}" alt="">`)); b.setAttribute('aria-label', PIC_AV.get(av).name); } else b.textContent = av;
        b.addEventListener('click', () => { const q = work.p; q.avatar = av; q.photo = ''; sfxTap(); refresh(); });
        g.appendChild(b);
      });
      box.appendChild(row);
    }
  }
  function head(){
    const p = work.p;
    card.querySelector('.pe-cover').innerHTML = A.cover(p.cover);
    const av = card.querySelector('.pe-av');
    av.innerHTML = avatarMarkup(p); av.style.cssText = frameStyle(p);
    card.querySelector('.prof-coins b').textContent = faNum(p.coins);
  }
  function tabs(){
    const t = card.querySelector('.pe-tabs'); t.textContent = '';
    PROF_TABS.forEach(([k, label]) => {
      const b = el(`<button type="button" class="pe-tab ${k === profTab ? 'is-on' : ''}" role="tab" aria-selected="${k === profTab}"></button>`);
      b.textContent = label;
      b.addEventListener('click', () => { profTab = k; tabs(); panel(); sfxTap(); });
      t.appendChild(b);
    });
  }
  function refresh(){ head(); panel(); }
  card.querySelector('[data-a="rnd"]').addEventListener('click', () => {
    const q = work.p, r = n => Math.floor(Math.random() * n), L = A.LISTS;
    // only pieces that are free or already bought
    const free = (kind, n) => { for(let t = 0; t < 12; t++){ const v = r(n); if(!lockedLabel(kind, v, q)) return v; } return 0; };
    Object.keys(A.DEFAULT_LOOK).forEach(k => { q.look[k] = free(k, L[k].length); });
    q.cover = free('cover', L.cover.length); q.avatar = ''; q.photo = '';
    sfxTap(); refresh();
  });
  card.querySelector('[data-a="rst"]').addEventListener('click', () => {
    nbUI.open({ title:'چهره به حالت اول برگرده؟', text:'چیزهایی که خریدی می‌مونه.', list:[['برگردون', 'gold', () => { const q = work.p; q.look = Object.assign({}, A.DEFAULT_LOOK); q.avatar = ''; q.photo = ''; sfxTap(); refresh(); }], ['انصراف', 'cream']] });
  });
  tabs(); refresh();
  return card;
}

// the player's card: name (saved with the button) and the entrance to the avatar window
function buildProfileCard(){
  const A = NBAvatar, p = loadProfile();
  const card = el(`<div class="team-card pe pe--sum">
    <div class="pe-cover"></div>
    <div class="pe-who">
      <div class="pe-av"></div>
      <div class="prof-coins"><span>🪙</span><b></b><span>سکه</span></div>
    </div>
    <label class="prof-lbl" for="profName">نام تو</label>
    <input class="prof-name" id="profName" type="text" maxlength="14" autocomplete="off" placeholder="بازیکن مهمان" />
    <div class="prof-hint">این نام بالای صفحه‌ی اول و برای بقیه‌ی بازیکنان آنلاین نشان داده می‌شود.</div>
    <div class="prof-err" role="alert" hidden></div>
    <div class="pe-acts">
      <button type="button" class="pe-btn" data-a="avatar">🎨 شخصی‌سازی آواتار</button>
      <button type="button" class="pe-btn pe-btn--save" data-a="save" disabled>ثبت تغییرات</button>
    </div>
  </div>`);
  card.querySelector('.pe-cover').innerHTML = A.cover(p.cover);
  const av = card.querySelector('.pe-av');
  av.innerHTML = avatarMarkup(p); av.style.cssText = frameStyle(p);
  card.querySelector('.prof-coins b').textContent = faNum(p.coins);
  const nameIn = card.querySelector('#profName'), save = card.querySelector('[data-a="save"]'), err = card.querySelector('.prof-err');
  let saved = p.name;
  nameIn.value = saved;
  nameIn.addEventListener('input', () => { err.hidden = true; save.disabled = nameIn.value.trim().slice(0, 14) === saved; save.textContent = 'ثبت تغییرات'; });
  save.addEventListener('click', () => {
    const name = nameIn.value.trim().slice(0, 14);
    if(NBSafety.bad(name)){ err.textContent = 'این اسم مناسب نیست. یه اسم دیگه بنویس.'; err.hidden = false; return; }
    const q = loadProfile(); q.name = name; saveProfile(q);
    saved = name; save.disabled = true; save.textContent = 'ذخیره شد ✓'; sfxWin();
  });
  card.querySelector('[data-a="avatar"]').addEventListener('click', openAvatarModal);
  return card;
}

// the avatar editor in its own window; changes (and anything bought in it) apply on «ثبت تغییرات»
// base/onSave: edit a copy held by the profile sheet; the sheet saves it together with the name
function openAvatarModal(base, onSave){
  if(typeof onSave !== 'function') onSave = null;
  const work = { p: onSave ? JSON.parse(JSON.stringify(base)) : loadProfile() };
  const before = JSON.stringify(work.p);
  const back = el(`<div class="pm-back" role="dialog" aria-modal="true" aria-label="شخصی‌سازی آواتار"></div>`);
  const sheet = el(`<div class="pm">
    <div class="pm-head"><h2>شخصی‌سازی آواتار</h2><button type="button" class="pm-x" aria-label="بستن">✕</button></div>
    <div class="pm-body"></div>
    <div class="pm-foot"><button type="button" class="pm-btn pm-btn--ghost">انصراف</button><button type="button" class="pm-btn pm-btn--save">ثبت تغییرات</button></div>
  </div>`);
  sheet.querySelector('.pm-body').appendChild(buildAvatarEditor(work));
  const close = () => { back.remove(); document.body.classList.remove('pm-open'); };
  const cancel = () => {
    if(JSON.stringify(work.p) === before) return close();
    nbUI.leave('بدون ذخیره می‌بندی؟', 'تغییرهایی که ذخیره نکردی از بین می‌ره.', close, 'ادامهٔ ویرایش', 'بستن بدون ذخیره');
  };
  sheet.querySelector('.pm-x').addEventListener('click', cancel);
  sheet.querySelector('.pm-btn--ghost').addEventListener('click', cancel);
  back.addEventListener('click', (e) => { if(e.target === back) cancel(); });
  sheet.querySelector('.pm-btn--save').addEventListener('click', () => {
    if(onSave){ if(JSON.stringify(work.p) !== before) onSave(work.p); close(); return; }
    if(JSON.stringify(work.p) !== before){ saveProfile(work.p); sfxWin(); }
    close();
    if(state.screen === 'profile' || state.screen === 'onboard') render();
  });
  back.appendChild(sheet);
  document.body.appendChild(back);
  document.body.classList.add('pm-open');
}

// ---------------- PROFILE SCREEN (CL-0068) ----------------
const MAP_STATS_ZERO = { games:0, rounds:0, correct:0, skip:0, best:0, cells:0 };

// records: one gold icon per mode, in the same order as before (map, word guess, homophones, nakhchin)
const ST2B_REC = [
  ST2B_I('<path d="M3.5 6.5l5-2 7 2.5 5-2v13l-5 2-7-2.5-5 2z"/><path d="M8.5 4.5v13M15.5 7v13"/>', ' width="30" height="30"'),
  ST2B_I('<rect x="3" y="7" width="8" height="10" rx="1.6"/><rect x="13" y="7" width="8" height="10" rx="1.6"/><path d="M5.5 13.5c1 .8 2.5.8 3.5-.5M16.2 10v4.2M15 14.2h2.4"/>', ' width="30" height="30"'),
  ST2B_I('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.6v.5"/><circle cx="12" cy="16.8" r=".6" fill="url(#st2bGold)"/>', ' width="30" height="30"'),
  ST2B_I('<path d="M7 4h10M7 20h10M8 4v16M16 4v16"/><path d="M8 8.5l8 2.5M8 12l8 2.5M8 15.5l8-2" stroke-width="1.5"/><path d="M16 17c2 0 3.5 1 4 3"/>', ' width="30" height="30"'),
];
// badges: a gold lobed medal with a glyph, in PROFILE_BADGES order; a locked one is grey with a clear lock
const ST2B_BADGE_G = [
  '<path d="M15 14.5v11l9-5.5z" fill="currentColor" stroke="none"/>',
  '<path d="M12 14h6.5a1.5 1.5 0 0 1 1.5 1.5V27h-6.5a1.5 1.5 0 0 1-1.5-1.5zM28 14h-6.5a1.5 1.5 0 0 0-1.5 1.5V27h6.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  '<path d="M12 26h16l1.5-10-5 4-4.5-7-4.5 7-5-4z" fill="currentColor" stroke-linejoin="round"/>',
  '<path d="M22 12l-7.5 9.5H20L18 28l7.5-9.5H20z" fill="currentColor" stroke="none"/>',
  '<path d="M14 28V12.5M14 13h11l-2.5 3.5L25 20H14" fill="none"/><path d="M14 13h11l-2.5 3.5L25 20H14z" fill="currentColor" opacity=".45" stroke="none"/>',
  '<circle cx="20" cy="20" r="8"/><path d="M23.5 16.5l-2 5.5-5.5 2 2-5.5z" fill="currentColor"/>',
];
const ST2B_LOBE = 'M20 2l3.2 3.4 4.6-1 1.4 4.5 4.5 1.4-1 4.6L36 18.1l-2.3 3.9 2.3 3.9-3.4 3.2 1 4.6-4.5 1.4-1.4 4.5-4.6-1L20 41l-3.2-3.4-4.6 1-1.4-4.5-4.5-1.4 1-4.6L4 24.8l2.3-3.9L4 17l3.4-3.2-1-4.6 4.5-1.4 1.4-4.5 4.6 1z';
const st2bBadge = (i, got) => `<svg class="b-only st2b-md${got ? '' : ' is-lock'}" viewBox="0 0 40 42" width="40" height="42" aria-hidden="true">`
  + `<path d="${ST2B_LOBE}" fill="url(#${got ? 'st2bGold' : 'st2bGrey'})" stroke="${got ? '#8a5208' : '#2c383d'}" stroke-width="1.2"/>`
  + `<circle cx="20" cy="20.5" r="11.5" fill="${got ? '#0d5f66' : '#334247'}" stroke="${got ? '#fff0b0' : '#7d8b90'}" stroke-width="1"/>`
  + `<g fill="none" stroke="${got ? '#f3c851' : '#9aa7ab'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="color:${got ? '#f3c851' : '#9aa7ab'}" transform="translate(0 .5)">${ST2B_BADGE_G[i] || ''}</g>`
  + (got ? '' : `<g transform="translate(26 26)"><circle cx="6" cy="7" r="7.4" fill="#0b1f24" stroke="#fff3d0" stroke-width="1.4"/><rect x="2.6" y="6" width="6.8" height="5.4" rx="1.1" fill="#fff3d0"/><path d="M4 6V4.6a2 2 0 0 1 4 0V6" fill="none" stroke="#fff3d0" stroke-width="1.5"/></g>`)
  + '</svg>';
function renderProfile(){
  const p = loadProfile(), s = p.stats;
  const signed = accountIsGoogle(), mail = signed ? (window.FB.account.email_() || window.FB.account.displayName() || '') : '';
  const wrap = el(`<div class="st2-pg pf2 st2b"></div>`);
  wrap.appendChild(el(ST2B_DEFS));
  wrap.appendChild(st2Hud('پروفایل', `<div class="pf2-coin" aria-label="سکه‌ها: ${faNum(p.coins)}">🪙 ${faNum(p.coins)}</div>`));

  // ---- who: cover, picture, name, account ----
  const hero = el(`<section class="st2-card pf2-hero"><div class="pf2-ban"></div><div class="pf2-avf"><div class="pf2-av"></div></div><div class="pf2-nm"></div><div class="pf2-st"></div><div class="pf2-acts"></div></section>`);
  hero.querySelector('.pf2-ban').innerHTML = NBAvatar.cover(p.cover);
  const av = hero.querySelector('.pf2-av'); av.innerHTML = avatarMarkup(p); av.style.cssText = frameStyle(p);
  hero.querySelector('.pf2-nm').textContent = p.name || 'بازیکن';
  const st = hero.querySelector('.pf2-st');
  if(signed){ st.classList.add('ok'); st.innerHTML = '✓ حسابت وصله<span class="pf2-mail" dir="ltr"></span>'; st.querySelector('.pf2-mail').textContent = mail; }
  else { st.classList.add('no'); st.textContent = accountReady() ? 'هنوز وارد حساب نشدی' : 'هنوز وارد حساب نشدی · برای ورود، اتصال به اینترنت لازم است.'; }
  const acts = hero.querySelector('.pf2-acts');
  const edit = el(`<button class="pf2-btn pf2-btn--gr" type="button">${st2bT('✏️', 'edit', 'ویرایش پروفایل')}</button>`);
  edit.addEventListener('click', () => openProfileSheet(edit));
  acts.appendChild(edit);
  if(!signed && accountReady()){
    // email works everywhere, also inside the installed app; Google and Apple only on the web
    const login = el(`<button class="pf2-btn" type="button">${st2bT('🔑', 'key', 'ورود به حساب')}</button>`);
    login.addEventListener('click', () => { acc.err = ''; state.obReturn = 'profile'; state.obStep = IS_NATIVE ? 'email' : 'login'; state.screen = 'onboard'; render(); });
    acts.appendChild(login);
  }
  wrap.appendChild(hero);

  // ---- best results in each mode ----
  const ws = dailyStats(), hs = homoStats(), ns = ncStats();
  const rec = [['🗺️', s.best, 'نقشه', 'بهترین راند'], ['🔤', ws.won, 'حدس کلمه', 'بردها'], ['🤔', hs.best, 'کدوم درسته', 'بهترین رکورد'], ['🧵', ns.best, 'نخ‌چین', 'بهترین رکورد']];
  const recCard = el(`<section class="st2-card"><h2>${st2bT('🏆', 'trophy', 'رکوردهای من')}</h2></section>`);
  if(rec.some(r => r[1] > 0)){
    recCard.appendChild(el(`<div class="pf2-modes">${rec.map(([i, n, m, l], k) => `<div class="pf2-m"><i aria-hidden="true"><i class="b-no">${i}</i>${ST2B_REC[k]}</i><div><b>${faNum(n || 0)}</b><span>${m}</span><small>${l}</small></div></div>`).join('')}</div>`));
  } else {
    const em = el(`<div class="pf2-empty"><img src="${NAKHI_B}" width="350" height="412" alt="" aria-hidden="true"><div><p>هنوز رکوردی نداری! اولین بازی رو شروع کن.</p><button class="pf2-btn pf2-btn--gr" type="button">بزن بریم</button></div></div>`);
    em.querySelector('button').addEventListener('click', () => { state.screen = 'home'; render(); });
    recCard.appendChild(em);
  }
  wrap.appendChild(recCard);

  // ---- the map game: stats and badges ----
  const total = s.correct + s.skip, accu = total ? Math.round(s.correct * 100 / total) : 0;
  const got = PROFILE_BADGES.filter(b => b[2](p)).length;
  const stat = (n, l) => `<div><b>${faNum(n)}</b><span>${l}</span></div>`;
  wrap.appendChild(el(`<section class="st2-card"><h2>${st2bT('🗺️', 'map', 'بازی روی نقشه')}</h2><div class="pf2-sec">مخصوص بازی روی نقشه</div>
    <div class="pf2-st6">${stat(s.games, 'بازی کامل')}${stat(s.rounds, 'راند')}${stat(s.correct, 'کلمه‌ی درست')}${stat(s.best, 'بهترین راند')}${stat(accu, 'دقت (٪)')}${stat(s.cells, 'خانه جلو رفتی')}</div>
    <div class="pf2-bdh">نشان‌ها <small>${faNum(got)} از ${faNum(PROFILE_BADGES.length)}</small></div>
    <div class="pf2-bd">${PROFILE_BADGES.map(([i, l, t], k) => { const on = !!t(p); return `<div class="${on ? '' : 'no'}"><i aria-hidden="true"><i class="b-no">${i}</i>${st2bBadge(k, on)}</i>${l}<span class="st2b-sr">، ${on ? 'کسب‌شده' : 'قفل'}</span></div>`; }).join('')}</div></section>`));

  const shop = el(`<button class="pf2-btn pf2-btn--cy pf2-mt" type="button">${st2bT('🛍️', 'shop', 'رفتن به فروشگاه')}</button>`);
  shop.addEventListener('click', () => { state.screen = 'shop'; render(); });
  wrap.appendChild(shop);
  wrap.appendChild(el(`<p class="pf2-note">اگه وارد حسابت باشی، آمار روی حسابت هم ذخیره می‌شه.</p>`));
  const dz = el(`<button class="pf2-dz" type="button">${st2bT('🗑️', 'trash', 'پاک کردن آمار بازی روی نقشه')}</button>`);
  dz.addEventListener('click', () => openResetMapStats(dz));
  wrap.appendChild(dz);
  return wrap;
}

// a modal layer that keeps focus inside and gives it back to the opener when it closes
function pf2Layer(opener, onEsc){
  const layer = el(`<div class="pf2-layer"><div class="pf2-dim"></div></div>`);
  const prevOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  const keys = (e) => {
    if(e.key === 'Escape'){ e.preventDefault(); onEsc(); return; }
    if(e.key !== 'Tab') return;
    const f = [...layer.querySelectorAll('button,input,[href],[tabindex]:not([tabindex="-1"])')].filter(n => !n.disabled && n.offsetParent !== null);
    if(!f.length) return;
    if(e.shiftKey && document.activeElement === f[0]){ e.preventDefault(); f[f.length - 1].focus(); }
    else if(!e.shiftKey && document.activeElement === f[f.length - 1]){ e.preventDefault(); f[0].focus(); }
  };
  layer.addEventListener('keydown', keys);
  layer.querySelector('.pf2-dim').addEventListener('click', onEsc);
  document.body.appendChild(layer);
  return {
    layer,
    close(){
      layer.remove();
      document.documentElement.style.overflow = prevOverflow;
      if(opener && opener.isConnected) opener.focus({ preventScroll: true });
    }
  };
}

// edit name and picture together; nothing is saved until «ثبت تغییرات»
function openProfileSheet(opener){
  let work = JSON.parse(JSON.stringify(loadProfile()));
  const signed = accountIsGoogle(), mail = signed ? (window.FB.account.email_() || '') : '';
  let L;
  const cancel = () => L.close();
  L = pf2Layer(opener, cancel);
  const sheet = el(`<div class="pf2-sheet" role="dialog" aria-modal="true" aria-labelledby="pf2SheetT">
    <div class="pf2-sh-h"><h3 id="pf2SheetT">ویرایش پروفایل</h3><button class="pf2-x" type="button" aria-label="بستن">✕</button></div>
    <div class="pf2-sh-b">
      <label class="pf2-lbl" for="pf2Name">اسمی که بقیه می‌بینن</label>
      <input class="pf2-inp" id="pf2Name" type="text" maxlength="14" autocomplete="nickname" placeholder="مثلاً سارا" />
      <div class="pf2-hint">این اسم بالای صفحه‌ی اول و برای بازیکن‌های آنلاین نشون داده می‌شه.</div>
      <div class="pf2-err" role="alert" hidden></div>
      <div class="pf2-opts"></div>
      <button class="pf2-btn pf2-full" type="button" data-a="face">🎨 شخصی‌سازی کامل چهره</button>
    </div>
    <div class="pf2-sh-f"><button class="pf2-btn" type="button" data-a="cancel">انصراف</button><button class="pf2-btn pf2-btn--gr" type="button" data-a="save">ثبت تغییرات</button></div>
  </div>`);
  const nm = sheet.querySelector('#pf2Name'), err = sheet.querySelector('.pf2-err'), opts = sheet.querySelector('.pf2-opts');
  nm.value = work.name || '';
  nm.addEventListener('input', () => { err.hidden = true; });
  const zoom = svg => svg.replace('viewBox="0 0 100 100"', 'viewBox="12 6 76 76"');
  const paintOpts = () => {
    opts.textContent = '';
    const opt = (on, inner, label, fn) => {
      const b = el(`<button class="pf2-opt ${on ? 'on' : ''}" type="button" aria-pressed="${on}">${inner}<span class="pf2-opt-l"></span></button>`);
      b.querySelector('.pf2-opt-l').textContent = label;
      b.addEventListener('click', () => { const i = [...opts.children].indexOf(b); fn(); sfxSelect(); paintOpts(); const n = opts.children[i]; if(n) n.focus({ preventScroll: true }); });
      opts.appendChild(b);
    };
    opt(!work.photo && !work.avatar, `<span class="pf2-mini">${zoom(NBAvatar.svg(work.look))}</span>`, 'آواتار من', () => { work.photo = ''; work.avatar = ''; });
    opt(false, '<b aria-hidden="true">🎲</b>', 'تصادفی', () => {
      const Ls = NBAvatar.LISTS, r = n => Math.floor(Math.random() * n);
      Object.keys(NBAvatar.DEFAULT_LOOK).forEach(k => { let v = 0; for(let t = 0; t < 12; t++){ v = r(Ls[k].length); if(!partPrice(k, v) || work.parts.includes(k + ':' + v)) break; v = 0; } work.look[k] = v; });
      work.photo = ''; work.avatar = '';
    });
    const isUpload = work.photo && work.photo.startsWith('data:');
    opt(isUpload, isUpload ? `<span class="pf2-mini"><img src="${work.photo}" alt=""></span>` : '<b aria-hidden="true">📷</b>', 'عکس خودم', () => {
      const f = el(`<input type="file" accept="image/*" hidden>`);
      f.addEventListener('change', () => {
        const file = f.files && f.files[0]; if(!file) return;
        photoFromFile(file).then(ph => { work.photo = ph; work.avatar = ''; paintOpts(); })
          .catch(() => { err.textContent = 'این عکس باز نشد؛ یکی دیگه امتحان کن.'; err.hidden = false; });
      });
      document.body.appendChild(f); f.click(); setTimeout(() => f.remove(), 60000);
    });
    const ph = signed ? window.FB.account.photoURL() : '';
    if(validPhoto(ph)) opt(work.photo === ph, `<span class="pf2-mini"><img src="${ph}" alt="" referrerpolicy="no-referrer"></span>`, 'عکس حسابم', () => { work.photo = ph; work.avatar = ''; });
  };
  paintOpts();
  sheet.querySelector('[data-a="face"]').addEventListener('click', () => openAvatarModal(work, q => { work = q; paintOpts(); }));
  if(signed){
    const out = el(`<div class="pf2-out"><button class="pf2-outr" type="button"><span>خروج از حساب</span><small dir="ltr"></small></button></div>`);
    out.querySelector('small').textContent = mail;
    out.querySelector('button').addEventListener('click', accountSignOut);
    sheet.querySelector('.pf2-sh-b').appendChild(out);
  }
  sheet.querySelector('.pf2-x').addEventListener('click', cancel);
  sheet.querySelector('[data-a="cancel"]').addEventListener('click', cancel);
  sheet.querySelector('[data-a="save"]').addEventListener('click', () => {
    const name = nm.value.trim().slice(0, 14);
    if(!name){ err.textContent = 'یه اسم بنویس تا بقیه بشناسنت.'; err.hidden = false; nm.focus(); return; }
    if(NBSafety.bad(name)){ err.textContent = 'این اسم مناسب نیست. یه اسم دیگه بنویس.'; err.hidden = false; nm.focus(); return; }
    work.name = name;
    // anything that changed elsewhere meanwhile (coins earned online) is kept; only what this sheet edits is written
    const q = loadProfile();
    ['name', 'look', 'photo', 'avatar', 'cover', 'ring', 'parts', 'coins'].forEach(k => { if(work[k] !== undefined) q[k] = work[k]; });
    saveProfile(q); LS.set('name', name); sfxWin();
    L.close(); render();
  });
  L.layer.appendChild(sheet);
  nm.focus({ preventScroll: true });
}

// the map stats only; everything else stays
function openResetMapStats(opener){
  let L;
  const close = () => L.close();
  L = pf2Layer(opener, close);
  const dlg = el(`<div class="pf2-dlg" role="alertdialog" aria-modal="true" aria-labelledby="pf2DlgT" aria-describedby="pf2DlgD">
    <h3 id="pf2DlgT">آمار نقشه پاک بشه؟</h3>
    <div id="pf2DlgD"><p>این‌ها صفر می‌شن:</p><ul><li>آمار بازی روی نقشه (بازی، راند، کلمه‌ها، بهترین راند، دقت، خانه‌ها)</li><li>نشان‌های نقشه</li></ul>
    <p>این‌ها می‌مونن: اسم، آواتار، سکه‌ها، خریدها و رکورد مودهای دیگه.</p><p class="pf2-small">اگه وارد حسابت هستی، از حسابت هم پاک می‌شه.</p></div>
    <div class="pf2-row2"><button class="pf2-btn" type="button" data-a="no">نه، بی‌خیال</button><button class="pf2-btn pf2-btn--rd" type="button" data-a="yes">آره، پاک کن</button></div>
  </div>`);
  dlg.querySelector('[data-a="no"]').addEventListener('click', close);
  dlg.querySelector('[data-a="yes"]').addEventListener('click', () => {
    const q = loadProfile(); q.stats = Object.assign({}, MAP_STATS_ZERO); saveProfile(q);
    L.close(); render();
  });
  L.layer.appendChild(dlg);
  dlg.querySelector('[data-a="no"]').focus({ preventScroll: true });
}

// ---------------- TUTORIAL SCREEN ----------------
function renderTutorial(){
  LS.set('seenTutorial', true);
  const wrap = el(`<div class="setup-page tut"></div>`);
  wrap.appendChild(el(`<div class="setup-head"><div class="setup-brand">آموزش بازی</div></div>`));
  const dur = faNum(state.roundDuration);
  const last = faNum(state.trackLength);

  wrap.appendChild(el(`<div class="team-card tut-intro">
    <h2 class="set-card__title">آموزش بازی</h2>
    <p>«نخ بده» یک بازی حدس کلمات گروهیه. هر تیم می‌خواد زودتر از بقیه خودش رو به خانه‌ی آخر نقشه برسونه؛ و راهش اینه که کلمه‌ها رو درست توضیح بده و درست حدس بزنه.</p>
    <ol class="tut-steps">
      <li><span class="tut-steps__n">۱</span><span>توضیح بده</span></li>
      <li><span class="tut-steps__n">۲</span><span>حدس بزن</span></li>
      <li><span class="tut-steps__n">۳</span><span>امتیاز بگیر</span></li>
      <li><span class="tut-steps__n">۴</span><span>جلو برو</span></li>
    </ol>
    <div class="tut-facts">
      <div class="set-stat"><b>${dur}</b><span>ثانیه هر راند</span></div>
      <div class="set-stat"><b>${last}</b><span>خانه تا پایان</span></div>
      <div class="set-stat"><b>${faNum(state.obstacles.length)}</b><span>خانه‌ی ویژه</span></div>
    </div>
  </div>`));

  const wordCells = [1,2,3,4,5,6].map(n => `<li><b>${faNum(n)}</b><span>کلمه‌ی ${faNum(n)}</span></li>`).join('');
  const actionRows = ACTION_CARDS.map(c => `<li><b>${c.title}</b><span>${c.instruction}</span></li>`).join('');

  const sections = [
    ['🎯', 'هدف بازی', `
      <p>اولین تیمی که مهره‌اش به خانه‌ی <b>${last}</b> برسه، برنده‌ست.</p>
      <p>مهره‌ی هر تیم روی نقشه جلو می‌ره؛ هر چقدر راندت بهتر باشه، بیشتر جلو می‌ری.</p>`],
    ['🧶', 'آماده‌سازی', `
      <p>دو یا چند تیم تشکیل بدین. مهره‌ی هر تیم روی خانه‌ی شروع قرار می‌گیره.</p>
      <p>می‌تونین روی یک گوشی بازی کنین یا از بخش «بازی آنلاین» یک اتاق بسازین و بقیه با کد اتاق وارد بشن.</p>`],
    ['🔁', 'نوبت هر تیم', `
      <p>تیم‌ها به نوبت بازی می‌کنن. در هر نوبت <b>یک نفر</b> از تیم، «توضیح‌دهنده» می‌شه و بقیه‌ی هم‌تیمی‌ها حدس می‌زنن. دفعه‌ی بعد که نوبت این تیم شد، نفر بعدی توضیح می‌ده.</p>
      <p>هر راند <b>${dur} ثانیه</b> طول می‌کشه و با زدن دکمه‌ی شروع تایمر آغاز می‌شه.</p>`],
    ['🃏', 'کارت و کلمه', `
      <p>هر بار روی صفحه <b>یک کلمه</b> می‌آید. فقط توضیح‌دهنده اون رو می‌بینه و باید بدون گفتن خودِ کلمه، توضیحش بده تا هم‌تیمی‌ها حدس بزنن.</p>
      <p>با هر «درست» یا «رد شد» کلمه‌ی بعدی میاد. کلمه‌ها قاطی شدن و تا وقتی همه‌ی کلمه‌ها استفاده نشده، هیچ کلمه‌ای تکرار نمی‌شه.</p>`],
    ['💬', 'توضیح دادن', `
      <p>توضیح‌دهنده کلمه رو با جمله‌ها و مثال‌هاش توضیح می‌ده، ولی <b>نباید</b> خودِ کلمه رو بگه.</p>
      <p>اگه هم‌تیمی‌ها درست حدس زدن، دکمه‌ی «درست» رو بزن تا کارت بعدی بیاد. اگه توضیح دادن سخته، «رد شد» رو بزن؛ البته رد کردن امتیاز منفی داره.</p>
      <p>اگه توضیح‌دهنده راهنمایی غیرمجاز بده (مثلاً کلمه رو بگه)، هر کسی می‌تونه دکمه‌ی «راهنمایی غیرمجاز» رو بزنه. تایمر می‌ایسته و تیم مقابل تصمیم می‌گیره: تأیید یا برگردوندن. اگه تأیید بشه، یک امتیاز منفی ثبت می‌شه.</p>`],
    ['➕', 'امتیاز و حرکت', `
      <ul class="tut-list">
        <li><b dir="ltr">+۱</b><span>هر جواب درست</span></li>
        <li><b dir="ltr">−۱</b><span>هر «رد شد»</span></li>
        <li><b dir="ltr">−۱</b><span>هر راهنمایی غیرمجاز</span></li>
      </ul>
      <p>آخر راند، امتیاز خالص همون تعداد خانه‌ایه که مهره جلو (یا عقب) می‌ره. مثلاً ۵ درست، ۱ رد و ۱ خطا یعنی ${faNum(5-1-1)} خانه جلو.</p>`],
    ['🎡', 'خانه‌های ویژه و گردونه', `
      <p>روی نقشه <b>${faNum(state.obstacles.length)} خانه‌ی ویژه</b> هست. هر تیمی آخر راند روی یکی از اونا بایسته، گردونه رو می‌چرخونه و یک «کارت فرمان» می‌گیره.</p>
      <p>اثر بعضی کارت‌ها همون لحظه اعمال می‌شه و بعضی‌ها روی راند بعدی تیم اثر می‌ذارن. کارت‌های حمله‌ای تیم هدف رو خودت انتخاب می‌کنی.</p>
      <p>«کارت نجات» حمله‌ی بعدی علیه تیمت رو خنثی می‌کنه.</p>`],
    ['⚡', 'کارت‌های فرمان', `
      <p>این‌ها همه‌ی کارت‌هایی‌ان که ممکنه از گردونه دربیاد:</p>
      <ul class="tut-list tut-list--cards">${actionRows}</ul>`],
    ['💡', 'نکته‌های آخر', `
      <p>• اگه عقب‌تر از خانه‌ی شروع بری، همون‌جا می‌مونی.</p>
      <p>• کارت‌های فرمان می‌تونن بازی رو کامل برگردونن، پس تا آخرش امیدوار باش!</p>`],
  ];

  const toggleAll = el(`<button class="tut-toggle"></button>`);
  const secEls = [];
  const syncToggle = () => { toggleAll.textContent = secEls.every(d => d.open) ? 'بستن همه‌ی بخش‌ها' : 'باز کردن همه‌ی بخش‌ها'; };
  toggleAll.addEventListener('click', () => {
    const open = !secEls.every(d => d.open);
    secEls.forEach(d => { d.open = open; });
    syncToggle();
  });
  wrap.appendChild(toggleAll);

  sections.forEach(([icon, title, body], i) => {
    const d = el(`<details class="team-card tut-sec"${i === 0 ? ' open' : ''}>
      <summary><span class="tut-sec__ico">${icon}</span><span class="tut-sec__title">${title}</span><span class="tut-sec__chev" aria-hidden="true"></span></summary>
      <div class="about-body tut-sec__body">${body}</div>
    </details>`);
    d.addEventListener('toggle', syncToggle);
    secEls.push(d);
    wrap.appendChild(d);
  });
  syncToggle();

  const start = el(`<button class="setup-start tut-start"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5.5 19 12 8 18.5 Z"/></svg><span>شروع بازی</span></button>`);
  start.addEventListener('click', () => { state.screen = 'setup'; render(); });
  wrap.appendChild(start);
  return wrap;
}

// Screens you may leave with a visible control. The board is deliberately
// excluded: a round in progress should not be abandoned by a stray tap.
const NO_BACK_SCREENS = ['splash', 'welcome', 'onboard', 'home', 'board', 'online-board', 'daily', 'homo', 'nakhchin', 'vajebaf', 'gooyesh', 'nakhkeshi', 'settings', 'profile'];   // «حدس کلمه» and «کدوم درسته؟» draw their own

function attachBackButton(app){
  if(NO_BACK_SCREENS.includes(state.screen) || suOn() || tvOn() || svOn() || fvOn() || rvOn() || qvOn()) return;      // the page of the teams and the page of modes and board have their own
  if(state.foulPending || state.actionPickActive || state.roundEnded || state.animating) return;
  const btn = el(`<button class="app-back" aria-label="بازگشت"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12H21M13 4l8 8-8 8"/></svg></button>`);
  btn.addEventListener('click', goBack);
  app.appendChild(btn);
}
function handleAppBack(){
  if(state.screen === 'splash' || state.screen === 'welcome') return true;
  if(self.nbUI && nbUI.shut()) return true;      // an open question or message folds first
  if(state.screen === 'onboard'){
    if(state.obStep === 'email'){ acc.err = ''; state.obInfo = ''; state.obStep = 'login'; render(); }
    else if(state.obStep === 'login' && state.obReturn) obLeave();
    return true;
  }
  if(state.homeSheet){ state.homeSheet = false; render(); return true; }
  if(emBack()) return true;                // the three solo modes: an open sheet, then the round
  if(dvBack()) return true;                // portrait phones: «حدس کلمه» closes its question, or asks it
  if(state.screen === 'daily' && wr){ wrAskLeave(); return true; }
  if(state.screen === 'daily' && !dl.choose){ dl.choose = true; render(); return true; }
  // inside «کدوم درسته؟», back steps out of a round or a duel to the choice first
  if(nvBack()) return true;                // portrait phones: «نخ‌چین» closes its question, or asks it
  if(state.screen === 'nakhchin' && ncOn){ ncAskLeave(); return true; }
  if(state.screen === 'nakhchin' && nc){ ncStop(); nc = null; render(); return true; }
  if(state.screen === 'homo' && (ho || hd)){ homoStopTimer(); clearTimeout(hdT); ho = null; hd = null; render(); return true; }
  if(suOn() && suShut()) return true;      // an open menu of the modes or the board folds first
  if(tvShut()) return true;                // so does an open sheet of the teams
  if(svShut() || fvShut() || rvShut() || qvShut()) return true;    // and of the shop, the friends and the rooms
  // a mid-round decision must not be skipped by a stray back press
  if(state.showAbout){ state.showAbout = false; render(); return true; }
  if(state.foulPending || state.actionPickActive || state.roundEnded || state.animating) return true;
  // painted scenes: the phone's back key asks first, like the button on the screen
  if(state.screen === 'board' && !state.winner && skinShown()){ stopPrep(); state.skSheet = state.skSheet ? null : 'exit'; render(); return true; }
  if(state.screen === 'home'){
    // the browser already consumed one entry, so the next press really exits;
    // say so instead of leaving the game by accident
    state.toast = 'برای خروج، دوباره دکمه بازگشت را بزنید';
    render();
    clearTimeout(window.__toastT);
    window.__toastT = setTimeout(() => { state.toast = null; render(); }, 1900);
    return false;
  }
  goBack();
  return true;
}

function installBackHandler(){
  if(!window.history || !window.history.pushState) return;
  try { history.pushState({ nb: 1 }, ''); } catch(e){ return; }
  window.addEventListener('popstate', () => {
    if(handleAppBack()){
      // re-arm so the following back press reaches the game too
      try { history.pushState({ nb: 1 }, ''); } catch(e){}
    }
  });
}

function askLeaveBoard(){
  nbUI.leave('از بازی بیرون می‌ری؟', 'امتیازها و جای مهره‌ها تا اول این نوبت ذخیره است. وقتی برگردی، همین نوبت از اول شروع می‌شه.', goBack, 'ادامهٔ بازی', 'خروج به خانه');
}
function askLeaveOnline(){
  if(!online.room || state.winner) return onlineLeaveRoom();
  nbUI.leave('از بازی بیرون بری؟', 'بازی برای بقیه هم ادامه پیدا می‌کنه ولی تو دیگه توش نیستی.', onlineLeaveRoom, 'ادامهٔ بازی', 'خروج از بازی');
}
// how the group game is played, in short; the whole of it is on the page of the tutorial
function groupHelp(){
  nbUI.help('بازی گروهی', ['هر نوبت یک نفر از تیم کلمه رو می‌بینه و بدون گفتن خودش توضیح می‌ده؛ هم‌تیمی‌ها حدس می‌زنن.', `هر راند ${faNum(state.roundDuration)} ثانیه‌ست. هر جواب درست یک امتیاز داره؛ هر «رد شد» و هر راهنمایی غیرمجاز یک امتیاز کم می‌کنه.`,
    'آخر راند مهره به همون تعداد جلو یا عقب می‌ره. خانه‌های ویژه گردونه و کارت فرمان دارن.', 'تیمی که زودتر به خانهٔ آخر برسه برنده‌ست. توضیح کامل در «آموزش بازی» هست.']);
}
function goBack(){
  const s = state.screen;
  if(s === 'online-create' || s === 'online-join'){
    state.screen = 'online-home';
    render();
  } else if(s === 'online-quick' && qvBack()){      // portrait phones: a search is given up first
  } else if(s === 'shop' && state.shopReturn){
    state.screen = state.shopReturn; state.shopReturn = null;
    // the countdown of a public room goes on while its host is in the shop
    if(state.screen === 'online-lobby' && online.room && online.room.public && online.room.phase === 'playing') state.screen = 'online-board';
    render();
  } else if(suOn()){
    setupGoStep(1);
  } else if(s === 'settings' || s === 'profile' || s === 'shop' || s === 'friends' || s === 'cards' || s === 'setup' || s === 'online-home' || s === 'tutorial'){
    state.screen = 'home';
    render();
  } else if(s === 'online-lobby'){
    if(!rvAskLeave()) onlineLeaveRoom();      // the page of portrait phones asks the host first
  } else if(s === 'online-board'){
    askLeaveOnline();
  } else if(s === 'board'){
    stopPrep(); stopTimerInterval();
    state.screen = 'home';
    render();
  } else {
    state.screen = 'home';
    render();
  }
}

function renderBrand(){
  // these screens draw their own header (brand + back), so the global bar
  // would render a second logo and a second back button on top of them
  const ownHeader = ['splash','welcome','onboard','home','online-home','online-create','online-join','setup','board','online-board','online-lobby','settings','profile','shop','friends','cards','tutorial','online-quick','daily','homo','nakhchin','vajebaf','gooyesh','nakhkeshi'];
  if(ownHeader.includes(state.screen)){
    return el(`<div style="display:none;"></div>`);
  }
  const wrap = el(`<div class="brand"></div>`);
  wrap.appendChild(el(`<span class="dot"></span>`));
  wrap.appendChild(el(`<h1 class="brand-h1"><img class="brand-logo" src="assets/logo.webp" alt="نخ بده" decoding="async"></h1>`));
  return wrap;
}

// ---------------- SETUP SCREEN ----------------
// ---- the three steps before a game: teams, words, map ----
const SETUP_STEPS = ['تیم‌ها', 'کلمه‌ها', 'نقشه'];
function buildSetupStepper(step){
  const box = el(`<ol class="stp" aria-label="مراحل آماده‌سازی"></ol>`);
  SETUP_STEPS.forEach((name, i) => {
    const n = i + 1, cls = n < step ? 'is-done' : (n === step ? 'is-on' : '');
    if(i) box.appendChild(el(`<li class="stp__ln ${n <= step ? 'is-done' : ''}" aria-hidden="true"></li>`));
    box.appendChild(el(`<li class="stp__st ${cls}" ${n === step ? 'aria-current="step"' : ''}><i>${n < step ? '✓' : faNum(n)}</i><span>${name}</span></li>`));
  });
  return box;
}
// back / next (or start) at the bottom of a step
function buildSetupNav(o){
  const nav = el(`<div class="stp-nav"></div>`);
  if(o.onPrev){
    const b = el(`<button type="button" class="stp-nav__prev">‹ قبلی</button>`);
    b.addEventListener('click', o.onPrev); nav.appendChild(b);
  }
  if(o.onNext){
    const b = el(`<button type="button" class="stp-nav__next ${o.start ? 'is-start' : ''}"></button>`);
    b.innerHTML = o.start ? `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5.5 19 12 8 18.5 Z"/></svg><span>${o.label}</span>` : `<span>${o.label}</span><span aria-hidden="true">←</span>`;
    b.disabled = !!o.disabled;
    b.addEventListener('click', o.onNext); nav.appendChild(b);
  }
  return nav;
}
function setupGoStep(n){
  state.setupStep = n; render();
  try{ (document.scrollingElement || document.documentElement).scrollTop = 0; const a = document.getElementById('app'); if(a) a.scrollTop = 0; }catch(e){}
}

function renderSetup(){
  // a fresh setup starts at step 1 with the custom-words box empty
  if(!state.setupStep){ state.setupStep = 1; state.customDeck = false; state.customText = ''; }
  // a portrait phone: the modes and the board share one page after the teams
  if(suOn()){ state.customDeck = false; return buildSetupSplit(); }
  suPreload();
  // a portrait phone: the teams are in the courtyard
  if(tvOn()) return tvBuild();
  const step = state.setupStep;
  const wrap = el(`<div class="setup-page setup-page--step stpb"></div>`);

  // ---- header ----
  const header = el(`<div class="setup-head"></div>`);
  header.appendChild(el(`<div class="setup-brand setup-brand--logo">${brandBadge()}<img class="brand-logo" src="assets/logo.webp" alt="نخ بده" decoding="async"></div>`));
  wrap.appendChild(header);
  const STEP_HEAD = [['تیم‌ها و بازیکن‌ها', 'تیم‌ها رو بچین و اسم بازیکن‌ها رو بنویس.'], null, null][step - 1];
  if(STEP_HEAD) wrap.appendChild(el(`<div class="stp-head"><h2>${STEP_HEAD[0]}</h2><p>${STEP_HEAD[1]}</p></div>`));

  if(step === 1){
  // ---- team cards: side by side, the first two face each other ----
  const vsGrid = el(`<div class="vs-grid"></div>`);
  // LOCAL-SETUP-A (NAKHI-B-05): on a portrait phone the referee is Nakhi B; the old picture stays for every other view (CSS swaps them), and comes back if B fails to load
  const vsBadge = buildVsBadge();
  const nkB = el(`<img class="vs-badge__nkb" src="${NAKHI_B}" alt="" decoding="async" loading="lazy" width="350" height="412">`);
  nkB.addEventListener('error', () => { vsBadge.classList.add('is-nkb-off'); nkB.remove(); });
  vsBadge.insertBefore(nkB, vsBadge.firstChild);
  vsGrid.appendChild(vsBadge);
  wrap.appendChild(vsGrid);
  state.teams.forEach((team, ti) => {
    const block = el(`<div class="team-card vs-team" style="--tc:${team.color}"></div>`);

    const head = el(`<div class="team-card__head"></div>`);
    const nameInput = el(`<input class="team-card__name" type="text" value="${escHtml(team.name)}" />`);
    nameInput.addEventListener('input', e => { team.name = e.target.value; syncScoreLabelsOnly(); });
    nameInput.setAttribute('aria-label', 'نام تیم');
    head.appendChild(nameInput);
    head.appendChild(el(`<span class="team-card__color"><span class="team-card__swatch" style="background:${team.color}"></span><span>رنگ تیم روی نقشه</span></span>`));
    const removeTeamBtn = el(`<button class="team-card__x" title="حذف تیم" aria-label="حذف تیم"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6 L18 18 M18 6 L6 18"/></svg></button>`);
    removeTeamBtn.disabled = state.teams.length <= 2;
    removeTeamBtn.addEventListener('click', () => {
      if(state.teams.length <= 2) return;
      state.teams.splice(ti,1);
      render();
    });
    head.appendChild(removeTeamBtn);
    block.appendChild(head);

    const grid = el(`<div class="team-card__players"></div>`);
    team.members.forEach((m, mi) => {
      const cell = el(`<div class="player-cell"></div>`);
      const inp = el(`<input class="player-cell__input" type="text" value="${escHtml(m)}" />`);
      inp.setAttribute('aria-label', 'نام بازیکن ' + faNum(mi + 1));
      inp.addEventListener('input', e => { team.members[mi] = e.target.value; });
      cell.appendChild(inp);
      if(team.members.length > 2){
        const del = el(`<button class="player-cell__x" title="حذف بازیکن" aria-label="حذف ${escHtml(String(m))}"><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6 L18 18 M18 6 L6 18"/></svg></button>`);
        del.addEventListener('click', () => { team.members.splice(mi,1); render(); });
        cell.appendChild(del);
      }
      grid.appendChild(cell);
    });
    block.appendChild(grid);

    const frs = loadFriends().filter(f => !state.teams.some(t => t.members.includes(f.name)));
    if(frs.length){
      const row = el(`<div class="frn-pick"><span>از دوستان:</span></div>`);
      frs.slice(0, 8).forEach(f => {
        const chip = el(`<button class="frn-pick__chip"></button>`);
        chip.textContent = f.name;
        chip.addEventListener('click', () => {
          const slot = team.members.findIndex(m => /^بازیکن\s*[0-9۰-۹]+$/.test(String(m).trim()) || !String(m).trim());
          if(slot >= 0) team.members[slot] = f.name;
          else if(team.members.length < 10) team.members.push(f.name);
          else { toastHome('این تیم پر است'); return; }
          render();
        });
        row.appendChild(chip);
      });
      block.appendChild(row);
    }

    if(team.members.length < 10){
      const addMember = el(`<button class="team-card__add">+ افزودن بازیکن</button>`);
      addMember.addEventListener('click', () => {
        team.members.push('بازیکن ' + faNum(team.members.length + 1));
        render();
      });
      block.appendChild(addMember);
    }
    vsGrid.appendChild(block);
  });

  // ---- add team ----
  if(state.teams.length < 10){
    const addTeam = el(`<button class="setup-addteam">+ افزودن تیم</button>`);
    addTeam.addEventListener('click', () => {
      const idx = state.teams.length;
      state.teams.push({
        id: idx+1, name:'تیم ' + faNum(idx+1), color: TEAM_COLORS[idx % TEAM_COLORS.length], icon: TEAM_ICONS[idx % TEAM_ICONS.length],
        members:['بازیکن ۱','بازیکن ۲'], position:0, score:0, describerIdx:0, timerOverride:null, mods:{}
      });
      render();
    });
    wrap.appendChild(addTeam);
  }
  wrap.appendChild(buildSetupNav({ label: 'تایید و ادامه', onNext: () => setupGoStep(2) }));
  // LOCAL-SETUP-A: the short notices of this step («این تیم پر است») show on this screen too, not only on home
  if(state.toast) wrap.appendChild(el(`<div class="home-toast stpb-toast" role="status" aria-live="polite"></div>`)).textContent = state.toast;
  }

  // ---- board ----
  if(step === 3){
    wrap.appendChild(buildMapViewer(selectedMapId(), () => render(), { local: true }));
    wrap.appendChild(buildSetupNav({ onPrev: () => setupGoStep(2), label: 'شروع بازی', start: true, onNext: startGame }));
    wrap.appendChild(el(`<div class="setup-note">بعد از شروع بازی، از منوی «دیدن به‌عنوان» می‌تونی چیزی که هر بازیکن می‌بینه رو ببینی.</div>`));
  }

  if(step === 2){
  // ---- word packs ----
  wrap.appendChild(buildPackCarousel(selectedPacks(), () => render(), { local: true }));

  state.customDeck = false;
  wrap.appendChild(buildSetupNav({ onPrev: () => setupGoStep(1), label: 'ادامه', onNext: () => setupGoStep(3) }));
  // LOCAL-SETUP-B: «حداقل یک مود باید انتخاب باشد» shows on this screen too, not only on home
  if(state.toast) wrap.appendChild(el(`<div class="home-toast stpb-toast" role="status" aria-live="polite"></div>`)).textContent = state.toast;
  }

  return wrap;
}

function syncScoreLabelsOnly(){ /* names update live via re-render on other actions; no-op here to avoid losing focus */ }

// ---------------- GAME START ----------------
function startGame(){
  tvStart();                 // the teams of the courtyard page become the teams of this game
  state.pausedTeams = null;
  state.setupStep = 0;
  setActiveMap(selectedMapId());
  state.deck = [];
  if(!state.customDeck) state.wordSource = wordsForPacks(selectedPacks());
  state.teams.forEach(t => { t.position = 0; t.score = 0; t.describerIdx = 0; });
  state.currentTeamIdx = 0;
  state.winner = null;
  state.actionMsg = null;
  state.actionPickActive = false;
  state.actionRevealedIdx = null;
  state.actionChosenCard = null;
  // coins a finished turn could not store yet are never dropped by a new game
  state.due = state.due.concat(cleanDue((storedLocalGame() || {}).due));
  settleDue();
  state.hasActiveGame = true;
  state.turnNo = 1;
  state.turnPhase = 'play';
  drawCard();
  state.gameId = newGameId();
  state.viewerKey = describerKey();
  saveLocalGame();
  state.screen = 'board';
  stopPrep();
  if(skinShown()) startPrep(); else render();      // the first turn counts down by itself
}

function newGameId(){ return 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function currentTeam(){ return state.teams[state.currentTeamIdx]; }

// A local game is saved at the start of every turn, and again the moment a turn's result is known, before the token moves.
// phase: play (a turn not finished yet, replayed from its start), result (the result card is next, with the card of a
// special cell when there is one), card (the wheel), won. Positions in the save are final; the movement is only a picture.
function saveLocalGame(){
  if(!state.hasActiveGame || state.winner){ LS.del('game'); return false; }
  const g = { v:1, mapId: activeMapId, teams: JSON.parse(JSON.stringify(state.pausedTeams || state.teams)), currentTeamIdx: state.currentTeamIdx, roundDuration: state.roundDuration, at: Date.now(),
    gid: state.gameId, turn: state.turnNo, phase: state.turnPhase };
  if(state.turnPhase !== 'play') g.sum = state.lastRoundSummary;
  if(state.actionChosenIdx !== null && state.actionChosenIdx !== undefined && (state.turnPhase === 'result' || state.turnPhase === 'card')) g.card = state.actionChosenIdx;
  if(state.due.length) g.due = state.due;
  return LS.set('game', g);
}
// the order matters: the game with what is due, then the profile with coins and receipt, then the game without it
function commitTurn(){
  saveLocalGame();
  if(state.due.length && settleDue()) saveLocalGame();
}
function storedLocalGame(){
  const g = LS.get('game', null);
  const ok = g && Array.isArray(g.teams) && g.teams.length >= 2 &&
    g.teams.every(t => t && typeof t.name === 'string' && Array.isArray(t.members) && t.members.length);
  return ok ? g : null;
}
function hasSavedGame(){
  return (state.hasActiveGame && !state.winner && state.teams.length >= 2) || !!storedLocalGame();
}
function resumeLocalGame(){
  if(!(state.hasActiveGame && !state.winner)){
    const g = storedLocalGame();
    if(!g){ LS.del('game'); toastHome('بازی ذخیره‌شده پیدا نشد'); return; }
    // a game saved before v210 has no id: one is made from its save time, so it is the same on every opening
    const known = typeof g.gid === 'string' && /^[gL][a-z0-9]{1,14}$/.test(g.gid) && Number.isInteger(g.turn) && g.turn > 0;
    state.gameId = known ? g.gid : g.at > 0 ? ('L' + Math.floor(g.at).toString(36)).slice(0, 15) : newGameId();
    state.turnNo = known ? g.turn : 1;
    const sumOk = g.sum && typeof g.sum === 'object', cardOk = Number.isInteger(g.card) && !!ACTION_CARDS[g.card];
    state.turnPhase = known && sumOk && (g.phase === 'result' || g.phase === 'won' || (g.phase === 'card' && cardOk)) ? g.phase : 'play';
    state.lastRoundSummary = sumOk ? g.sum : null;
    state.actionChosenIdx = cardOk && state.turnPhase !== 'play' ? g.card : null;
    state.due = state.due.concat(cleanDue(g.due));
    state.teams = g.teams;
    setActiveMap(g.mapId || 'iran');
    if(!state.customDeck) state.wordSource = wordsForPacks(selectedPacks());      // the chosen modes also after the app was closed
    state.currentTeamIdx = Math.min(Math.max(g.currentTeamIdx || 0, 0), g.teams.length - 1);
    if(g.roundDuration >= 10 && g.roundDuration <= 180) state.roundDuration = g.roundDuration;
    state.hasActiveGame = true;
    state.winner = null;
  } else {
    // a board chosen (or bought) while this game was paused is for the next game; this one goes on on its own board
    const g = storedLocalGame();
    if(g && (!g.gid || g.gid === state.gameId)) setActiveMap(g.mapId || 'iran');
    if(state.pausedTeams) state.teams = state.pausedTeams;
  }
  state.pausedTeams = null;
  if(state.animating){ state.screen = 'board'; render(); return; }      // the token is still on its way
  stopPrep(); stopTimerInterval();
  if(state.due.length && settleDue()) saveLocalGame();
  // an unfinished round is replayed from its start; a finished one goes on from its saved step below
  state.roundEnded = false; state.timerRunning = false; state.timeLeft = state.roundDuration;
  state.correctCount = 0; state.skipCount = 0; state.foulCount = 0; state.foulPending = false;
  const card = state.turnPhase === 'play' ? null : state.actionChosenIdx;
  state.animating = false; state.actionPickActive = false; state.actionChosenCard = null; state.actionChosenIdx = null;
  state.actionRevealedIdx = null;
  state.teams.forEach(t => { if(t.mods){ delete t.mods.forcedNumber; delete t.mods.predictNumber; delete t.mods.predictBonus; } });
  state.deck = [];
  resetWheel();
  drawCard();
  state.viewerKey = describerKey();
  state.screen = 'board';
  if(state.turnPhase === 'won'){ showLocalWin(); return; }
  // before v210 a card could put a team on the last cell without a win; such a game goes to the winner's page. The prize is paid
  // by the same receipt, once. Who came first is not in the save: of several teams there, the one with the highest score wins,
  // and when the highest score is shared the game goes on as it did.
  const done = state.teams.filter(t => t.position >= state.trackLength - 1);
  const best = done.filter(t => done.every(o => o === t || t.score > o.score));
  if(best.length === 1){ state.currentTeamIdx = state.teams.indexOf(best[0]); winLocalGame(); return; }
  if(state.turnPhase !== 'play'){
    state.roundEnded = state.turnPhase === 'result';
    if(Number.isInteger(card)) openActionCard(card);
  }
  render();
}
function describerKey(){
  const t = currentTeam();
  return state.currentTeamIdx + ':' + (t.describerIdx % t.members.length);
}

// ---- words ----
function mulberry32(seed){
  let a = seed | 0;
  return function(){
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled(list, rand){
  const a = list.slice();
  for(let i = a.length - 1; i > 0; i--){
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// Online, every phone has to show the same word. The host picks a seed when the
// game starts and the room only counts how many words have been used; each phone
// shuffles the list with that seed and reads the same position.
const wordOrderCache = {};
function onlineWordAt(idx, seed){
  const key = (seed | 0) || 1;
  const ids = (online.room && Array.isArray(online.room.packs)) ? online.room.packs : null;
  const ck = key + ':' + (ids ? ids.join(',') : '');
  const order = wordOrderCache[ck] || (wordOrderCache[ck] = shuffled(ids ? wordsForPacks(ids) : WORD_LIST, mulberry32(key)));
  return order[((idx % order.length) + order.length) % order.length];
}
function onlineNextWordIdx(){
  const cur = online.room && online.room.currentCardIdx;
  return (cur == null ? 0 : cur) + 1;
}

// One word per card, taken from a shuffle so nothing repeats until the list runs out.
function drawCard(){
  if(state.deck.length === 0){
    state.deck = shuffled(state.wordSource, Math.random);
  }
  state.currentCard = state.deck.pop();
}

// ---------------- BOARD SCREEN ----------------
function buildFoulRow(onAdd, onResolve){
  // anyone at the table can raise an illegal hint, and anyone can settle it:
  // the rival team is the real referee, so this is not locked to one team
  if(state.foulPending){
    const bar = el(`<div class="foul-row foul-row--pending"></div>`);
    bar.appendChild(el(`<span class="foul-pending__label">راهنمایی غیرمجاز بود؟</span>`));
    const yes = el(`<button class="foul-confirm"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 L10 17.5 L19 7"/></svg><span>تأیید</span></button>`);
    yes.addEventListener('click', () => onResolve(true));
    const no = el(`<button class="foul-undo"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 L4 9 L9 4"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg><span>برگردان</span></button>`);
    no.addEventListener('click', () => onResolve(false));
    bar.appendChild(yes);
    bar.appendChild(no);
    return bar;
  }
  const row = el(`<div class="foul-row"></div>`);
  const btn = el(`<button class="foul-btn"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 L22 20 L2 20 Z"/><path d="M12 9.6v4.2"/><path d="M12 17h.01"/></svg><span>راهنمایی غیرمجاز</span>${state.foulCount ? `<span class="foul-count">${faNum(state.foulCount)}</span>` : ''}</button>`);
  btn.disabled = !state.timerRunning;
  btn.addEventListener('click', onAdd);
  row.appendChild(btn);
  return row;
}

function renderBoard(){
  const wrap = el(`<div class="play-screen"></div>`);

  if(state.winner){
    wrap.appendChild(renderWinner());
    return wrap;
  }

  const [vTeamIdx, vMemberIdx] = state.viewerKey.split(':').map(Number);
  const isTurnTeam = vTeamIdx === state.currentTeamIdx;
  const isDescriber = isTurnTeam && (vMemberIdx === (currentTeam().describerIdx % currentTeam().members.length));
  let roleLabel = '';
  if(isDescriber) roleLabel = 'توضیح‌دهنده';
  else if(isTurnTeam) roleLabel = 'هم‌تیمی توضیح‌دهنده';
  else roleLabel = 'ناظر (تیم دیگر)';

  // ---- compact header: back + brand + turn pill ----
  const header = el(`<div class="play-head"></div>`);
  header.appendChild(el(`<div class="play-turn"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7.5.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM9 13c-3.3 0-6 1.8-6 4v2h12v-2c0-2.2-2.7-4-6-4Zm7.5.5c-.7 0-1.4.1-2 .3 1.2 1 2 2.3 2 3.7V19H22v-1.8c0-2-2.4-3.7-5.5-3.7Z"/></svg><span>نوبت ${escHtml(currentTeam().name)}</span></div>`));
  header.appendChild(el(`<div class="play-brand play-brand--logo">${brandBadge()}<img class="brand-logo" src="assets/logo.webp" alt="نخ بده" decoding="async"></div>`));
  wrap.appendChild(header);

  // ---- compact status row: cell | role | viewer select ----
  const status = el(`<div class="play-status"></div>`);
  status.appendChild(el(`<div class="play-status__item"><svg viewBox="0 0 24 24" width="16" height="16" fill="#E9B94C"><path d="M12 3 2.5 11h2.3v9h5.1v-5.6h4.2V20h5.1v-9h2.3L12 3Z"/></svg><span>خانه ${faNum(currentTeam().position + 1)} از ${faNum(state.trackLength)}</span></div>`));
  status.appendChild(el(`<span class="play-status__sep"></span>`));
  status.appendChild(el(`<div class="play-status__item play-status__role">${roleLabel}</div>`));
  const select = el(`<select class="play-status__select" aria-label="دیدن صفحه به‌عنوان کدام بازیکن"></select>`);
  state.teams.forEach((team, ti) => {
    const optGroup = el(`<optgroup label="${escHtml(team.name)}"></optgroup>`);
    team.members.forEach((m, mi) => {
      const key = ti+':'+mi;
      const opt = el(`<option value="${key}">${escHtml(m)}</option>`);
      if(key === state.viewerKey) opt.selected = true;
      optGroup.appendChild(opt);
    });
    select.appendChild(optGroup);
  });
  select.addEventListener('change', e => { state.viewerKey = e.target.value; render(); });
  status.appendChild(select);
  wrap.appendChild(status);

  if(state.animating || state.roundEnded || state.actionPickActive) state.skSheet = null;
  if(state.animating){
    wrap.appendChild(renderMapFullScreen());
    wrap.appendChild(el(`<div class="pick-intro">در حال حرکت روی نقشه…</div>`));
    return wrap;
  }

  if(state.roundEnded){
    const pendingAction = state.actionPickActive;
    wrap.appendChild(buildRoundResult(() => {
      state.roundEnded = false;
      // when a special cell is pending, the action phase is what ends the turn —
      // advancing here too would skip the next team
      if(pendingAction){ state.turnPhase = 'card'; saveLocalGame(); render(); return; }
      nextTurn();
      render();
    }, pendingAction ? 'روی خونه‌ی ویژه افتادی — برو سراغ گردونه' : null));
    return wrap;
  }

  if(state.actionPickActive){
    const t = currentTeam();
    const s = state.lastRoundSummary || {};
    if(!state.actionChosenCard){
      const ai = drawActionCard();
      state.actionChosenIdx = ai;
      state.actionChosenCard = ACTION_CARDS[ai];
    }
    wrap.appendChild(renderMapFullScreen());
    wrap.appendChild(el(`<div class="action-banner" style="border-color:var(--teal); background:rgba(51,201,181,.12); text-align:right; margin-bottom:10px;">
      <div class="cardtag" style="color:var(--teal);">خلاصه‌ی این راند — ${escHtml(s.teamName || '')}</div>
      <p style="margin:0 0 4px;">✓ درست: ${faNum(s.correct ?? 0)} &nbsp; | &nbsp; ✕ رد شده: ${faNum(s.skip ?? 0)}</p>
      <p style="margin:0;">تغییر امتیاز: ${(s.scoreChange ?? 0) >= 0 ? '+' : '−'}${faNum(Math.abs(s.scoreChange ?? 0))} — حرکت: ${(s.moved ?? 0) >= 0 ? '+' : '−'}${faNum(Math.abs(s.moved ?? 0))} خانه</p>
    </div>`));
    const backdrop = el(`<div class="card-modal-backdrop"></div>`);
    const modal = el(`<div class="card-modal"></div>`);
    if(!state.wheelDone){
      modal.appendChild(el(`<div class="act-lead">روی خونه‌ی کارت ویژه فرود اومدی!</div>`));
      modal.appendChild(renderWheelStage(state.actionChosenIdx, state.wheelSpun, true, () => {
        state.wheelSpun = true;
        sfxHop();
        render();
      }));
      backdrop.appendChild(modal);
      wrap.appendChild(backdrop);
      wrap.appendChild(renderScoreboard());
      return wrap;
    }
    modal.appendChild(el(`<div class="act-lead">گردونه این کارت رو برات آورد!</div>`));
    modal.appendChild(renderActionCard(state.actionChosenCard, state.actionChosenIdx));
    const effect = ACTION_EFFECTS[state.actionChosenIdx];
    const choiceUI = buildEffectChoiceUI(effect, t.id, (targetId) => {
      const targetTeam = targetId ? state.teams.find(x => x.id === targetId) : null;
      applyActionCardEffect(effect, t, targetTeam);
      state.actionPickActive = false;
      state.actionRevealedIdx = null;
      state.actionChosenCard = null;
      state.actionChosenIdx = null;
      resetWheel();
      // «پرش ناگهانی» can reach the last cell: that is a win like any other
      if(effect && effect.type === 'moveNow' && t.position >= state.trackLength - 1){ winLocalGame(); return; }
      nextTurn();
      render();
    });
    modal.appendChild(choiceUI);
    backdrop.appendChild(modal);
    wrap.appendChild(backdrop);
    wrap.appendChild(renderScoreboard());
    return wrap;
  }

  // ---- compact timer ----
  const timerView = renderPlayTimer();

  // ---- main word card (visual focus) ----
  const wv = skinShown();
  const cardViewEl = wv && !state.timerRunning ? prepCard() : renderCardView(isDescriber, isTurnTeam);
  if(!wv && state.flashFeedback === 'correct') cardViewEl.classList.add('flash-correct');
  if(!wv && state.flashFeedback === 'wrong') cardViewEl.classList.add('flash-wrong');
  applyScene(wrap);
  wrap.appendChild(sceneStage(timerView, cardViewEl));

  // ---- one row of action buttons ----
  const blocked = currentTeam().mods && currentTeam().mods.blockSkip;
  const actions = el(`<div class="play-actions"></div>`);

  const skipBtn = el(`<button class="play-act play-act--skip"><span class="play-act__ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6 L18 18 M18 6 L6 18"/></svg></span><span>رد شد</span></button>`);
  skipBtn.disabled = !state.timerRunning || blocked;
  skipBtn.addEventListener('click', onSkip);

  const effectiveDuration = currentTeam().timerOverride || state.roundDuration;
  const startBtn = el(`<button class="play-act play-act--start"><span class="play-act__ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5.5 19 12 8 18.5 Z"/></svg></span><span>شروع تایمر</span></button>`);
  startBtn.disabled = state.timerRunning;
  startBtn.addEventListener('click', startTimer);

  const correctBtn = el(`<button class="play-act play-act--ok"><span class="play-act__ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 L10 17.5 L19 7"/></svg></span><span>درست گفت</span></button>`);
  correctBtn.disabled = !state.timerRunning;
  correctBtn.addEventListener('click', onCorrect);

  actions.appendChild(correctBtn);      // in a right-to-left screen the first button sits on the right: the most used one, under the thumb
  actions.appendChild(startBtn);
  actions.appendChild(skipBtn);
  wrap.appendChild(buildFoulRow(onFoul, resolveFoul));
  wrap.appendChild(actions);

  wrap.appendChild(buildPlayScore());
  if(skinOn()) dressBoard(wrap, header, timerView, { ok: correctBtn, skip: skipBtn, start: startBtn, blocked, roleLabel, select });
  if(self.nbUI){                            // wide screens: the same two round buttons as everywhere (css hides them where the painted scene has its own)
    const back = nbUI.round('back', 'برگشت', askLeaveBoard, 'pb-r'); back.disabled = !!state.foulPending;
    header.classList.add('play-head--nb'); header.prepend(back); header.append(nbUI.round('help', 'روش بازی', groupHelp, 'pb-r'));
  }

  return wrap;
}

// ---- the painted scene (phone portrait, local game, word view only) ----
const clockText = s => faNum(Math.floor(s / 60)) + ':' + faNum(String(s % 60).padStart(2, '0'));
let prepT = null;
function stopPrep(){ if(prepT){ clearInterval(prepT); clearTimeout(prepT); prepT = null; } if(state.prep){ state.prep = 0; return true; } return false; }
// five seconds to hold the phone, before the turn; the turn's own time starts after it
function startPrep(){
  if(prepT || state.timerRunning || state.foulPending || state.roundEnded || state.animating || state.actionPickActive || state.winner) return;
  loadKnitPawns();
  if(!skinShown()){ startTimer(); return; }
  const own = cardArt(); if(own) new Image().src = own.big;
  ['card-c1', 'card-c2'].forEach(n => { new Image().src = 'assets/persian/scenes/' + n + '.webp'; });
  state.skSheet = null; state.prep = 5; sfxTick(); render();
  prepT = setInterval(() => {
    if(state.screen !== 'board' || document.hidden || !skinShown()){ if(stopPrep()) render(); return; }
    state.prep -= 1;
    if(state.prep <= 0){      // a short «شروع!», then the turn with its whole time
      clearInterval(prepT); state.prep = 'go'; render();
      prepT = setTimeout(() => { stopPrep(); if(state.screen === 'board' && !document.hidden) startTimer(); else if(state.screen === 'board') render(); }, 600); return;
    }
    sfxTick();
    const n = document.querySelector('.wv-cd__n'); if(n){ n.textContent = faNum(state.prep); n.classList.remove('is-new'); void n.offsetWidth; n.classList.add('is-new'); } else render();
  }, 1000);
}
document.addEventListener('visibilitychange', () => { if(document.hidden){ document.querySelectorAll('.wv-ghost').forEach(g => g.remove()); document.querySelectorAll('.wv .is-in').forEach(k => k.classList.remove('is-in')); if(stopPrep()) render(); } });
{ const m = matchMedia('(max-width:600px) and (orientation:portrait)'); if(m.addEventListener) m.addEventListener('change', () => {
  if(state.screen !== 'board') return;
  // an open turn-result card stays: css swaps the two cards, a redraw would hide them for seconds
  if(state.roundEnded && document.querySelector('.tc-ov.is-in')){ if(mapCamEl && mapWorldEl) requestAnimationFrame(() => positionMapCamera(mapCamEl, mapWorldEl)); return; }
  stopPrep(); render();
}); }
function prepCard(){
  const t = currentTeam(), k = el(`<div class="play-card play-card--prep"><div class="wv-prep"></div></div>`), b = k.firstChild;
  const n = el(`<strong></strong>`); n.textContent = 'نوبت ' + t.name; b.appendChild(n);
  const s = el(`<span></span>`); s.textContent = 'گوشی دست ' + t.members[t.describerIdx % t.members.length] + ' باشه'; b.appendChild(s);
  return k;
}
// the countdown: only the team, the number and «آماده باش» on the scene's own background
function buildCount(){
  const go = state.prep === 'go', d = el(`<div class="wv-cd ${go ? 'is-go' : ''}"><div class="wv-pl"></div><div class="wv-cd__c"><svg viewBox="-100 -100 200 200" aria-hidden="true">${Array.from({length:20}, (_, i) => `<path d="M0 ${i % 2 ? -74 : -70}V${i % 2 ? -84 : -96}" transform="rotate(${i * 18})"/>`).join('')}</svg><b class="wv-cd__n" role="status" aria-live="assertive">${go ? 'شروع!' : faNum(state.prep)}</b></div><div class="wv-pl wv-pl--s"><i></i>آماده باش<i></i></div></div>`);
  d.firstElementChild.textContent = 'نوبت ' + currentTeam().name; return d;
}
const WV_RING = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="in" cx="60" cy="60" r="55"/><circle class="tr" cx="60" cy="60" r="48"/><circle class="pr" cx="60" cy="60" r="48" pathLength="100" transform="rotate(-90 60 60)"/></svg><b></b>`;
function paintTurnClock(){
  const c = timerEl && timerEl.querySelector('.wv-t'); if(!c) return;
  const full = currentTeam().timerOverride || state.roundDuration, left = state.timerRunning ? state.timeLeft : full, total = state.timerRunning ? Math.max(1, state.skTotal || full) : full, f = Math.max(0, Math.min(1, left / total));
  c.querySelector('b').textContent = clockText(left); c.style.setProperty('--f', f);
  c.querySelector('.wv-end').textContent = state.timerRunning && left <= 10 ? '۱۰ ثانیه‌ی آخر' : 'رو به پایان';
}
// one width for every word; only the height follows the number of lines (three frames of the same card, none of them stretched)
function fitCard(card){
  const w = card.querySelector('.play-card__word'); if(!w || !card.isConnected) return;
  if(card.closest('.sk-pic')) return fitPic(card, w);
  const cs = getComputedStyle(w), base = parseFloat(cs.fontSize), prov = card.classList.contains('is-prov');
  const lines = () => Math.round((w.offsetHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / (parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5));
  let n = lines();
  if(prov){ let k = 1.25; do { w.style.fontSize = (base * k).toFixed(1) + 'px'; n = lines(); k -= .05; } while((n > 3 || w.scrollWidth > w.clientWidth + 1) && k >= 1); }      // a proverb may take a third line instead of small letters
  else if(n <= 1){      // one line: a little larger when short, always clear of the flowers
    const x = (fitCard.cv || (fitCard.cv = document.createElement('canvas'))).getContext('2d'); x.font = `${cs.fontWeight} ${base}px ${cs.fontFamily}`;
    w.style.fontSize = Math.min(base * 1.2, base * card.offsetWidth * .62 / x.measureText(w.textContent).width).toFixed(1) + 'px'; w.style.whiteSpace = 'nowrap';
  }
  card.classList.toggle('is-l1', n <= 1); card.classList.toggle('is-l2', n === 2);
}
// a card of the shop has one height; the word takes the largest size that stays on its sign: one line, else two, else three
function fitPic(card, w){
  const W = card.offsetWidth, h = W * .25, set = f => { w.style.fontSize = f + 'px'; };
  w.style.whiteSpace = 'nowrap'; let f = Math.min(76, W * .19); set(f);
  while(f > 24 && (w.scrollWidth > w.clientWidth + 1 || w.offsetHeight > h * 1.25)) set(--f);
  if(w.scrollWidth <= w.clientWidth + 1 && f > 24) return;
  w.style.whiteSpace = 'normal'; f = Math.min(40, W * .1); set(f);
  while(f > 13 && (w.scrollWidth > w.clientWidth + 1 || w.offsetHeight > h)) set(f -= .5);
}
// an answered card leaves to its side (up and right: guessed, down and left: passed) and the next one appears in the middle.
// Only a picture of the old card moves: the count, the clock and the next word are settled before it starts.
const SLIDE = { out:160, wait:140, in:120, x:.62, y:.44, turn:12 };      // x, y: share of the card's width
let slideLock = 0, flashT = null;
const slideBusy = () => slideLock > 0;
// the marks answer again only after a frame in which the next card is really on the screen, however slow the phone is
function holdMarks(){
  const me = slideLock = Date.now() + Math.random(), end = performance.now() + SLIDE.wait + SLIDE.in; let seen = 0;
  const step = () => {
    if(slideLock !== me) return;
    const k = document.querySelector('.play-screen.wv .play-card:not(.wv-ghost)');
    const moving = k && (k.getAnimations ? k.getAnimations().some(a => a.playState !== 'finished') : performance.now() < end);
    seen = moving ? 0 : seen + 1;
    if(!state.timerRunning || seen > 1) slideLock = 0; else requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function answerCard(dir){
  const old = document.querySelector('.play-screen.wv .play-card'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let ghost = null;
  if(old && !calm){
    const a = old.getBoundingClientRect(), b = old.closest('.play-screen').getBoundingClientRect();
    ghost = old.cloneNode(true); ghost.classList.remove('is-flip', 'is-in'); ghost.classList.add('wv-ghost');
    ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
    ghost.style.cssText += `;left:${a.left - b.left}px;top:${a.top - b.top}px;width:${a.width}px;height:${a.height}px;--out:${SLIDE.out}ms;--dx:${dir * a.width * SLIDE.x}px;--dy:${-dir * a.width * SLIDE.y}px;--turn:${-SLIDE.turn}deg`;
  }
  drawCard(); render();
  const s = document.querySelector('.play-screen.wv'), k = s && s.querySelector('.play-card:not(.wv-ghost)'); if(!k) return;
  const wait = ghost ? SLIDE.wait : 0;
  k.style.setProperty('--in', SLIDE.in + 'ms'); k.style.setProperty('--wait', wait + 'ms'); k.classList.add('is-in', ...(ghost ? [] : ['is-calm-in']));
  if(ghost){ s.appendChild(ghost); setTimeout(() => ghost.remove(), SLIDE.out + 20); }
  holdMarks();
}
function dressTurn(wrap, timerView, x){
  wrap.classList.add('wv'); if(!state.timerRunning) wrap.classList.add(state.prep ? 'is-count' : 'is-ready');
  timerView.appendChild(el(`<div class="wv-t" role="timer" aria-label="زمان مانده">${WV_RING}<span class="wv-end"></span></div>`)); paintTurnClock();
  if(state.flashFeedback) (state.flashFeedback === 'correct' ? x.ok : x.skip).classList.add('is-hit');
  if(!state.timerRunning){
    const go = el(`<button class="play-act play-act--start"><span>آماده‌ایم</span></button>`); go.addEventListener('click', startPrep); x.start.replaceWith(go); if(state.prep) wrap.appendChild(buildCount());
  } else { const card = wrap.querySelector('.play-card'); requestAnimationFrame(() => fitCard(card)); }
}
function dressBoard(wrap, header, timerView, x){
  wrap.classList.add('sk', 'sk-' + SKINS[sceneValue()], state.foulPending ? 'is-foul' : state.timerRunning ? 'is-run' : 'is-idle');
  const own = cardArt(); if(own){ wrap.classList.add('sk-pic'); if(own.light) wrap.classList.add('sk-lt'); if(own.narrow) wrap.classList.add('sk-nar'); wrap.style.setProperty('--pic', `url("${new URL(own.big, document.baseURI)}")`); }
  header.appendChild(el(`<button class="sk-ico sk-info" aria-label="تیم‌ها، امتیازها و انتخاب بازیکن"><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7.5.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM9 13c-3.3 0-6 1.8-6 4v2h12v-2c0-2.2-2.7-4-6-4Zm7.5.5c-.7 0-1.4.1-2 .3 1.2 1 2 2.3 2 3.7V19H22v-1.8c0-2-2.4-3.7-5.5-3.7Z"/></svg></button>`));
  header.appendChild(el(`<button class="sk-ico sk-exit" aria-label="بازگشت به خانه"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12H19M13 5.5 19.5 12 13 18.5"/></svg></button>`));
  header.querySelector('.sk-info').addEventListener('click', () => { stopPrep(); state.skSheet = 'info'; render(); });
  header.querySelector('.sk-exit').addEventListener('click', () => { stopPrep(); state.skSheet = 'exit'; render(); });
  header.querySelector('.sk-exit').disabled = !!state.foulPending;      // the same moments in which the phone's back key does nothing
  if(skinShown()) dressTurn(wrap, timerView, x);
  x.ok.setAttribute('aria-label', 'درست گفت');
  x.skip.setAttribute('aria-label', x.blocked ? 'رد شد؛ در این نوبت قفل است' : 'رد شد');
  x.skip.classList.toggle('is-locked', !!x.blocked);
  if(state.foulPending) [x.ok, x.skip].forEach(b => b.setAttribute('aria-disabled', 'true'));
  if(state.skSheet) wrap.appendChild(buildSkinSheet(x));
}
function buildSkinSheet(x){
  const exit = state.skSheet === 'exit', close = () => { state.skSheet = null; render(); };
  const back = el(`<div class="sk-sheet"><div class="sk-sheet__box" role="dialog" aria-modal="true" aria-labelledby="skT"></div></div>`), box = back.firstElementChild;
  if(exit){
    box.appendChild(el(`<h2 id="skT">از بازی بیرون می‌ری؟</h2>`));
    box.appendChild(el(`<p>امتیازها و جای مهره‌ها تا اول این نوبت ذخیره است. وقتی برگردی، همین نوبت از اول شروع می‌شه.</p>`));
    const stay = el(`<button class="sk-btn sk-btn--main">ادامه‌ی بازی</button>`), out = el(`<button class="sk-btn sk-btn--out">خروج به خانه</button>`);
    stay.addEventListener('click', close); out.addEventListener('click', () => { state.skSheet = null; goBack(); });
    box.append(stay, out);
  } else {
    box.appendChild(el(`<h2 id="skT">تیم‌ها و امتیازها</h2>`));
    const t = el(`<p class="sk-sheet__now">نوبت <b></b><span>${x.roleLabel}</span></p>`); t.querySelector('b').textContent = currentTeam().name; box.appendChild(t);
    box.appendChild(buildPlayScore());
    const l = el(`<label class="sk-sheet__sel"><span>دیدن صفحه به‌عنوان</span></label>`); l.appendChild(x.select); box.appendChild(l);
    const ok = el(`<button class="sk-btn sk-btn--main">برگشت به بازی</button>`); ok.addEventListener('click', close); box.appendChild(ok);
    const how = el(`<button class="sk-btn sk-btn--how">روش بازی</button>`); how.addEventListener('click', groupHelp); box.appendChild(how);
  }
  back.addEventListener('click', e => { if(e.target === back) close(); });
  back.addEventListener('keydown', e => { if(e.key === 'Escape') close(); });
  requestAnimationFrame(() => { [...(back.parentNode ? back.parentNode.children : [])].forEach(c => { if(c !== back) c.inert = true; }); const b = box.querySelector('.sk-btn--main'); if(b) b.focus({ preventScroll: true }); });
  return back;
}

function buildPlayScore(){
  const sb = el(`<div class="play-score"></div>`);
  state.teams.forEach((t, i) => {
    if(i > 0) sb.appendChild(el(`<span class="play-score__sep"></span>`));
    sb.appendChild(el(`<div class="play-score__team ${t===currentTeam()?'is-active':''}">
      <div class="play-score__name"><span class="play-score__dot" style="background:${t.color}"></span>${escHtml(t.name)}</div>
      <div class="play-score__vals">امتیاز: ${faNum(t.score)} | خانه ${faNum(t.position+1)}</div>
    </div>`));
  });
  return sb;
}

// The word scene the player picked in the shop. It is a class on the play screen
// (the look lives in CSS) plus a decoration layer and a stage that holds clock and card.
function applyScene(wrap){
  const sc = sceneName();
  wrap.classList.add('sc-' + sc);
  const deco = el(`<div class="sc-deco" aria-hidden="true"><i></i><i></i></div>`);
  if(sc === 'neon'){
    const pool = (state.wordSource && state.wordSource.length ? state.wordSource : WORD_LIST);
    for(let k = 0; k < 6; k++){ const b = el(`<b></b>`); b.textContent = pool[Math.floor(Math.random() * pool.length)]; deco.appendChild(b); }
  }
  wrap.insertBefore(deco, wrap.firstChild);
}
function sceneStage(timer, card){
  const st = el(`<div class="sc-stage"></div>`);
  st.appendChild(timer); st.appendChild(card);
  return st;
}

function renderPlayTimer(){
  const total = currentTeam().timerOverride || state.roundDuration;
  const pct = Math.max(0, Math.min(1, state.timeLeft / total));
  const deg = Math.round(pct * 360);
  const left = state.timeLeft;
  // the ring warms up as the round runs out
  let tier = 'calm', colour = 'var(--sc-calm, #E9B94C)';
  if(state.timerRunning && left <= 10){ tier = 'hot';  colour = '#FF5A46'; }
  else if(state.timerRunning && left <= 25){ tier = 'warm'; colour = '#FF9B3D'; }
  // The board is rebuilt on every tap, so keying the beat to "is the timer
  // running" replayed it on each click. Only beat when the second changes.
  const beat = state.timerRunning && left !== lastTimerSecond;
  lastTimerSecond = left;
  const ring = el(`<div class="play-timer is-${tier} ${beat ? 'is-tick' : ''}">
    <div class="play-timer__ring" style="background: conic-gradient(${colour} ${deg}deg, var(--sc-track, rgba(255,255,255,.10)) ${deg}deg);">
      <div class="play-timer__face">${faNum(left)}</div>
    </div>
  </div>`);
  timerEl = ring;
  return ring;
}

// Refresh only the clock each second. Rebuilding the whole screen restarted
// every in-flight animation (the flash, the score pop, the streak glow), which
// is what read as flickering while tapping.
function tickTimerOnly(){
  if(!timerEl || !timerEl.isConnected) return false;
  const total = currentTeam().timerOverride || state.roundDuration;
  const left = state.timeLeft;
  const deg = Math.round(Math.max(0, Math.min(1, left / total)) * 360);
  let tier = 'calm', colour = 'var(--sc-calm, #E9B94C)';
  if(state.timerRunning && left <= 10){ tier = 'hot';  colour = '#FF5A46'; }
  else if(state.timerRunning && left <= 25){ tier = 'warm'; colour = '#FF9B3D'; }

  const face = timerEl.querySelector('.play-timer__face');
  const ring = timerEl.querySelector('.play-timer__ring');
  if(!face || !ring) return false;
  timerEl.classList.remove('is-calm','is-warm','is-hot','is-tick');
  timerEl.classList.add('is-' + tier);
  ring.style.background = `conic-gradient(${colour} ${deg}deg, var(--sc-track, rgba(255,255,255,.10)) ${deg}deg)`;
  face.textContent = faNum(left);
  paintTurnClock();
  if(state.timerRunning && left !== lastTimerSecond){
    void timerEl.offsetWidth;
    timerEl.classList.add('is-tick');
  }
  lastTimerSecond = left;
  return true;
}

function computeRoundOutcome(team, correctCount, skipCount, foulCount){
  const mods = team.mods || {};
  const skipPenalty = mods.skipPenalty || 1;
  const fouls = foulCount || 0;
  // an illegal hint is a rule break, not a failed description: the score
  // shield forgives a skip but never a foul
  let scoreChange = correctCount - skipCount*skipPenalty - fouls;
  const fx = {};
  if(skipPenalty > 1 && skipCount > 0) fx.skip = skipPenalty;
  if(mods.shieldNegative && skipCount > 0){ scoreChange += skipPenalty; fx.shield = 1; }
  if(mods.doubleFirstCorrect && correctCount > 0){ scoreChange += 1; fx.first = 1; }
  let moved = scoreChange;
  if(mods.bonusThreshold !== undefined && scoreChange >= mods.bonusThreshold){ moved += (mods.bonusAmount||0); if(mods.bonusAmount) fx.bonus = mods.bonusAmount; }
  // a lock only holds a team back; it must never cancel a move backwards
  if(mods.blockMoveThreshold !== undefined && scoreChange < mods.blockMoveThreshold && moved > 0){ moved = 0; fx.lock = 1; delete fx.bonus; }
  return {scoreChange, moved, fx};
}

function clearOneRoundMods(team){
  if(!team.mods) { team.mods = {}; return; }
  // forcedNumber / predictNumber / predictBonus come from cards that no longer exist;
  // they are cleared so an old saved game cannot carry them forward
  delete team.mods.forcedNumber;
  delete team.mods.shieldNegative;
  delete team.mods.doubleFirstCorrect;
  delete team.mods.bonusThreshold;
  delete team.mods.bonusAmount;
  delete team.mods.predictNumber;
  delete team.mods.predictBonus;
  delete team.mods.skipPenalty;
  delete team.mods.blockSkip;
  delete team.mods.blockMoveThreshold;
  // the shield covers the team's next round only, matching the online rule
  delete team.mods.shieldAttack;
}

function applyActionCardEffect(effect, selfTeam, targetTeam){
  if(!effect) return 'none';
  if(effect.attack && targetTeam && targetTeam.mods && targetTeam.mods.shieldAttack){
    targetTeam.mods.shieldAttack = false;
    return 'shielded';
  }
  switch(effect.type){
    case 'moveNow':
      selfTeam.position = Math.max(0, Math.min(selfTeam.position + effect.delta, state.trackLength-1));
      break;
    case 'timeBonusSelf':
      selfTeam.timerOverride = state.roundDuration + effect.seconds;
      break;
    case 'timeStealChoose':
      if(targetTeam) targetTeam.timerOverride = Math.max(10, state.roundDuration - effect.seconds);
      selfTeam.timerOverride = state.roundDuration + effect.seconds;
      break;
    case 'shieldFirstNegative':
      selfTeam.mods.shieldNegative = true;
      break;
    case 'doubleFirstCorrect':
      selfTeam.mods.doubleFirstCorrect = true;
      break;
    case 'bonusIfScoreAtLeast':
      selfTeam.mods.bonusThreshold = effect.threshold;
      selfTeam.mods.bonusAmount = effect.bonus;
      break;
    case 'perSkipPenaltyChoose':
      if(targetTeam){ targetTeam.mods = targetTeam.mods||{}; targetTeam.mods.skipPenalty = effect.penalty; }
      break;
    case 'blockSkipChoose':
      if(targetTeam){ targetTeam.mods = targetTeam.mods||{}; targetTeam.mods.blockSkip = true; }
      break;
    case 'blockMoveChoose':
      if(targetTeam){ targetTeam.mods = targetTeam.mods||{}; targetTeam.mods.blockMoveThreshold = effect.threshold; }
      break;
    case 'shieldNextAttack':
      selfTeam.mods.shieldAttack = true;
      break;
    default: break;
  }
  return 'applied';
}

// Builds the target-team picker UI shown inside the card-reveal modal
// when the drawn card's effect needs a choice before it can be confirmed.
// onConfirm(targetTeamId|null) is called once the required choice is made.
function buildEffectChoiceUI(effect, selfTeamId, onConfirm){
  const box = el(`<div style="margin-top:10px; text-align:center;"></div>`);
  if(!effect || !effect.needsTarget){
    const okBtn = el(`<button class="btn btn-primary">باشه، ادامه</button>`);
    okBtn.addEventListener('click', () => onConfirm(null));
    box.appendChild(okBtn);
    return box;
  }
  let chosenTarget = null;
  box.appendChild(el(`<div style="color:#fdf6e3; font-size:13px; margin-bottom:8px;">یه تیم رقیب رو انتخاب کن:</div>`));
  const row = el(`<div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center; margin-bottom:10px;"></div>`);
  state.teams.filter(x => x.id !== selfTeamId).forEach(x => {
    const b = el(`<button class="btn btn-ghost" style="width:auto; padding:8px 14px; border-color:${x.color};">${escHtml(x.name)}</button>`);
    b.addEventListener('click', () => {
      chosenTarget = x.id;
      Array.from(row.children).forEach(c => c.style.background = 'transparent');
      b.style.background = x.color;
      okBtn.disabled = false;
    });
    row.appendChild(b);
  });
  box.appendChild(row);
  const okBtn = el(`<button class="btn btn-primary" disabled>باشه، ادامه</button>`);
  okBtn.addEventListener('click', () => onConfirm(chosenTarget));
  box.appendChild(okBtn);
  return box;
}

function renderTimer(){
  const pct = state.timeLeft / state.roundDuration;
  const deg = Math.round(Math.max(0,pct) * 360);
  const critical = state.timerRunning && state.timeLeft <= 10;
  const box = el(`<div class="timer-ring" style="background: conic-gradient(${critical?'var(--danger)':'var(--coral)'} ${deg}deg, var(--surface-2) ${deg}deg); border-radius:50%;"></div>`);
  const inner = el(`<div class="timer-num">${state.timeLeft}</div>`);
  box.appendChild(inner);
  const container = el(`<div></div>`);
  container.appendChild(box);
  return container;
}

function haptic(pattern){
  if(!prefs.haptic) return;
  try { if(navigator.vibrate) navigator.vibrate(pattern); } catch(e){}
}

function countUp(node, to, ms){
  if(!node) return;
  const from = 0, start = performance.now(), sign = to < 0 ? '-' : (node.dataset.sign || '');
  const end = Math.abs(to);
  function step(now){
    const t = Math.min(1, ((now || performance.now()) - start) / ms);
    const eased = 1 - Math.pow(1 - t, 3);
    node.textContent = sign + faNum(Math.round(from + (end - from) * eased));
    if(t < 1) requestAnimationFrame(step);
  }
  node.textContent = sign + faNum(0);
  requestAnimationFrame(step);
}

function faNum(n){ return String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]); }

const WHEEL_COLORS = [
  {bg:'#B5332A', deep:'#76201A'},
  {bg:'#D7A342', deep:'#7E5F12'},
  {bg:'#0F9C97', deep:'#0A5F5C'},
  {bg:'#1D5AA8', deep:'#12386B'},
  {bg:'#2C9447', deep:'#1A5B2C'},
  {bg:'#B85220', deep:'#7A3512'}
];
function cardColor(i){ return WHEEL_COLORS[((i % WHEEL_COLORS.length) + WHEEL_COLORS.length) % WHEEL_COLORS.length]; }

function wheelSVG(){
  const N = ACTION_CARDS.length, seg = 360 / N;
  const R = 122, cx = 135, cy = 135;
  let out = '';
  for(let i = 0; i < N; i++){
    const a0 = (i*seg - 90) * Math.PI/180, a1 = ((i+1)*seg - 90) * Math.PI/180;
    const x0 = (cx + R*Math.cos(a0)).toFixed(2), y0 = (cy + R*Math.sin(a0)).toFixed(2);
    const x1 = (cx + R*Math.cos(a1)).toFixed(2), y1 = (cy + R*Math.sin(a1)).toFixed(2);
    out += `<path d="M${cx} ${cy} L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z" fill="${cardColor(i).bg}" stroke="#F7E6B1" stroke-width="0.9"/>`;
  }
  for(let i = 0; i < N; i++){
    let name = ACTION_CARDS[i].title || '';
    if(name.length > 15) name = name.slice(0, 14) + '…';
    name = name.replace(/&/g,'&amp;').replace(/</g,'&lt;');
    const ang = (i + 0.5) * seg;
    const flip = (ang > 180);
    const rot = flip ? (ang + 90) : (ang - 90);
    // anchor at the MIDDLE of the label track: symmetric, so RTL bidi can't
    // push the text outside the rim the way text-anchor:end does
    const mid = (19 + (R - 9)) / 2;
    const x = flip ? (cx - mid) : (cx + mid);
    out += `<g transform="rotate(${rot.toFixed(2)} ${cx} ${cy})">`
        +  `<text x="${x.toFixed(1)}" y="${cy}" fill="#FFF6DC" font-size="8" font-weight="700"`
        +  ` text-anchor="middle" dominant-baseline="middle" direction="rtl">${name}</text></g>`;
  }
  return `<svg viewBox="0 0 270 270" width="100%" height="100%">${out}`
    + `<circle cx="${cx}" cy="${cy}" r="${R+3}" fill="none" stroke="#E0B34E" stroke-width="6"/>`
    + `<circle cx="${cx}" cy="${cy}" r="19" fill="#06364B" stroke="#E0B34E" stroke-width="3"/></svg>`;
}

function resetWheel(){
  state.wheelSpun = false;
  state.wheelDone = false;
  state.wheelAnimStarted = false;
  state.wheelRotation = 0;
  state.wheelVel = 0;
  if(state.wheelTimer){ clearTimeout(state.wheelTimer); state.wheelTimer = null; }
}

function attachWheelDrag(disc, wrap, onFlick){
  let dragging = false, lastAng = 0, lastT = 0, vel = 0, c = null;
  let rot = state.wheelRotation || 0;
  const centerOf = () => { const r = wrap.getBoundingClientRect(); return {x: r.left + r.width/2, y: r.top + r.height/2}; };
  const angOf = (e, cc) => Math.atan2(e.clientY - cc.y, e.clientX - cc.x) * 180 / Math.PI;

  const down = e => {
    dragging = true; c = centerOf(); lastAng = angOf(e, c);
    lastT = performance.now(); vel = 0;
    disc.style.transition = 'none';
    try { wrap.setPointerCapture(e.pointerId); } catch(_){}
  };
  const move = e => {
    if(!dragging) return;
    const a = angOf(e, c);
    let d = a - lastAng;
    if(d > 180) d -= 360;
    if(d < -180) d += 360;
    rot += d;
    const now = performance.now(), dt = Math.max(8, now - lastT);
    vel = 0.7*vel + 0.3*(d / dt * 1000);
    lastAng = a; lastT = now;
    state.wheelRotation = rot;
    disc.style.transform = `rotate(${rot}deg)`;
    e.preventDefault();
  };
  const up = () => {
    if(!dragging) return;
    dragging = false;
    if(Math.abs(vel) > 90){ state.wheelVel = vel; onFlick(); }
  };
  wrap.addEventListener('pointerdown', down);
  wrap.addEventListener('pointermove', move);
  wrap.addEventListener('pointerup', up);
  wrap.addEventListener('pointercancel', up);
}

function renderWheelStage(targetIdx, spun, canSpin, onSpin){
  const skin = NBWheel.get(loadProfile().wheel);
  if(skin.key === 'slot') return renderSlotStage(targetIdx, spun, canSpin, onSpin);
  const N = ACTION_CARDS.length, seg = 360 / N;
  const stage = el(`<div class="wheel-stage"></div>`);
  stage.appendChild(el(`<div class="wheel-lead">${canSpin && !spun ? 'گردونه رو با انگشتت بچرخون' : 'گردونه در حال چرخشه'}</div>`));
  stage.appendChild(el(`<div class="wheel-ptr" style="border-top-color:${skin.ptr}"></div>`));
  const wrap = el(`<div class="wheel-wrap ${canSpin && !spun ? 'is-grabbable' : ''}"></div>`);
  const disc = el(`<div class="wheel-disc"></div>`);
  disc.innerHTML = skin.key === 'classic' ? wheelSVG() : NBWheel.svg(skin.id);
  wrap.appendChild(disc);
  stage.appendChild(wrap);

  if(spun && !state.wheelAnimStarted){
    state.wheelAnimStarted = true;
    const cur = state.wheelRotation || 0;
    const T = -(targetIdx*seg + seg/2);
    const turns = 4 + Math.min(4, Math.abs(state.wheelVel || 0) / 600);
    const base = cur + turns*360;
    const final = base + (((T - base) % 360) + 360) % 360;
    disc.style.transition = 'none';
    disc.style.transform = `rotate(${cur}deg)`;
    requestAnimationFrame(() => {
      disc.style.transition = '';
      requestAnimationFrame(() => { disc.style.transform = `rotate(${final}deg)`; });
    });
    state.wheelRotation = final;
    // light ticks that thin out as the wheel slows, like a real one
    const tickAt = [120, 300, 500, 740, 1020, 1350, 1730, 2160, 2620, 3080, 3500, 3850, 4100, 4260];
    tickAt.forEach(t => setTimeout(() => { haptic(8); sfxTick(); }, t));
    setTimeout(() => { if(mapCamEl || true) stage.classList.add('is-landed'); }, 4180);
    state.wheelTimer = setTimeout(() => {
      state.wheelTimer = null;
      state.wheelDone = true;
      sfxCardReveal();
      render();
    }, 4300);
  } else if(spun){
    disc.style.transition = 'none';
    disc.style.transform = `rotate(${state.wheelRotation || 0}deg)`;
  } else {
    disc.style.transition = 'none';
    disc.style.transform = `rotate(${state.wheelRotation || 0}deg)`;
    if(canSpin) attachWheelDrag(disc, wrap, onSpin);
  }

  if(!spun){
    if(canSpin){
      stage.appendChild(el(`<div class="wheel-hint wheel-hint--go">با یک حرکت انگشت بچرخونش 👆</div>`));
    } else {
      stage.appendChild(el(`<div class="wheel-hint">منتظر چرخوندن گردونه…</div>`));
    }
  } else {
    stage.appendChild(el(`<div class="wheel-hint">در حال چرخیدن…</div>`));
  }
  return stage;
}

// swipe the reel up or down; a quick enough swipe sets it spinning, otherwise it springs back
function attachSlotDrag(strip, wrap, home, onFlick){
  let down = false, y0 = 0, lastY = 0, lastT = 0, vel = 0, dy = 0;
  wrap.classList.add('is-grabbable');
  wrap.addEventListener('pointerdown', e => {
    down = true; y0 = lastY = e.clientY; lastT = performance.now(); vel = 0; dy = 0;
    strip.style.transition = 'none';
    try { wrap.setPointerCapture(e.pointerId); } catch(_){}
  });
  wrap.addEventListener('pointermove', e => {
    if(!down) return;
    const now = performance.now(), dt = Math.max(8, now - lastT);
    vel = 0.7 * vel + 0.3 * ((e.clientY - lastY) / dt * 1000);
    lastY = e.clientY; lastT = now;
    dy = e.clientY - y0;
    strip.style.transform = `translateY(calc(${home.slice(11, -1)} + ${Math.max(-60, Math.min(60, dy))}px))`;
    e.preventDefault();
  });
  const up = () => {
    if(!down) return;
    down = false;
    if(Math.abs(vel) > 250 || Math.abs(dy) > 70){ state.wheelVel = Math.abs(vel); onFlick(); }
    else { strip.style.transition = ''; strip.style.transform = home; }
  };
  wrap.addEventListener('pointerup', up);
  wrap.addEventListener('pointercancel', up);
}

// the slot skin: a column of actions that scrolls and stops on the chosen card
function renderSlotStage(targetIdx, spun, canSpin, onSpin){
  const N = ACTION_CARDS.length, H = 80;
  const stage = el(`<div class="wheel-stage"></div>`);
  stage.appendChild(el(`<div class="wheel-lead">${canSpin && !spun ? 'ستون رو با انگشتت بکش بالا یا پایین' : 'در حال چرخیدن'}</div>`));
  const items = [];
  for(let c = 0; c < 4; c++) for(let i = 0; i < N; i++) items.push(`<div class="reel__it"><i>${NBWheel.ICON[i]}</i>${NBWheel.SHORT[i]}</div>`);
  const wrap = el(`<div class="wheel-wrap wheel-wrap--slot"><div class="reel"><div class="reel__win"></div><div class="reel__strip">${items.join('')}</div></div></div>`);
  const strip = wrap.querySelector('.reel__strip');
  const at = idx => `translateY(${H - idx * H}px)`;
  const final = N * 2 + (targetIdx || 0);
  stage.appendChild(wrap);
  if(spun && !state.wheelAnimStarted){
    state.wheelAnimStarted = true;
    strip.style.transition = 'none';
    strip.style.transform = at(0);
    requestAnimationFrame(() => {
      strip.style.transition = '';
      requestAnimationFrame(() => { strip.style.transform = at(final); });
    });
    [120, 300, 500, 740, 1020, 1350, 1730, 2160, 2620, 3080, 3500, 3850, 4100, 4260].forEach(t => setTimeout(() => { haptic(8); sfxTick(); }, t));
    setTimeout(() => stage.classList.add('is-landed'), 4180);
    state.wheelTimer = setTimeout(() => {
      state.wheelTimer = null;
      state.wheelDone = true;
      sfxCardReveal();
      render();
    }, 4300);
  } else {
    strip.style.transition = 'none';
    strip.style.transform = at(spun ? final : 0);
    if(canSpin && !spun) attachSlotDrag(strip, wrap, at(0), onSpin);
  }
  if(!spun){
    if(canSpin){
      stage.appendChild(el(`<div class="wheel-hint wheel-hint--go">با یک حرکت انگشت بچرخونش 👆</div>`));
    } else {
      stage.appendChild(el(`<div class="wheel-hint">منتظر چرخوندن گردونه…</div>`));
    }
  } else {
    stage.appendChild(el(`<div class="wheel-hint">در حال چرخیدن…</div>`));
  }
  return stage;
}

function renderActionCard(card, idx){
  if(!card) return el(`<div class="act-card act-card--wait"><div class="act-card__body"><div class="act-card__title">…</div></div></div>`);
  const col = cardColor(idx || 0);
  const box = el(`<div class="act-card" style="border-color:${col.bg}"></div>`);
  box.appendChild(el(`<div class="act-card__head" style="background:${col.bg}"><span class="act-card__tag" style="color:${col.deep}; border-color:${col.deep}">کارت فرمان</span></div>`));
  const body = el(`<div class="act-card__body"></div>`);
  body.appendChild(el(`<span class="act-card__corner act-card__corner--tr"></span>`));
  body.appendChild(el(`<span class="act-card__corner act-card__corner--tl"></span>`));
  body.appendChild(el(`<div class="act-card__title" style="color:${col.deep}">${card.title}</div>`));
  body.appendChild(el(`<div class="act-card__rule" style="background:linear-gradient(90deg,transparent,${col.bg},transparent)"></div>`));
  body.appendChild(el(`<div class="act-card__text">${card.instruction}</div>`));
  box.appendChild(body);
  return box;
}

function drawActionCard(){
  const idx = Math.floor(Math.random() * ACTION_CARDS.length);
  try{ const seen = LS.get('seenCards', {}) || {}; seen[idx] = (seen[idx] | 0) + 1; LS.set('seenCards', seen); }catch(e){}
  return idx;
}

function renderCardView(isDescriber, isTurnTeam){
  if(isTurnTeam && !isDescriber){
    return el(`<div class="play-card play-card--hidden">
      <div class="play-card__hidden">🙈<span>نوبت تیم توئه — فقط گوش کن و حدس بزن</span></div>
    </div>`);
  }
  const word = state.currentCard || '—';

  const changed = lastShownWord !== null && lastShownWord !== word;
  lastShownWord = word;
  const streakOn = state.streak >= 3;
  const card = el(`<div class="play-card ${isDescriber ? '' : 'play-card--spec'} ${changed ? 'is-flip' : ''} ${streakOn ? 'is-streak' : ''}"></div>`);
  if(state.flashFeedback === 'correct'){
    card.appendChild(el(`<span class="score-pop score-pop--up">+۱</span>`));
  } else if(state.flashFeedback === 'wrong'){
    card.appendChild(el(`<span class="score-pop score-pop--down">−۱</span>`));
  }
  if(streakOn){
    const grew = state.streak !== lastStreakShown;
    lastStreakShown = state.streak;
    card.appendChild(el(`<span class="streak-badge ${grew ? 'is-new' : ''}">${faNum(state.streak)} پشت هم!</span>`));
  } else {
    lastStreakShown = 0;
  }
  card.appendChild(el(`<span class="play-card__corner play-card__corner--tr"></span>`));
  card.appendChild(el(`<span class="play-card__corner play-card__corner--tl"></span>`));
  card.appendChild(el(`<span class="play-card__corner play-card__corner--br"></span>`));
  card.appendChild(el(`<span class="play-card__corner play-card__corner--bl"></span>`));
  const wordEl = el(`<div class="play-card__word"></div>`);
  wordEl.textContent = word;
  card.appendChild(wordEl);
  // a word of the general list always stays on one line, at one size for all of them (sized for the longest)
  // a proverb: one size for all proverbs, at most two balanced lines (same card as the others)
  const prov = (WORD_PACKS.find(x => x.id === 'proverbs') || {}).words || [];
  if(prov.includes(word)){
    card.classList.add('is-prov');
    requestAnimationFrame(() => {
      let fs = parseFloat(getComputedStyle(wordEl).fontSize), n = 0;
      while((wordEl.scrollWidth > wordEl.clientWidth + 1 || card.scrollHeight > card.clientHeight + 2) && fs > 16 && n++ < 30){ fs -= 2; wordEl.style.fontSize = fs + 'px'; }
    });
  } else if(packOfWord(word)){
    // the other packs: one size per pack, on one line when the pack's longest entry fits, otherwise at most two lines
    const pack = packOfWord(word);
    card.classList.add('is-pack');
    requestAnimationFrame(() => fitPackWord(card, wordEl, pack));
  } else if(WORD_LIST.includes(word)){
    card.classList.add('is-gen');
    // safety net for an unusual screen: shrink this one word until it fits
    requestAnimationFrame(() => {
      let fs = parseFloat(getComputedStyle(wordEl).fontSize), n = 0;
      while(wordEl.scrollWidth > wordEl.clientWidth + 1 && fs > 18 && n++ < 30){ fs -= 2; wordEl.style.fontSize = fs + 'px'; }
    });
  }
  return card;
}

function packOfWord(word){
  return WORD_PACKS.find(x => x.id !== 'proverbs' && Array.isArray(x.words) && x.words.includes(word)) || null;
}
const packFitCache = {};
function fitPackWord(card, wordEl, pack){
  const cs = getComputedStyle(card);
  const inner = card.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const sk = skinShown() && !!card.closest('.sk');
  const avail = inner * (sk ? .81 : .88);            // the word keeps 6% clear on each side (more on the card with side flowers)
  const key = pack.id + ':' + Math.round(inner) + (sk ? 's' : '');
  let fit = packFitCache[key];
  if(!fit){
    const ctx = (fitPackWord.cv || (fitPackWord.cv = document.createElement('canvas'))).getContext('2d');
    ctx.font = `400 100px ${getComputedStyle(wordEl).fontFamily}`;
    let longest = 0, longestPart = 0;
    pack.words.forEach(w => {
      longest = Math.max(longest, ctx.measureText(w).width);
      w.split(/\s+/).forEach(part => { longestPart = Math.max(longestPart, ctx.measureText(part).width); });
    });
    const gen = Math.min(80, inner * (sk ? .124 : .116));  // the size the general list uses on this card
    const one = avail / longest * 100 * .96;
    fit = one >= gen * .72
      ? { lines: 1, size: Math.min(gen, one) }
      : { lines: 2, size: Math.min(gen * .9, avail / (longest * .56) * 100, avail / longestPart * 100 * .96) };
    packFitCache[key] = fit;
  }
  card.classList.toggle('is-one', fit.lines === 1);
  let fs = fit.size, n = 0;
  wordEl.style.fontSize = fs + 'px';
  const lh = () => parseFloat(getComputedStyle(wordEl).lineHeight) || fs * 1.5;
  // safety net: a word that still does not fit makes the whole pack a little smaller
  while((wordEl.scrollWidth > wordEl.clientWidth + 1 || Math.round(wordEl.getBoundingClientRect().height / lh()) > fit.lines || card.scrollHeight > card.clientHeight + 2) && fs > 16 && n++ < 30){
    fs -= 1.5; wordEl.style.fontSize = fs + 'px';
  }
  if(fs < fit.size) fit.size = fs;
}

// ---------------- «کارنامه‌ی نوبت»: the turn-result card of the local game on portrait phones (CL-0155) ----------------
const TC_ICONS = {pt:'<path d="M12 2.4l3 6.1 6.7 1-4.9 4.7 1.2 6.7-6-3.2-6 3.2 1.200-6.700L2.300 9.500l6.700-1z" fill="#f5b92a" stroke="#4a1a06" stroke-width="1.6"/>',mv:'<path d="M20 5l-7 7 7 7M11 5l-7 7 7 7" fill="none" stroke="#d9601a" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>',bk:'<path d="M4 5l7 7-7 7M13 5l7 7-7 7" fill="none" stroke="#b3261e" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>',st:'<path d="M5 9h14M5 15h14" stroke="#7a6a55" stroke-width="3.6" stroke-linecap="round"/>',pos:'<path d="M12 22s7-7.600 7-12.600A7 7 0 0 0 5 9.400C5 14.400 12 22 12 22z" fill="#c8323a" stroke="#4a1a06" stroke-width="1.600"/><circle cx="12" cy="9.400" r="2.700" fill="#fff3d0"/>',sp:'<path d="M12 1.500l3 5.500 6-1-1 6 3 4-6 1.500L12 22.500 7 17.500 1 16l3-4-1-6 6 1z" fill="#a3263f" stroke="#4a1a06" stroke-width="1.400"/><circle cx="12" cy="12" r="3" fill="#ffe27a"/>'};
// dark or light text on a team's colour, whichever reads better
function inkOn(hex){
  const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const l = lum(hex), on = (x) => { const y = lum(x); return (Math.max(l, y) + .05) / (Math.min(l, y) + .05); };
  return on('#2b0d02') >= on('#fffdf4') ? '#2b0d02' : '#fffdf4';
}
function buildTurnCard(onNext, special){
  const s = state.lastRoundSummary || {}, fx = s.fx || {};
  const n = v => Number.isFinite(v) ? v : 0;
  const ok = n(s.correct), no = n(s.skip), foul = n(s.foul), score = n(s.scoreChange), at = n(s.landedCell);
  const steps = Number.isFinite(s.real) ? s.real : n(s.moved);      // a result saved by v210 has no true steps
  const team = currentTeam(), last = state.trackLength - 1;      // the turn has not passed on yet: found by its place, never by its name
  const colour = t => /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : '#ffcc4d';
  const sign = v => v > 0 ? '+' + faNum(v) : v < 0 ? '−' + faNum(-v) : faNum(0);
  const cls = v => v > 0 ? 'up' : v < 0 ? 'dn' : 'ze';
  const ico = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${TC_ICONS[k]}</svg>`;
  const total = ok + no + foul, next = state.obstacles.filter(o => o > at).sort((x, y) => x - y)[0];
  const praise = ok >= 8 ? 'فوق‌العاده!' : ok >= 5 ? 'عالی!' : ok >= 2 ? 'خوب بود' : ok === 0 ? 'سخت بود' : 'ادامه بده!';
  const whyScore = [fx.first && 'اولین پاسخ درست: ۲ امتیاز', fx.shield && 'یک رد بدون جریمه', fx.skip && `هر رد: ${faNum(fx.skip)} امتیاز منفی`].filter(Boolean).join('، ');
  const whyMove = fx.lock ? 'مسیر قفل بود' : fx.bonus ? `${faNum(score)} امتیاز + ${faNum(fx.bonus)} خانه پاداش` : (steps === 0 && n(s.moved) < 0) ? 'در خانه‌ی اول ماندی' : '';
  const frac = p => Math.max(0, Math.min(1, p / last)).toFixed(4);
  const ranked = state.teams.slice().sort((x, y) => (y.position - x.position) || (y.score - x.score));
  const name = escHtml(team.name), tile = (v, l, c) => `<div class="c"><b class="${c}">${v}</b><small>${l}</small></div>`;
  const ov = el(`<div class="tc-ov" role="dialog" aria-modal="true" aria-label="کارنامه‌ی نوبت"><div class="tc ${state.teams.length < 4 ? 'few' : ''}">
    <header class="band"><h1 tabindex="-1">کارنامه‌ی نوبت</h1></header>
    <main class="pap">
      <div class="who"><div class="lf"><div class="plq">${PAWN_SVG(colour(team)).replace('<svg ', '<svg aria-hidden="true" ')}<b class="${team.name.length > 16 ? 'ln' : ''}">${name}</b></div><div class="bub">${praise}</div></div><img src="${NAKHI_B}" alt=""></div>
      <div class="facts">
        <div class="f">${ico('pt')}<span>امتیاز نوبت</span><em class="${whyScore ? 'w' : 'pz'}">${whyScore || praise}</em><b class="ltr ${cls(score)}">${sign(score)}</b></div>
        <div class="f">${ico(steps > 0 ? 'mv' : steps < 0 ? 'bk' : 'st')}<span>حرکت مهره</span><em class="w">${whyMove}</em><b class="${cls(steps)}">${steps ? faNum(Math.abs(steps)) + (steps > 0 ? ' خانه جلو' : ' خانه عقب') : 'بدون حرکت'}</b></div>
        <div class="f">${ico('pos')}<span>جای مهره</span><em>${mapCities()[cityOf(at)]}</em><b>خانه‌ی ${faNum(at + 1)}</b></div>
      </div>
      <div class="cnt">${tile(faNum(ok), 'درست', 'up')}${tile(faNum(no), 'رد شده', 'dn')}${foul ? tile(faNum(foul), 'خطا', 'dn') : ''}${total ? tile(faNum(Math.round(ok * 100 / total)) + '٪', 'دقت', '') : ''}${n(s.coins) ? tile('+' + faNum(s.coins), 'سکه', 'ltr co') : ''}</div>
      <div class="way"><div class="trk" aria-hidden="true"><i style="width:${frac(at) * 100}%"></i>${cityStart().map(x => `<s style="--f:${frac(x)}"></s>`).join('')}${state.teams.map(t => `<u class="${t === team ? 'me' : ''}" style="--f:${frac(t.position)};background:${colour(t)}"></u>`).join('')}</div>
        <div class="txt"><span><b>${faNum(Math.max(0, last - at))}</b> خانه تا ${curMap().finish}</span>${next !== undefined ? `<span class="nx">ویژه‌ی بعدی: <b>${faNum(next + 1)}</b></span>` : ''}</div></div>
      ${special ? `<div class="spc">${ico('sp')}روی خانه‌ی ویژه افتادی! یک کارت در انتظار توست.</div>` : ''}
      <section class="tb" aria-label="جدول تیم‌ها"><div class="th"><b>جدول تیم‌ها</b><b>خانه</b><b>امتیاز</b></div><div class="rows">${ranked.map((t, i) => `<div class="r ${t === team ? 'me' : ''}" data-i="${state.teams.indexOf(t)}" ${t === team ? `aria-current="true" style="--tc:${colour(t)};--ti:${inkOn(colour(t))}"` : ''}><span class="k ${i ? '' : 'g'}">${faNum(i + 1)}</span><span class="d" style="background:${colour(t)}"></span><button type="button" class="t" aria-expanded="false">${escHtml(t.name)}</button><span class="n">${faNum(Math.min(t.position, last) + 1)}</span><span class="n">${t.score < 0 ? '−' + faNum(-t.score) : faNum(t.score)}</span></div>`).join('')}</div></section>
    </main>
    <footer class="ft"><button type="button" class="tc-next">${special ? 'برو سراغ گردونه' : 'ادامه – نوبت بعدی'}<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button></footer>
  </div></div>`);
  const q = x => ov.querySelector(x), rows = q('.rows'), tb = q('.tb'), pz = q('.pz');
  q('.tc-next').addEventListener('click', onNext);
  // the table is the only part that scrolls: whole rows, the playing team in view, and a thin bar that shows there is more
  const bar = () => {
    let b = tb.querySelector('.sb');
    if(rows.scrollHeight <= rows.clientHeight + 1){ if(b) b.remove(); return; }
    if(!b){ b = el('<div class="sb" aria-hidden="true"><i></i></div>'); tb.appendChild(b); }
    b.style.top = rows.offsetTop + 3 + 'px'; b.style.height = rows.clientHeight - 6 + 'px';
    b.firstChild.style.height = rows.clientHeight / rows.scrollHeight * 100 + '%'; b.firstChild.style.top = rows.scrollTop / rows.scrollHeight * 100 + '%';
  };
  const fit = () => {
    if(!ov.getClientRects().length) return;
    if(pz) pz.textContent = q('.bub').offsetHeight ? '' : praise;      // the praise is said once: by Nakhi, or in the row
    rows.style.height = rows.style.flex = '';
    // the space comes from the frame, not from the rows: with reduced motion their own height settles a moment later
    const me = q('.r.me'), rh = (q('.r:not(.op)') || me).offsetHeight, room = tb.clientHeight - q('.th').offsetHeight;
    if(rows.scrollHeight > room + 1){
      const seen = Math.max(1, Math.floor(room / rh));
      rows.style.height = seen * rh + 'px'; rows.style.flex = 'none';
      rows.scrollTop = Math.max(0, me.offsetTop - Math.floor((seen - 1) / 2) * rh);
    }
    bar();
  };
  rows.addEventListener('scroll', bar, { passive: true });
  rows.addEventListener('click', (e) => {
    const b = e.target.closest('button.t'); if(!b) return;
    b.setAttribute('aria-expanded', b.parentNode.classList.toggle('op')); bar();
  });
  ov.addEventListener('keydown', (e) => {      // the board under the card is not reachable with Tab
    if(e.key !== 'Tab') return;
    const f = [...ov.querySelectorAll('button')], d = document.activeElement;
    if(e.shiftKey ? (d === f[0] || d === q('h1')) : d === f[f.length - 1]){ e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
  });
  const onSize = () => { if(ov.isConnected) requestAnimationFrame(fit); else window.removeEventListener('resize', onSize); };
  window.addEventListener('resize', onSize);
  requestAnimationFrame(fit);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  // the heading takes the focus, so a screen reader starts at the card
  ov._show = () => { ov.classList.add('is-in'); fit(); requestAnimationFrame(() => { if(ov.getClientRects().length) q('h1').focus({ preventScroll: true }); }); };
  return ov;
}

function buildRoundResult(onNext, label){
  const s = state.lastRoundSummary || {};
  const correct = s.correct ?? 0, skip = s.skip ?? 0, foul = s.foul ?? 0;
  const score = s.scoreChange ?? 0, moved = s.moved ?? 0;
  const cell0 = s.landedCell ?? 0, landed = cell0 + 1;
  const team = state.teams.find(t => t.name === s.teamName) || currentTeam() || state.teams[0];
  const box = el(`<div class="res res--map"></div>`);
  box.appendChild(renderMapFullScreen());

  // ---- the stats screen: a centred card over the dimmed board ----
  const total = correct + skip + foul;
  const acc = total ? Math.round(correct * 100 / total) : null;
  const left = Math.max(0, state.trackLength - landed);
  const nextSpecial = state.obstacles.filter(o => o > cell0).sort((x, y) => x - y)[0];
  const onSpecial = state.obstacles.includes(cell0);
  const city = mapCities()[cityOf(cell0)];
  const dirCls = moved > 0 ? 'is-fwd' : (moved < 0 ? 'is-back' : 'is-stay');
  const dirTxt = moved > 0 ? 'به جلو' : (moved < 0 ? 'به عقب' : 'بدون حرکت');
  const praise = (s.correct ?? 0) >= 8 ? 'راند فوق‌العاده!' : (correct >= 5 ? 'راند عالی!' : (correct >= 2 ? 'راند خوبی بود' : (correct === 0 ? 'راند سختی بود' : 'ادامه بده!')));
  const tile = (cls, ico, to, lbl, sign) => `<div class="st-tile st-tile--${cls}">${ico}<span class="st-tile__num js-count" data-to="${to}" ${sign ? `data-sign="${sign}"` : ''}></span><span class="st-tile__lbl">${lbl}</span></div>`;
  const ICO_OK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 L10 17.5 L19 7"/></svg>';
  const ICO_NO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6 L18 18 M18 6 L6 18"/></svg>';
  const ICO_FOUL = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 L22 20 L2 20 Z"/><path d="M12 9.6v4.2"/><path d="M12 17h.01"/></svg>';
  const ICO_PT = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.05 1.1-6.5-4.7-4.6 6.5-.95L12 2.6Z"/></svg>';

  const ranked = state.teams.slice().sort((x, y) => (y.position - x.position) || (y.score - x.score));
  const rows = ranked.map((t, i) => `<div class="st-row ${t === team ? 'is-me' : ''}">
      <span class="st-row__rank">${faNum(i + 1)}</span>
      <i class="st-row__dot" style="background:${t.color}"></i>
      <span class="st-row__name">${escHtml(t.name)}</span>
      <span class="st-row__cell">خانه ${faNum(Math.min(t.position, state.trackLength - 1) + 1)}</span>
      <b class="st-row__score">${faNum(t.score)}</b>
    </div>`).join('');
  const dots = state.teams.map(t => `<i class="st-prog__dot" style="--f:${routeFrac(t)}; background:${t.color};"></i>`).join('');
  const starts = cityStart();
  const marks = mapCities().map((n, i) => `<span class="st-prog__city" style="--f:${(starts[i] / (state.trackLength - 1)).toFixed(4)}"><i></i><em>${n}</em></span>`).join('');

  const overlay = el(`<div class="stats-overlay">
    <div class="stats-card">
      <div class="st-head">
        <span class="st-head__badge" style="background:${team ? team.color : '#E9B94C'}"></span>
        <div><small>نتیجه راند</small><h2>${escHtml(s.teamName || '')}</h2></div>
        <span class="st-head__praise">${praise}</span>
      </div>
      <div class="st-move ${dirCls}">
        <b>${moved > 0 ? '+' : (moved < 0 ? '−' : '')}${faNum(Math.abs(moved))}</b>
        <span>خانه ${dirTxt}</span>
        <small>رسیدی به خانه‌ی ${faNum(landed)} در ${city}</small>
      </div>
      <div class="st-tiles">
        ${tile('ok', ICO_OK, correct, 'درست')}
        ${tile('no', ICO_NO, skip, 'رد شده')}
        ${foul ? tile('foul', ICO_FOUL, foul, 'خطا') : ''}
        ${tile('pt', ICO_PT, Math.abs(score), 'امتیاز راند', score >= 0 ? '+' : '−')}
      </div>
      ${s.coins ? `<div class="st-coins"><span class="st-coins__ico">🪙</span><b>+${faNum(s.coins)}</b><span>سکه گرفتی</span></div>` : ''}
      ${acc === null ? '' : `<div class="st-acc"><span>دقت راند</span><div class="st-acc__bar"><i style="width:${acc}%"></i></div><b>${faNum(acc)}٪</b></div>`}
      <div class="st-prog">
        <div class="st-prog__track">${marks}${dots}</div>
        <div class="st-prog__txt">${left ? `<b>${faNum(left)}</b> خانه تا ${curMap().finish}` : `به ${curMap().finish} رسیدی!`}${nextSpecial !== undefined && left ? ` · خانه‌ی ویژه‌ی بعدی: <b>${faNum(nextSpecial + 1)}</b>` : ''}</div>
      </div>
      ${onSpecial ? '<div class="st-special">روی خانه‌ی ویژه افتادی! یک کارت اکشن در انتظار توست.</div>' : ''}
      <div class="st-board"><small>جدول</small>${rows}</div>
      <button class="res-next st-next">${label || 'ادامه — نوبت بعدی'}<span class="res-next__chev"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6 L8 12 L14 18"/></svg></span></button>
    </div>
  </div>`);
  overlay.querySelector('.st-next').addEventListener('click', onNext);
  // the local game has its own card on portrait phones; css shows one of the two, so turning the phone needs no redraw
  const tc = state.screen === 'board' ? buildTurnCard(onNext, !!label) : null;
  if(tc) box.appendChild(tc);
  box.appendChild(overlay);

  // the card appears once the camera has eased back; a fallback covers boards that never zoom
  let shown = false;
  const reveal = () => {
    if(shown || !overlay.isConnected) return;
    shown = true;
    box.classList.add('is-stats');
    overlay.classList.add('is-in');
    if(tc) tc._show();
    const fromCell = cell0 - moved;
    const newCity = moved > 0 && cityOf(cell0) > cityOf(fromCell);
    const goal = landed >= state.trackLength;
    if(goal || newCity || correct >= 5 || moved >= 5){
      setTimeout(() => celebrate(document.body, goal || (newCity && correct >= 5) || correct >= 8), 250);
    }
    overlay.querySelectorAll('.js-count').forEach((n, i) => {
      n.dataset.sign = n.dataset.sign || '';
      n.textContent = '';
      setTimeout(() => countUp(n, Number(n.dataset.to) || 0, 650), 380 + i * 110);
    });
  };
  overlay._reveal = reveal;
  setTimeout(reveal, 2600);
  return box;
}

// The board is a tall portrait strip (2160 x 11880): the start at the bottom,
// the goal at the top. It is followed vertically by the camera.
const MAP_FOLLOW_W = 640;       // board width in px while following a pawn
const MAP_FIT_VIEW_RATIO = 1.4142;   // sets where the round summary panel starts
const MAP_SETTLE_SCALE = 0.78;       // how far the camera eases back once the pawn has landed
const MAP_FIT_TOP = 50;         // gap above the board in the pulled-back view
const MAP_FIT_MAX_W = 460;      // board never wider than the app's content column
const MAP_SUMMARY_GAP = 10;     // space between the board and the summary
let camLastX = null, camLastY = null, camLastS = 1;
let tokLastPos = {};
let mapCamEl = null, mapWorldEl = null, mapClipEl = null, mapFrameEl = null;
let lastShownWord = null;
let lastRenderedScreen = null;
let lastTimerSecond = null;
let lastStreakShown = 0;
let timerEl = null;
let screenInTimer = null;

function resetMapCamera(){ mapGoalCell = null; timerEl = null; lastShownWord = null; lastTimerSecond = null; camLastX = null; camLastY = null; camLastS = 1; tokLastPos = {}; mapCamEl = null; mapWorldEl = null; mapClipEl = null; mapFrameEl = null; state.mapFit = false; }

function summaryTopFor(cw){
  // The board is pinned MAP_FIT_TOP from the top and its height is a pure
  // function of width, so the summary's place never depends on the viewport
  // height (which moves as the browser bar slides).
  const boardH = Math.min(cw, MAP_FIT_MAX_W) / MAP_FIT_VIEW_RATIO;
  return Math.round(MAP_FIT_TOP + boardH + MAP_SUMMARY_GAP);
}

function pinSummary(panel, cw){
  if(!panel || !cw) return;
  panel.style.top = summaryTopFor(cw) + 'px';
}

function positionMapCamera(cam, world){ placeMapCamera(cam, world); mapCameraMoved(world); }
function placeMapCamera(cam, world){
  const cw = cam.clientWidth, ch = cam.clientHeight;
  if(!cw || !ch) return;

  // The board is always laid out at the close-up size; zooming out is done
  // with a transform scale so it can animate smoothly instead of relaying out.
  const baseW = MAP_FOLLOW_W;
  const baseH = baseW / curMap().ratio;
  world.style.width = baseW + 'px';
  world.style.height = baseH + 'px';

  const t = currentTeam();
  const cell = Math.max(0, Math.min(t ? t.position : 0, curMap().coords.length - 1));
  const tokenX = baseW * curMap().coords[cell][0] / 100;
  const tokenY = baseH * curMap().coords[cell][1] / 100;

  let s, x, y;
  const plus = mapPlus();
  const clip = mapClipEl, frame = mapFrameEl;
  if(state.mapFit){
    // Settle: ease back a little (not out to a tiny window) and keep the pawn in
    // the middle of the part of the screen above the summary panel, which is
    // pinned from the viewport WIDTH only.
    const aboveH = ch;
    s = plus ? mapPlusScale(MAP_SETTLE_SCALE, cw) : MAP_SETTLE_SCALE;
    const sw = baseW * s, sh = baseH * s;
    x = Math.max(Math.min(0, cw - sw), Math.min(0, cw / 2 - tokenX * s));
    y = Math.min(0, Math.max(ch - sh, aboveH / 2 - tokenY * s));
    if(clip) clip.style.clipPath = '';
    if(frame) frame.style.opacity = '0';
  } else {
    s = plus ? mapPlusScale(1, cw) : 1;
    // keep the moving pawn centred, but never show past the edges of the board
    x = Math.max(Math.min(0, cw - baseW * s), Math.min(0, cw / 2 - tokenX * s));
    y = Math.max(Math.min(0, ch - baseH * s), Math.min(0, ch / 2 - tokenY * s));
    if(frame) frame.style.opacity = '0';
  }
  // the summary is pinned from the same numbers, in every state, so the two
  // can never disagree and it never shifts once drawn
  if(cam.parentElement){
    pinSummary(cam.parentElement.querySelector('.res__panel--bottom'), cw);
  }

  const tf = `translate(${x}px, ${y}px) scale(${s})`;

  // Pawns shrink with the board. The only correction is a floor so they do
  // not vanish at full zoom-out: aim for about 15px on screen, and never
  // enlarge beyond what that floor needs.
  const TOK_H = 44, TOK_MIN_PX = 15;
  const natural = TOK_H * s;
  // On the portrait map only the board got smaller: its pawns keep the size they had, and its plates
  // and numbers never shrink with the camera.
  const tokScale = plus ? (state.mapFit ? MAP_SETTLE_SCALE : 1) / s
    : natural >= TOK_MIN_PX ? 1 : Math.min(TOK_MIN_PX / natural, 1.7);
  world.style.setProperty('--tok-scale', tokScale.toFixed(3));
  world.style.setProperty('--plate-scale', (1 / s).toFixed(3));

  // a pawn is gliding and leads the camera itself (js/mapview.js): a board drawn again starts where it is now
  if(plus && glideTeam && camLastX !== null){
    world.style.transition = 'none';
    world.style.transform = `translate(${camLastX}px, ${camLastY}px) scale(${camLastS})`;
    return;
  }
  if(world.isConnected && world.style.transform && camLastX !== null){
    // the map is already on screen and keeps its element, so a plain transform
    // change lets the CSS transition carry the camera across
    world.style.transition = '';
    world.style.transform = tf;
    camLastX = x; camLastY = y; camLastS = s;
    return;
  }
  if(camLastX === null){
    world.style.transition = 'none';
    world.style.transform = tf;
  } else {
    // the board re-renders on every hop, so start from where the camera
    // visually was and glide to the new spot instead of jumping
    world.style.transition = 'none';
    world.style.transform = `translate(${camLastX}px, ${camLastY}px) scale(${camLastS})`;
    requestAnimationFrame(() => {
      world.style.transition = '';
      world.style.transform = tf;
    });
  }
  camLastX = x; camLastY = y; camLastS = s;
}

// Ease all the way out once the summary panel is on screen: the camera needs
// its height to know how much room it has, otherwise it centres on the whole
// viewport first and then jumps up when the panel appears.
function startMapZoomOut(){
  if(!mapWorldEl || !mapWorldEl.isConnected || !mapCamEl) return;
  state.mapFit = true;
  mapWorldEl.classList.add('is-fitting');
  const cur = currentTeam();
  const tk = cur && mapWorldEl.querySelector(`.mapcam__tok[data-team="${cur.id}"]`);
  if(tk){ tk.classList.remove('is-arrive'); void tk.offsetWidth; tk.classList.add('is-arrive'); }
  const ov = document.querySelector('.stats-overlay');
  if(ov && ov._reveal) setTimeout(ov._reveal, 1500);   // let the camera ease back and the ring play first
  positionMapCamera(mapCamEl, mapWorldEl);
}


// ---------- journey: cities, route bar, arrival banner ----------
const mapCities = () => curMap().cities;
const cityStart = () => curMap().cities.map((_, i) => Math.max(0, curMap().cellCity.indexOf(i)));
function cityOf(cell){ const cc = curMap().cellCity; return cc[Math.max(0, Math.min(cc.length - 1, cell | 0))] ?? 0; }

function buildRouteBar(){
  const bar = el(`<div class="routebar" aria-hidden="true"></div>`);
  bar.appendChild(el(`<div class="routebar__line"></div>`));
  const starts = cityStart();
  mapCities().forEach((n, i) => {
    const frac = starts[i] / (state.trackLength - 1);
    const last = i === mapCities().length - 1;
    bar.appendChild(el(`<div class="routebar__city ${last ? 'is-goal' : ''}" style="--f:${Math.min(frac, 1).toFixed(4)};"><i></i><span>${n}</span></div>`));
  });
  state.teams.forEach(t => {
    bar.appendChild(el(`<div class="routebar__team" data-team="${t.id}" style="--f:${routeFrac(t)}; background:${t.color};"></div>`));
  });
  return bar;
}
function routeFrac(t){ return Math.max(0, Math.min(1, t.position / (state.trackLength - 1))).toFixed(4); }
function updateRouteBar(){
  if(!mapCamEl) return;
  state.teams.forEach(t => {
    const d = mapCamEl.querySelector(`.routebar__team[data-team="${t.id}"]`);
    if(d) d.style.setProperty('--f', routeFrac(t));
  });
  updateMapBar();
}

let cityBannerTimer = null;
function showCityBanner(fromPos, toPos){
  const a = cityOf(fromPos), b = cityOf(toPos);
  if(a === b) return;
  const forward = b > a;
  const goal = b === mapCities().length - 1 && forward;
  const text = goal ? curMap().goalText
             : forward ? `وارد ${mapCities()[b]} شدی` : `برگشتی به ${mapCities()[b]}`;
  document.querySelectorAll('.city-banner').forEach(n => n.remove());
  const b2 = el(`<div class="city-banner ${goal ? 'is-goal' : ''}"><small>${forward ? 'منزل بعدی' : 'عقب‌نشینی'}</small><b>${text}</b></div>`);
  if(mapPlus()) b2.classList.add('is-below-bar');
  document.body.appendChild(b2);
  clearTimeout(cityBannerTimer);
  cityBannerTimer = setTimeout(() => { b2.classList.add('is-out'); setTimeout(() => b2.remove(), 500); }, 2800);
}

function renderMapFullScreen(){
  const plus = mapPlus();
  const cam = el(`<div class="mapcam"></div>`);
  const world = el(`<div class="mapcam__world ${state.mapFit ? 'is-fitting' : ''}"></div>`);
  const board = el(`<img class="mapcam__img" src="${mapImageOf(curMap())}" alt="" />`);
  // offline only one of the two pictures may be stored (the phone was turned): take the other one, the cells are the same
  if(curMap().cells) board.addEventListener('error', () => { board.src = mapImageOf(curMap(), !plus); }, { once: true });
  world.appendChild(board);
  if(MAP_FX && curMap().fx){ const fx = el(NBMapFx.html(curMap().id)); world.appendChild(fx); NBMapFx.mount(fx); }

  const byCell = {};
  state.teams.forEach((t, ti) => {
    const c = Math.max(0, Math.min(t.position, curMap().coords.length - 1));
    if(!byCell[c]) byCell[c] = [];
    byCell[c].push({ t, ti });
  });
  Object.keys(byCell).forEach(c => {
    const group = byCell[c];
    const [px, py] = curMap().coords[parseInt(c)];
    group.forEach((g, gi) => {
      const ang = (gi / group.length) * 2 * Math.PI;
      const r = group.length > 1 && !plus ? 1.5 : 0;      // % of the board width
      const ox = r * Math.cos(ang), oy = r * Math.sin(ang) * curMap().ratio;
      const isTurn = g.t === currentTeam();
      const nx = px + ox, ny = py + oy;
      const prev = tokLastPos[g.t.id];
      const moving = !!prev && (Math.abs(prev.x - nx) > 0.01 || Math.abs(prev.y - ny) > 0.01);
      const motion = moving ? 'is-hop' : (isTurn ? 'is-turn' : '');
      // the board is rebuilt every step, so a fresh element has nothing to
      // transition from: start it on the previous cell, then move it next frame
      const sx = moving ? prev.x : nx, sy = moving ? prev.y : ny;
      const tok = el(`<div class="mapcam__tok" data-team="${g.t.id}" style="left:${sx.toFixed(2)}%; top:${sy.toFixed(2)}%;"><span class="mapcam__tok-body ${motion}">${PAWN_SVG(g.t.color)}</span></div>`);
      if(moving){
        tok.style.transition = 'none';
        requestAnimationFrame(() => {
          tok.style.transition = '';
          tok.style.left = nx.toFixed(2) + '%';
          tok.style.top  = ny.toFixed(2) + '%';
        });
      }
      tokLastPos[g.t.id] = { x: nx, y: ny };
      world.appendChild(tok);
    });
  });

  const clip = el(`<div class="mapcam__clip"></div>`);
  clip.appendChild(world);
  const frame = null;
  cam.appendChild(clip);
  cam.appendChild(buildRouteBar());
  mapCamEl = cam; mapWorldEl = world; mapClipEl = clip; mapFrameEl = frame;
  if(plus) mountMapPlus(cam);
  requestAnimationFrame(() => positionMapCamera(cam, world));
  return cam;
}

// Move one pawn on the board that is already on screen. Re-rendering the whole
// board for each step replaced the pawn with a brand-new element, which has no
// previous position to animate from — so it teleported instead of travelling.
function stepMapToken(team){
  if(!mapWorldEl || !mapWorldEl.isConnected) return false;
  const tok = mapWorldEl.querySelector(`.mapcam__tok[data-team="${team.id}"]`);
  if(!tok) return false;
  const cell = Math.max(0, Math.min(team.position, curMap().coords.length - 1));
  const [nx, ny] = curMap().coords[cell];

  const body = tok.querySelector('.mapcam__tok-body');
  if(body){
    body.classList.remove('is-hop', 'is-turn');
    void body.offsetWidth;            // restart the arc for this step
    body.classList.add('is-hop');
  }
  tok.style.transition = '';
  tok.style.left = nx.toFixed(2) + '%';
  tok.style.top  = ny.toFixed(2) + '%';
  tok.classList.remove('is-land');
  setTimeout(() => { tok.classList.add('is-land'); }, 520);   // dust as it touches down
  tokLastPos[team.id] = { x: nx, y: ny };

  positionMapCamera(mapCamEl, mapWorldEl);
  updateRouteBar();
  return true;
}

function buildMapWrap(large){
  const mapWrap = el(`<div style="position:relative; margin-bottom:${large?'8px':'12px'};"></div>`);
  const mapImg = el(`<img src="${mapImageOf(curMap())}" style="width:100%; border-radius:${large?'16px':'14px'}; border:2px solid var(--gold); display:block;" />`);
  mapWrap.appendChild(mapImg);
  const tokSize = large ? 20 : 15;
  const byCell = {};
  state.teams.forEach((t,ti) => {
    const c = Math.min(t.position, curMap().coords.length-1);
    if(!byCell[c]) byCell[c] = [];
    byCell[c].push({t,ti});
  });
  Object.keys(byCell).forEach(c => {
    const group = byCell[c];
    const [px,py] = curMap().coords[parseInt(c)];
    group.forEach((g, gi) => {
      const offsetAngle = (gi/group.length) * 2*Math.PI;
      const offsetR = group.length>1 ? 1.4 : 0;
      const ox = offsetR*Math.cos(offsetAngle);
      const oy = offsetR*Math.sin(offsetAngle)*curMap().ratio;
      const tok = el(`<div style="position:absolute; left:${(px+ox).toFixed(2)}%; top:${(py+oy).toFixed(2)}%; width:${tokSize}px; height:${tokSize*1.35}px; margin-left:-${tokSize/2}px; margin-top:-${tokSize*1.15}px; filter: drop-shadow(0 2px 3px rgba(0,0,0,.55)); transition:left .4s ease, top .4s ease;">${PAWN_SVG(g.t.color)}</div>`);
      mapWrap.appendChild(tok);
    });
  });
  return mapWrap;
}

function renderTrack(){
  const card = el(`<div class="card"></div>`);
  card.appendChild(el(`<h2>نقشه</h2>`));
  card.appendChild(buildMapWrap(false));
  const posList = el(`<div class="scoreboard"></div>`);
  state.teams.forEach((t) => {
    const row = el(`<div class="score-row ${t===currentTeam()?'active':''}">
      <div class="score-name"><span class="swatch" style="background:${t.color}"></span>${escHtml(t.name)}</div>
      <div class="score-vals">خونه‌ی ${t.position+1} از ${state.trackLength}</div>
    </div>`);
    posList.appendChild(row);
  });
  card.appendChild(posList);
  return card;
}

function renderScoreboard(){
  const card = el(`<div class="card"></div>`);
  card.appendChild(el(`<h2>امتیازها</h2>`));
  const board = el(`<div class="scoreboard"></div>`);
  state.teams.forEach((t, ti) => {
    const row = el(`<div class="score-row ${ti===state.currentTeamIdx?'active':''}">
      <div class="score-name"><span class="swatch" style="background:${t.color}"></span>${escHtml(t.name)}</div>
      <div class="score-vals">امتیاز ${t.score} · خانه ${t.position+1}</div>
    </div>`);
    board.appendChild(row);
  });
  card.appendChild(board);
  return card;
}

// ---------------- TIMER LOGIC ----------------
function startTimer(){
  stopPrep(); if(state.timerRunning) return;
  const t = currentTeam();
  if(t.timerOverride){
    state.timeLeft = t.timerOverride;
    t.timerOverride = null;
  } else {
    state.timeLeft = state.roundDuration;
  }
  state.skTotal = state.timeLeft;
  state.timerRunning = true;
  state.correctCount = 0;
  state.skipCount = 0;
  state.foulCount = 0;
  state.foulPending = false;
  state.streak = 0;
  drawCard();
  state.timerInterval = setInterval(() => {
    state.timeLeft -= 1;
    if(state.timeLeft <= 10 && state.timeLeft > 0){ sfxTick(); }
    if(state.timeLeft <= 0){
      stopTimerInterval();
      state.timerRunning = false;
      finishRound();
    } else if(!tickTimerOnly()){
      render();
    }
  }, 1000);
  render();
}
function stopTimerInterval(){
  if(state.timerInterval){ clearInterval(state.timerInterval); state.timerInterval = null; }
}

function onCorrect(){
  if(!state.timerRunning || state.foulPending) return;
  const wv = skinShown(); if(wv && slideBusy()) return;      // the next word is not on the screen yet
  state.correctCount += 1;
  state.streak += 1;
  state.flashFeedback = 'correct';
  sfxCorrect();
  if(wv) answerCard(1); else { drawCard(); render(); }
  clearTimeout(wv ? flashT : 0); flashT = setTimeout(() => { state.flashFeedback = null; render(); }, 350);
}
function onFoul(){
  if(!state.timerRunning || state.foulPending) return;
  // freeze the round so the table can argue it out before anything is counted
  state.foulPending = true;
  state.streak = 0;
  stopTimerInterval();
  sfxWrong();
  render();
}

function resolveFoul(counted){
  if(!state.foulPending) return;
  state.foulPending = false;
  if(counted) state.foulCount += 1;
  resumeTimer();
  render();
}

function resumeTimer(){
  if(!state.timerRunning || state.timerInterval) return;
  state.timerInterval = setInterval(() => {
    state.timeLeft -= 1;
    if(state.timeLeft <= 10 && state.timeLeft > 0){ sfxTick(); }
    if(state.timeLeft <= 0){
      stopTimerInterval();
      state.timerRunning = false;
      finishRound();
    } else if(!tickTimerOnly()){
      render();
    }
  }, 1000);
}

function onSkip(){
  if(!state.timerRunning || state.foulPending) return;
  const wv = skinShown(); if(wv && slideBusy()) return;      // the next word is not on the screen yet
  state.skipCount += 1;
  state.streak = 0;
  state.flashFeedback = 'wrong';
  sfxWrong();
  if(wv) answerCard(-1); else { drawCard(); render(); }
  clearTimeout(wv ? flashT : 0); flashT = setTimeout(() => { state.flashFeedback = null; render(); }, 350);
}

function finishRound(){
  const t = currentTeam();
  const outcome = computeRoundOutcome(t, state.correctCount, state.skipCount, state.foulCount);
  let scoreChange = outcome.scoreChange;
  let moved = outcome.moved;
  const fromPos = t.position;
  const toPos = Math.max(0, Math.min(t.position + moved, state.trackLength - 1));
  t.score += scoreChange;
  clearOneRoundMods(t);
  const coins = roundCoins(state.correctCount, moved, fromPos, toPos);
  const won = toPos >= state.trackLength - 1;
  // the special cell's card is drawn now, so closing the app cannot draw another one
  const card = !won && state.obstacles.includes(toPos) ? drawActionCard() : null;
  state.lastRoundSummary = {
    coins: turnPaid(state.gameId, state.turnNo) ? 0 : coins,      // the same turn finished in a second tab earns nothing
    teamName: t.name,
    correct: state.correctCount,
    skip: state.skipCount,
    foul: state.foulCount,
    scoreChange: scoreChange,
    moved: moved,
    landedCell: toPos,
    // what really happened, for the words on the card: the true steps, and only the effects that changed this turn
    real: toPos - fromPos, fx: outcome.fx
  };
  state.due.push({ g: state.gameId, t: state.turnNo, coins, ok: state.correctCount, no: state.skipCount, cells: Math.max(0, moved) });
  if(won) dueWin();
  state.turnPhase = won ? 'won' : 'result';
  state.actionChosenIdx = card;
  t.position = toPos;
  commitTurn();
  t.position = fromPos;      // from here on the movement is only shown
  state.animating = true;
  render();
  animateMove(t, fromPos, toPos, () => {
    state.animating = false;
    if(won){ showLocalWin(); return; }
    state.roundEnded = true;
    if(card !== null) openActionCard(card);
    render();
  });
}
function dueWin(){ state.due.push({ g: state.gameId, t: WON_TURN, coins: COINS_PER_GAME, ok: 0, no: 0, cells: 0 }); }
// the current team reached the last cell with a card
function winLocalGame(){
  state.turnPhase = 'won';
  dueWin();
  commitTurn();
  showLocalWin();
}
function showLocalWin(){
  stopTimerInterval();
  state.timerRunning = false;
  state.winner = currentTeam();
  sfxVictory();
  render();
}
function openActionCard(idx){
  stopTimerInterval();
  state.timerRunning = false;
  state.actionPickActive = true;
  state.actionRevealedIdx = null;
  state.actionChosenIdx = idx;
  state.actionChosenCard = ACTION_CARDS[idx];
  state.actionEffectTarget = null;
  state.actionEffectNumber = null;
  resetWheel();
}

function animateMove(team, fromPos, toPos, onDone){
  if(fromPos === toPos){ onDone(); return; }
  if(mapPlus() && glidePawn(team, fromPos, toPos, onDone)) return;
  const step = toPos > fromPos ? 1 : -1;
  let cur = fromPos;
  mapGoalCell = toPos; updateMapBar();
  const iv = setInterval(() => {
    cur += step;
    team.position = cur;
    sfxHop();
    if(!stepMapToken(team)) render();
    if(cur === toPos){
      clearInterval(iv);
      showCityBanner(fromPos, toPos);
      onDone();
      // The summary render sets the close-up transform in the next frame. The
      // zoom must start after that has actually been painted, otherwise both
      // values land in one frame and the browser jumps straight to the end
      // with no animation at all.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        setTimeout(startMapZoomOut, 30);
      }));
    }
  }, 800);
}

function nextTurn(){
  resetMapCamera();
  const t = currentTeam();
  t.describerIdx = (t.describerIdx + 1) % t.members.length;
  state.currentTeamIdx = (state.currentTeamIdx + 1) % state.teams.length;
  const nt = currentTeam();
  drawCard();
  state.timeLeft = state.roundDuration;
  state.timerRunning = false;
  state.viewerKey = describerKey();
  state.turnNo++;
  state.turnPhase = 'play';
  commitTurn();
}

function renderWinner(){
  const w = state.winner;
  // a local win whose coins could not be stored yet keeps its save, so the next opening can pay them
  if(state.screen === 'online-board' || !state.due.length) LS.del('game');
  const wrap = el(`<div></div>`);
  const confetti = el(`<div style="position:fixed; inset:0; pointer-events:none; overflow:hidden; z-index:50;"></div>`);
  const confColors = [TEAM_COLORS[0],TEAM_COLORS[1],TEAM_COLORS[2],TEAM_COLORS[3],'var(--gold)','var(--teal)'];
  for(let i=0;i<40;i++){
    const left = Math.random()*100;
    const delay = Math.random()*0.6;
    const dur = 2.2 + Math.random()*1.6;
    const size = 6 + Math.random()*6;
    const color = confColors[i % confColors.length];
    const rot = Math.random()*360;
    const piece = el(`<div style="position:absolute; top:-20px; left:${left}%; width:${size}px; height:${size*0.4}px; background:${color}; opacity:.9; transform:rotate(${rot}deg); animation: confettiFall ${dur}s ${delay}s ease-in forwards;"></div>`);
    confetti.appendChild(piece);
  }
  wrap.appendChild(confetti);
  const box = el(`<div class="card winner">
    <div class="big">🏆</div>
    <h2 style="font-size:20px; margin:10px 0 4px;">${escHtml(w.name)} برنده شد!</h2>
    <p style="color:var(--text-dim); font-size:13px;">امتیاز نهایی: ${w.score}</p>
  </div>`);
  const again = el(`<button class="btn btn-primary">بازی جدید</button>`);
  again.addEventListener('click', () => { state.screen='setup'; render(); });
  box.appendChild(again);
  wrap.appendChild(box);
  return wrap;
}

// after a round ends without win/obstacle, offer explicit "next turn" via re-drawing controls
const origRenderBoard = renderBoard;

// invite links look like  /?room=ABCDE  and open the join sheet with the code filled in;
// /?nc=ABCDE is a «نخ‌چین» room
try {
  const nq = new URLSearchParams(location.search).get('nc');
  if(nq){ state.ncPending = nq.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); history.replaceState(null, '', location.pathname); }
  const wq = new URLSearchParams(location.search).get('wg');
  if(wq){ state.wrPending = wq.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); history.replaceState(null, '', location.pathname); }
} catch(e){}
try {
  const q = new URLSearchParams(location.search).get('room');
  if(q){
    state.joinCode = q.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
    state.homeSheet = 'join';
    history.replaceState(null, '', location.pathname);
  }
} catch(e){}
// a reload within the same session (a new version, signing in) does not replay the opening scene
try {
  const seen = sessionStorage.getItem('nbIntro');
  if(state.screen === 'splash' && seen) state.screen = 'welcome';
} catch(e){}
// the opening motion's pictures start downloading now, beside the connection attempt — only when the motion will play
if(state.screen === 'splash') introPreload();
// not while the opening runs or is about to start: a redraw then would drop it (a fast sign-in can land before its first frame)
window.addEventListener('fb-ready', () => { if(state.screen === 'welcome' && !introRun && !introPending) render(); });

// a soft tick on every button, except the ones that play their own game sound
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest && e.target.closest('button');
  if(!b || b.disabled || b.closest('.play-actions, .foul-row, .wheel-stage')) return;
  // picking an item (chip, tab, switch, shop/avatar/map/pack tile) sounds different from a plain button
  if(b.closest('[role=switch], [role=tab], .set-chip, .shop-grid, .pm-panel, .pm-tabs, .map-grid, .pack-grid, .hm-sheet-back, .rp-back') || /chip|tile|swatch|pick|opt|tab|item|choice/.test(b.className || '')){ sfxSelect(); return; }
  sfxTap();
}, { passive: true });
// a window (sheet / modal) opening or closing
let dlgWas = false;
new MutationObserver(() => {
  const now = !!document.querySelector('[role=dialog]');
  if(now !== dlgWas){ dlgWas = now; if(now) sfxOpen(); else sfxClose(); }   // not on every re-render of an open window
}).observe(document.body, { childList: true, subtree: true });
document.addEventListener('keydown', (e) => {
  if(e.key === 'Escape' && state.homeSheet){ state.homeSheet = false; render(); }
});

render();
installBackHandler();
setTimeout(warmOwned, 6000);
try {
} catch(e){}
