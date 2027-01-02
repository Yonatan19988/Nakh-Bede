// نخ بده — the door of the three solo offline modes: «واژه‌باف», «گویش‌گرد» and «نخ‌کشی».
// Only this small file loads with the game; the code and pictures of a mode load when it is opened
// (sw.js keeps them for offline play). Each mode draws in its own shadow root, so its styles and
// names never meet the rest of the game. Nothing here touches coins, saved data or the network rooms.
(() => {
  const FILES = { vajebaf: 'js/modes/vajebaf.js', gooyesh: 'js/modes/gooyesh.js', nakhkeshi: 'js/modes/nakhkeshi.js' };
  const makers = {}, open = {};      // the maker of each mode, and its page once it was opened (solved puzzles and the order of words last until the game closes)
  let cur = null;                    // the page on the screen

  const BASE = `*{box-sizing:border-box;margin:0}[hidden]{display:none!important}button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;touch-action:manipulation;padding:0}
#p{width:min(100%,460px);height:100vh;height:100svh;min-height:540px;margin:auto;position:relative;overflow:hidden;display:flex;flex-direction:column}
b{font-weight:900}.fill{flex:1;min-height:0}:focus-visible{outline:3px solid #3484ff;outline-offset:2px}
.dlg{position:fixed;inset:0;z-index:20;display:grid;place-items:center;padding:12px;background:#021919bc}.dlg>div{position:relative;width:min(100%,360px);max-height:100%;overflow:auto;display:grid;gap:10px;padding:20px;text-align:center;color:#073f40;background:#fff5de;border:3px solid #cca14d;outline:2px solid #704f28;border-radius:24px}.dlg h2{font:400 26px/1.45 Lalezar,'Vazirmatn Var',sans-serif;padding:0 34px}.dlg p{text-align:right;font-size:15px;line-height:1.85}.dlg .go{position:sticky;bottom:0}.dlg .x{position:absolute;left:8px;top:8px;z-index:1;border-color:transparent;background:none;box-shadow:none}
.go{flex:none}.pal{display:flex;align-items:center;gap:10px;text-align:right;flex:none}.pal img{width:58px;height:58px;border-radius:50%;flex:none;border:2.5px solid currentColor}.pal div{flex:1;min-width:0;font-size:14px;font-weight:700;line-height:1.55}.pal b{display:block;font-size:13px;line-height:1.4}.dlg .pal img{width:64px;height:64px}
`;
  const SHORT = `
@media(max-height:600px){.dlg>div{padding:12px 14px!important;gap:7px!important}.dlg h2{font-size:21px;line-height:1.35}.dlg p{line-height:1.65!important;font-size:14px}.pal img,.dlg .pal img{width:50px;height:50px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}`;

  // what every mode draws with
  function kit(root, P){
    const K = { P, root, paused: false, deep: false };
    let timers = [];
    K.fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
    K.mix = a => { a = [...a]; for(let i = a.length - 1; i > 0; i--){ const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    K.h = (t, c, ...k) => { const e = document.createElement(t); if(c) e.className = c; for(const x of k.flat()) if(x != null && x !== false) e.append(x); return e; };
    K.bt = (c, f, ...k) => { const b = K.h('button', c, ...k); b.type = 'button'; b.onclick = f; return b; };
    K.lab = (e, t) => { e.setAttribute('aria-label', t); return e; };
    K.img = (s, c, a = '') => Object.assign(K.h('img', c), { src: s, alt: a, draggable: false });
    K.icon = p => { const s = document.createElement('span'); s.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + p + '"/></svg>'; s.style.display = 'grid'; return s; };
    K.BACK = 'M14.5 5l-7 7 7 7'; K.NEXT = 'M9.5 5l7 7-7 7'; K.QM = 'M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3M12 18.5v.1';
    // the clocks of a mode stand still while the game is in the background, and end with their page
    K.every = (f, ms) => timers.push(setInterval(() => { if(!document.hidden) f(); }, ms));
    K.later = (f, ms) => timers.push(setTimeout(f, ms));
    K.stop = () => { timers.forEach(t => { clearInterval(t); clearTimeout(t); }); timers = []; };
    K.page = (c, ...k) => { K.stop(); P.className = c; P.replaceChildren(...k.flat().filter(Boolean)); };
    K.again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
    K.load = list => list.forEach(s => { new Image().src = s; });
    // a round is one step deeper than the first page of its mode
    K.enter = () => { K.deep = true; };
    K.back = () => { if(K.deep){ K.deep = false; K.entry(); } else goBack(); };
    K.helpBt = () => nbUI.round('help', 'روش بازی', K.help);
    K.backBt = () => nbUI.round('back', 'برگشت', K.back);
    // the same bar on every page: back on the right, the title (or what stands for it) in the middle, «؟» on the left
    K.head = (c, mid, ...left) => K.h('header', 'nb-hd ' + c, K.backBt(), typeof mid === 'string' ? K.h('h1', '', mid) : mid, left.length ? left : K.helpBt());
    K.go = (c, f, ...k) => K.bt('go nb-b nb-b--' + (c || 'gold'), f, ...k);
    // the first page of a mode: its picture, one sentence, and the real choices at the bottom
    K.front = (f, ...pick) => K.page('nb-front ' + (f.c || ''), K.head('', K.NAME), K.h('div', 'nb-pic' + (f.low ? ' nb-pic--low' : ''), K.img(f.art, '', f.alt)), K.h('div', 'nb-rug'), K.h('p', 'nb-say', f.say),
      K.h('div', 'nb-bub', K.img('assets/persian/characters/nakhi-b-front.webp'), K.h('span', '', f.ask)), K.h('div', 'nb-cut'), K.h('div', 'nb-pick', ...pick));
    // a sheet over the page; it is closed with its button, the ×, a tap beside it, Escape or the phone's back key
    K.sheet = (c, title, end, shut, ...k) => {
      const was = root.activeElement, rest = [...P.children], box = K.h('div', c, K.h('h2', '', title), ...k), d = K.h('div', 'dlg', box);
      const close = () => { if(!d.isConnected) return; d.remove(); rest.forEach(e => { e.inert = false; }); shut(); if(was && was.isConnected) was.focus({ preventScroll: true }); };
      const x = nbUI.round('close', 'بستن', close, 'x'), go = K.go('', close, end);
      box.prepend(x); box.append(go);
      d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', title);
      let down = false; d.onpointerdown = e => { down = e.target === d; }; d.onclick = e => { if(e.target === d && down) close(); }; d.onkeydown = e => { if(e.key === 'Escape'){ e.stopPropagation(); close(); } };
      rest.forEach(e => { e.inert = true; }); P.append(d); go.focus({ preventScroll: true });
      return close;
    };
    K.help = () => {
      if(P.querySelector('.dlg')) return;
      K.paused = true;
      K.sheet('', 'روش بازی · ' + K.NAME, 'فهمیدم', () => { K.paused = false; }, K.pal(K.tip), K.HELP.map(x => K.h('p', '', x)));
    };
    return K;
  }

  function mount(m, id){
    const mode = makers[id](m.K);      // gives its styles and its first page; the rest stays inside
    m.root.querySelector('style').textContent = nbUI.CSS + BASE + mode.css + SHORT;
    m.K.entry = mode.entry;
    m.ready = true;
  }
  function wait(m, id){
    const K = m.K;
    K.page('wait', K.h('div', 'msg', 'یه لحظه…'));
    const s = document.createElement('script');
    s.src = FILES[id];
    const done = () => {
      if(m.ready) return;            // opened twice while it was loading: the first one is already on
      if(makers[id]){ mount(m, id); if(cur === m) show(m); return; }
      s.remove();
      if(cur === m) K.page('wait', K.h('div', 'msg', 'این بازی باز نشد. اینترنتت رو یه نگاه بنداز.'), K.go('', () => wait(m, id), 'دوباره'), K.go('cream', goBack, 'بازگشت'));
    };
    s.onload = s.onerror = done;
    document.head.append(s);
  }
  function show(m){ m.K.paused = false; m.K.deep = false; m.K.entry(); }
  // leaving a mode ends its clocks and lets its page go
  function close(){ if(!cur) return; const m = cur; cur = null; m.K.stop(); m.K.paused = false; m.K.deep = false; m.K.P.replaceChildren(); m.host.remove(); }

  self.nbExtra = (id, make) => { makers[id] = make; };
  self.emOn = () => !!FILES[state.screen];
  self.emOpen = id => { close(); state.screen = id; render(); };
  // a redraw asked by another part of the game leaves the open page alone; any other screen closes it
  self.emSame = () => {
    if(cur && cur.id === state.screen && cur.host.isConnected) return true;
    close(); return false;
  };
  self.emBuild = () => {
    const id = state.screen;
    let m = open[id];
    if(!m){
      const host = document.createElement('div');
      host.className = 'em-root em-root--' + id; host.dir = 'rtl';
      const root = host.attachShadow({ mode: 'open' }), P = document.createElement('div');
      P.id = 'p';
      const css = document.createElement('style');
      css.textContent = nbUI.CSS + BASE + '.wait{justify-content:center;align-items:center;gap:14px;color:#fff;padding:24px}.wait .msg{font-size:17px;font-weight:800}.wait .go{padding:4px 26px}';
      root.append(css, P);
      m = open[id] = { id, host, root, K: kit(root, P), ready: false };
    }
    cur = m;
    if(m.ready) show(m); else if(makers[id]){ mount(m, id); show(m); } else wait(m, id);
    return m.host;
  };
  // the phone's back key: an open sheet first, then the round, then home (the last one is the game's own)
  self.emBack = () => {
    if(!cur || cur.id !== state.screen) return false;
    const shut = cur.K.P.querySelector('.dlg .go');
    if(shut){ shut.click(); return true; }
    if(cur.K.deep){ cur.K.back(); return true; }
    return false;
  };
})();
