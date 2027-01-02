// نخ بده — the Persian keyboard inside «حدس کلمه» (portrait phones; js/dailyview.js) and «واژه‌باف» (js/modes/vajebaf.js).
// Approved sample: GPT-keyboard-164 (Nakh-Keyboard-v2). Three rows in the order of the phone's own keyboard, left to right,
// and one delete key at the end of the third. It knows nothing of the games: letters and deletes are handed to them.
// It draws in its own shadow root, so it looks the same in the page and in the shadow root of a mode. The height of a key is --kh.
(() => {
  const ROWS = ['ضصثقفغعهخحج', 'شسیبلاتنمکگ', 'ظطژزرذدپوچ'];
  const WAIT = 450, NEXT = 112;            // holding the delete key: ms before it starts to repeat, and between two of them
  const CSS = `*{box-sizing:border-box}:host{display:block;flex:none;position:relative;z-index:2;background:#e4eaf3;border-radius:15px 15px 0 0;padding:6px 2px calc(7px + env(safe-area-inset-bottom,0px));direction:ltr;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.r{display:flex}button{flex:1;min-width:0;height:var(--kh,48px);position:relative;z-index:1;display:grid;place-items:center;margin:0;border:0;padding:0;background:none;color:#20252e;font:500 clamp(19px,5.6vw,25px)/1 'Vazirmatn Var',Vazirmatn,Tahoma,sans-serif;touch-action:none;cursor:pointer}
button::before{content:"";position:absolute;inset:3px 2px;border-radius:7px;background:#fff;box-shadow:0 1px 1px #1a2d4126;z-index:-1}
.del{color:#1a344c}.del::before{background:#cbd7e7;border-radius:13px}svg{width:22px;height:22px;display:block}
.g,.x{color:#fff}.g::before{background:#157650}.x::before{background:#586572}.y::before{background:#ffd370}
.down{z-index:4;color:#20252e}.down::before{background:#abcaff}
.down[data-l]::after{content:attr(data-l);position:absolute;bottom:78%;left:0;width:100%;padding:9px 0;border-radius:18px;background:#c6dfff;color:#142e52;font-size:29px;box-shadow:0 2px 5px #12233b26;pointer-events:none}
:focus-visible{outline:3px solid #1d6fb8;outline-offset:-2px;border-radius:9px}
@media(max-height:680px){button::before{inset:2px 1.6px}}`;

  // put(letter), del(): what the game does with them. The element has tint({letter: 'g' | 'y' | 'x'}).
  self.nbKeys = (put, del) => {
    const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' }), css = document.createElement('style'), letters = [];
    host.className = 'nb-keys'; css.textContent = CSS; root.append(css);
    const held = new Set();                // the keys under a finger that have not done their work yet
    const key = (row, c, label, run, repeat) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = c; b.setAttribute('aria-label', label); row.append(b);
      let id = null, t = 0, done = false;
      const up = () => { clearTimeout(t); t = 0; id = null; held.delete(me); b.classList.remove('down'); };
      const near = e => { const r = b.getBoundingClientRect(); return e.clientX >= r.left - 5 && e.clientX <= r.right + 5 && e.clientY >= r.top - 7 && e.clientY <= r.bottom + 7; };
      const again = () => { if(!host.isConnected || document.hidden || host.closest('[inert]')) return up(); done = true; run(); t = setTimeout(again, NEXT); };
      const me = { flush(){ const go = id !== null && !done; up(); if(go) run(); } };
      b.addEventListener('pointerdown', e => {
        if(e.button || id !== null) return;
        e.preventDefault();
        for(const k of [...held]) k.flush();                 // fast typing with two thumbs: the first key down is the first letter in
        id = e.pointerId; done = false; held.add(me); b.classList.add('down');
        try{ b.setPointerCapture(id); }catch(_){}
        if(repeat) t = setTimeout(again, WAIT);
      });
      b.addEventListener('pointermove', e => { if(e.pointerId === id && !near(e)) up(); });       // the finger slid off: nothing is typed, and deleting ends
      b.addEventListener('pointerup', e => { if(e.pointerId === id) near(e) ? me.flush() : up(); });
      for(const n of ['pointercancel', 'lostpointercapture']) b.addEventListener(n, e => { if(e.pointerId === id) up(); });
      b.addEventListener('click', e => { if(!e.detail) run(); });           // a keyboard or a screen reader
      b.addEventListener('contextmenu', e => e.preventDefault());
      return b;
    };
    ROWS.forEach((line, i) => {
      const row = document.createElement('div'); row.className = 'r'; root.append(row);
      for(const c of line){ const b = key(row, '', c, () => put(c)); b.textContent = b.dataset.l = c; letters.push(b); }
      if(i === 2) key(row, 'del', 'پاک کردن', del, true).innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5h12v14H9L2 12zM11 9l6 6m0-6-6 6"/></svg>';
    });
    host.tint = best => { for(const b of letters){ const c = best[b.dataset.l] || ''; for(const k of 'gyx') b.classList.toggle(k, k === c); } };
    host.flush = () => { for(const k of [...held]) k.flush(); };      // before something else uses what is typed
    return host;
  };
})();
