// نخ بده — the controls every page shares (design v2, GPT-design-166): the back arrow, the «؟» of how to play,
// and one window for questions and messages. The pages in a shadow root get the same CSS; nothing here knows the rules of a game.
(() => {
  const svg = (d, w) => `<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="${w || 2.2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  // the page is right to left: back points to the right, and «next» to the left
  const ICON = { back: svg('<path d="M3 12H21M13 4l8 8-8 8"/>'), help: svg('<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2.3Q12 12 12 14M12 17h.01"/>'), close: svg('<path d="M6 6l12 12M18 6 6 18"/>', 2.6) };
  const CSS = `.nb-r{box-sizing:border-box;width:44px;height:44px;min-width:44px;flex:none;display:grid;place-items:center;padding:0;margin:0;border:1px solid #a77022;border-radius:50%;background:#fff5de;color:#073f40;box-shadow:0 2px #c59b59;cursor:pointer;touch-action:manipulation}
.nb-b{box-sizing:border-box;min-height:46px;min-width:46px;margin:0;padding:4px 12px;border:1px solid #a77022;border-radius:13px;background:#fff5de;color:#073f40;box-shadow:0 2px #c59b59;font:700 16px/1.5 'Vazirmatn Var','Vazirmatn',sans-serif;cursor:pointer;touch-action:manipulation}
.nb-b small{display:block;font-size:12px;font-weight:600;line-height:1.35}
.nb-b--gold{background:linear-gradient(#ffdf86,#f5bb47);color:#442907;box-shadow:inset 0 2px 1px #ffffff70,0 3px #98611c}
.nb-b--out{color:#842743;border:2px solid #842743;box-shadow:none}
.nb-r:active,.nb-b:active{transform:translateY(2px);filter:brightness(.94)}.nb-b:disabled{opacity:.55;filter:none;transform:none}
.nb-r:focus-visible,.nb-b:focus-visible{outline:3px solid #3484ff;outline-offset:2px}
.nb-hd{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;gap:8px;flex:none;text-align:center}.nb-hd h1{margin:0;font:400 26px/1.35 'Lalezar','Vazirmatn Var','Vazirmatn',sans-serif;letter-spacing:0}
.nb-front{container-type:size;box-sizing:border-box;display:flex;flex-direction:column;text-align:center;padding:calc(6px + env(safe-area-inset-top,0px)) 16px calc(12px + env(safe-area-inset-bottom,0px))}
.nb-front>.nb-hd{margin-bottom:9px}
.nb-pic{flex:1 1 0;min-height:100px;max-height:90cqw;position:relative;margin-top:auto}.nb-pic img{position:absolute;inset:0;box-sizing:border-box;width:100%;height:100%;object-fit:cover;object-position:center 56%;border:3px solid #f3c973;border-bottom:0;border-radius:50% 50% 0 0/44% 44% 0 0;display:block}
.nb-pic--low{max-height:81cqw}.nb-pic--low img{border-radius:50% 50% 0 0/33% 33% 0 0}
.nb-rug{flex:none;height:16px;margin:0 -1px;background:url(assets/persian/gooyesh/band.webp) center/auto 39px}
.nb-say{flex:none;margin:0;padding:8px 2px;border:3px solid #f3c973;border-top:0;border-radius:0 0 14px 14px;background:#fff5de url(assets/persian/vajebaf/paper.webp) 0 0/512px;color:#382914;font-weight:700;font-size:14px;line-height:1.7}
.nb-bub{display:none;align-items:center;justify-content:center;flex:none;margin:auto 0}.nb-bub img{width:74px;height:auto;margin-left:-4px;position:relative;z-index:1}.nb-bub span{background:#fff5de;color:#073f40;border-radius:16px 16px 3px 16px;padding:10px 14px;font-weight:700;font-size:14px;line-height:1.7}
.nb-cut{flex:none;width:54%;height:16px;margin:auto auto 0;background:linear-gradient(90deg,transparent,#c59036,transparent) center/100% 1px no-repeat,linear-gradient(45deg,transparent 25%,#c59036 25% 75%,transparent 75%) center/9px 9px no-repeat}
.nb-pick{flex:none;display:grid;gap:9px;padding-top:12px}.nb-row{display:flex;gap:8px}.nb-pick .nb-row>*{flex:1;min-width:0}
@container (min-height:762px){.nb-bub{display:flex}}
@container (max-height:620px){.nb-pic{margin-top:0}}
@container (max-height:530px){.nb-pick{gap:6px;padding-top:7px}}
.nbq{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(360px,94%);height:fit-content;max-height:calc(100% - 24px);overflow:auto;padding:20px;border:3px solid #cca14d;outline:2px solid #704f28;border-radius:24px;background:#fff5de;color:#073f40;text-align:center;font:500 16px/1.8 'Vazirmatn Var','Vazirmatn',sans-serif}
.nbq::backdrop{background:#021919bc}.nbq__nk{position:relative;width:88px;height:88px;margin:0 auto}.nbq__nk img{display:block;width:88px;height:88px;object-fit:contain}
.nbq__nk i{position:absolute;left:-6px;bottom:-2px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;border:2px solid #fff5de;font:900 20px/1 'Vazirmatn Var','Vazirmatn',sans-serif;background:#f5bb47;color:#442907}.nbq--err .nbq__nk i{background:#fff5de;color:#842743;border-color:#842743}
.nbq h2{margin:4px 0 0;font:400 28px/1.45 'Lalezar','Vazirmatn Var','Vazirmatn',sans-serif;color:#073f40}.nbq__txt{margin:8px 0 18px;overflow-wrap:anywhere}.nbq__txt p{margin:0 0 6px}.nbq--help .nbq__txt{text-align:right;font-size:15px}
.nbq__row{display:flex;gap:8px;position:sticky;bottom:0}.nbq--help .nbq__row{bottom:-8px;padding-bottom:4px;background:linear-gradient(transparent,#fff5de 30%)}.nbq__row .nb-b{flex:1;padding:4px 6px;font-size:15px}.nbq__x{position:absolute;left:10px;top:10px;z-index:1;border-color:transparent;background:none;box-shadow:none}
@media(max-height:600px){.nbq{padding:14px 16px}.nbq__nk,.nbq__nk img{width:66px;height:66px}.nbq h2{font-size:24px}}`;
  const make = (t, c, x) => { const e = document.createElement(t); if(c) e.className = c; if(x != null) e.textContent = x; return e; };
  function round(kind, label, on, c){
    const b = make('button', 'nb-r' + (c ? ' ' + c : '')); b.type = 'button'; b.setAttribute('aria-label', label); b.innerHTML = ICON[kind]; if(on) b.addEventListener('click', on); return b;
  }

  let box = null, from = null, where = '', no = null, rest = [];      // rest: what lies under the window; it rests (a held key, too) until the window is gone
  function shut(){
    if(!box) return false;
    const d = box, f = from, n = no; box = from = no = null;
    if(d.close && d.open) d.close(); d.remove();
    rest.forEach(e => { e.inert = false; }); rest = [];
    if(f && f.isConnected) f.focus({ preventScroll:true });
    if(n) n();
    return true;
  }
  // text: a string or a list of them. list: [words, look, what it does]; the look is gold (the main one), cream or out (leaving).
  // kind: ask (no ×: it is answered with a button), help, warn or err. done(): closed without leaving.
  function open(o){
    shut();
    const kind = o.kind || 'ask', d = make('dialog', 'nbq nbq--' + kind), id = 'nbq-t';
    from = document.activeElement; while(from && from.shadowRoot && from.shadowRoot.activeElement) from = from.shadowRoot.activeElement;
    box = d; where = typeof state === 'undefined' ? '' : state.screen; no = o.done || null;
    d.setAttribute('role', kind === 'help' ? 'dialog' : 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', id); d.dir = 'rtl';
    if(kind !== 'ask') d.append(round('close', 'بستن', shut, 'nbq__x'));
    const pic = make('div', 'nbq__nk'), im = make('img'); im.src = 'assets/persian/characters/nakhi-head-badge-128.webp'; im.alt = ''; pic.append(im);
    if(kind === 'warn' || kind === 'err'){ const m = make('i', '', kind === 'warn' ? '!' : '×'); m.setAttribute('aria-hidden', 'true'); pic.append(m); }
    const t = make('h2', '', o.title); t.id = id;
    const body = make('div', 'nbq__txt'); [].concat(o.text || []).forEach(x => body.append(x instanceof Node ? x : make('p', '', x)));
    const row = make('div', 'nbq__row');
    (o.list || [['فهمیدم', 'gold']]).forEach(([words, look, f]) => {
      const b = make('button', 'nb-b nb-b--' + (look || 'cream'), words); b.type = 'button';
      b.addEventListener('click', () => { if(f) no = null; shut(); if(f) f(); }); row.append(b);
    });
    d.append(pic, t, body, row);
    d.addEventListener('cancel', e => { e.preventDefault(); shut(); });
    d.addEventListener('close', () => { if(box === d) shut(); });
    let down = false; d.addEventListener('pointerdown', e => { down = e.target === d; });      // a finger that was already on the page and is lifted now is no tap beside it
    d.addEventListener('click', e => { if(e.target !== d || !down) return; const r = d.getBoundingClientRect(); if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) shut(); });      // a tap beside it
    rest = [...document.body.children].filter(e => !e.inert); rest.forEach(e => { e.inert = true; });
    document.body.append(d);
    if(d.showModal) d.showModal(); else d.setAttribute('open', '');
    const main = row.querySelector('.nb-b--gold') || row.lastElementChild; main.focus({ preventScroll:true });
    return d;
  }
  // the bar of a page: back on the right, the title in the middle, on the left «؟» and, before it, what else the page keeps there
  function bar(title, back, help, ...more){
    const e = make('header', 'nb-hd'), t = make('h1', '', title), b = round('back', 'برگشت', back); b.dataset.k = 'back'; e.append(b, t);
    const q = help && round('help', 'روش بازی', help); if(q) q.dataset.k = 'help';
    if(more.length){ const l = make('div', 'nb-left'); l.append(...more); if(q) l.append(q); e.append(l); } else e.append(q || make('span', ''));
    return e;
  }
  // leaving is asked in the same words and order everywhere: staying is the gold one
  const leave = (title, text, out, stay, outWords) => open({ title, text, list: [[stay || 'ادامهٔ بازی', 'gold'], [outWords || 'خروج', 'out', out]] });
  const help = (name, text, done) => open({ kind: 'help', title: 'روش بازی · ' + name, text, done });

  const st = make('style', '', CSS); st.id = 'nb-ui'; document.head.append(st);
  self.nbUI = {
    ICON, CSS, round, bar, open, shut, leave, help,
    isOpen: () => !!box,
    // another page came up under the window (a friend ended the room, say): the question is over
    moved: s => { if(box && where !== s) { no = null; shut(); } },
  };
})();
