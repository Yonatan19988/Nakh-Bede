// SHOP-168: the 24 celebrations. Each one has a small strip of pieces (atlas-N) and its own way of moving.
// NBParty.play(canvas, item, options) draws one celebration and returns { stop }. The game (launchConfetti) and the preview of the shop use the same one.
(function(){
  // the pieces of each strip and how each piece moves
  const MOVES = ['bounce bounce leaf', 'petal petal petal', 'leaf leaf leaf', 'twinkle twinkle twinkle snow', 'feather feather feather', 'throw throw throw', 'drop drop petal', 'sequin sequin sequin sequin',
    'petal petal prop', 'petal petal leaf bounce', 'leaf bounce prop', 'spark spark tumble spark', 'feather petal', 'snow snow snow', 'splash splash wave', 'tumble tumble tumble tumble',
    'leaf bounce petal', 'petal swirl brolly', 'prop prop leaf', 'pop pop bounce', 'feather feather', 'bounce petal petal', 'rain brolly drop', 'sequin sequin sequin twinkle'].map(x => x.split(' '));
  const rnd = (a, b) => a + Math.random() * (b - a), CELL = 90;
  // x, y on the stage; speeds in px a second; sw = side sway, f = its pace, r / vr = turning, fl = flips over, at = waits so long
  // v: the slow falls go faster on a tall screen, so they still cross it in time
  const BORN = {
    bounce: (W, H) => ({ x:W / 2 + rnd(-24, 24), y:H * .62, vx:rnd(-150, 150), vy:-rnd(.9, 1.75) * H, g:H * 1.9, b:2, vr:rnd(-5, 5), at:rnd(0, .9) }),
    petal: (W, H, j, v) => ({ x:rnd(0, W), y:rnd(-.75, .3) * H, vy:rnd(70, 115) * v, sw:24, f:rnd(1.4, 2.2), tilt:.7, fl:rnd(1, 2) }),
    leaf: (W, H, j, v) => ({ x:rnd(0, W), y:rnd(-.9, .15) * H, vy:rnd(85, 130) * v, sw:44, f:rnd(1, 1.5), tilt:1.1 }),
    feather: (W, H, j, v) => ({ x:rnd(0, W), y:rnd(-.5, .4) * H, vy:rnd(42, 66) * v, sw:58, f:rnd(.7, 1), tilt:.85 }),
    prop: (W, H, j, v) => ({ x:rnd(-.3, .9) * W, y:rnd(-.8, .2) * H, vy:rnd(90, 130) * v, vx:rnd(18, 46), vr:rnd(5, 8) * (Math.random() < .5 ? -1 : 1) }),
    snow: (W, H, j, v) => { const d = rnd(.55, 1.15); return { x:rnd(0, W), y:rnd(-.6, .85) * H, vy:62 * d * v, sw:14, f:rnd(.8, 1.6), vr:rnd(-.6, .6), k:d }; },
    twinkle: (W, H) => ({ x:rnd(.04, .96) * W, y:rnd(.06, .94) * H, vy:-7, tw:rnd(2.4, 4.4), vr:rnd(-.35, .35) }),
    pop: (W, H) => ({ x:rnd(.08, .92) * W, y:rnd(.08, .9) * H, vr:rnd(.5, 1.1), pop:1, at:rnd(0, 3) }),
    throw: (W, H) => { const l = Math.random() < .5; return { x:l ? -12 : W + 12, y:rnd(.45, .75) * H, vx:(l ? 1 : -1) * rnd(.25, .85) * W, vy:-rnd(.75, 1.35) * H, g:H * 1.7, b:2, vr:rnd(-4, 4), at:rnd(0, 1.8) }; },
    drop: (W, H) => ({ x:rnd(0, W), y:rnd(-1.6, 0) * H - 20, vy:rnd(.62, .85) * H, loop:1 }),
    rain: (W, H) => ({ x:rnd(0, 1.25) * W, y:rnd(-1.2, 0) * H - 20, vy:1.5 * H, vx:-.3 * H, loop:1 }),
    brolly: (W, H, j, v) => ({ x:rnd(.05, .95) * W, y:rnd(-.5, .35) * H, vy:rnd(44, 64) * v, sw:22, f:rnd(.9, 1.3), tilt:.28 }),
    swirl: (W, H, j, v) => ({ x:rnd(.05, .95) * W, y:rnd(-.6, .3) * H, vy:rnd(58, 84) * v, sw:34, f:rnd(2.2, 3), vr:rnd(1.6, 2.6) }),
    sequin: (W, H, j, v) => ({ x:W / 2 + rnd(-30, 30), y:H * .7, vx:rnd(-.62, .62) * W, vy:-rnd(.8, 1.7) * H, g:H * 1.35, cap:rnd(105, 160) * v, fl:rnd(6, 11), vr:rnd(-2, 2), drag:1.1, at:rnd(0, .7) }),
    tumble: (W, H) => ({ x:rnd(.04, .96) * W, y:rnd(-1.3, -.05) * H, vy:rnd(.1, .3) * H, g:H * .8, b:1, fl:rnd(2.5, 5), vr:rnd(-3.4, 3.4) }),
    spark: (W, H, j) => { const a = rnd(0, 6.283), s = rnd(.5, 1.7) * Math.min(H, W * 1.2); return { x:W * [.5, .26, .74, .4, .62][j % 5], y:H * [.5, .3, .36, .62, .44][j % 5], vx:Math.cos(a) * s, vy:Math.sin(a) * s, g:H * .7, drag:3, face:1, k:1.25, life:rnd(1, 1.6), at:(j % 5) * .72 + rnd(0, .1) }; },
    splash: (W, H, j) => { const a = rnd(-.55, .55), s = rnd(1.05, 1.75) * H; return { x:W * [.3, .7, .5][j % 3] + rnd(-14, 14), y:H + 16, vx:Math.sin(a) * s * .55, vy:-Math.cos(a) * s, g:H * 1.75, face:-1, k:1.1, at:(j % 6) * .6 + rnd(0, .2) }; },
    wave: (W, H) => ({ x:rnd(-1.1, .9) * W, y:H - rnd(8, 44), vx:rnd(66, 104), sway:9, f:rnd(2, 2.8) })
  };
  const weak = () => (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2;
  const strips = {};
  // the strip of an item, asked for early (when it is bought, and when the game opens with it in use)
  function load(item){
    const im = strips[item.id] || (strips[item.id] = new Image());
    if(!im.src) im.src = item.atlas;
    return im.decode().then(() => im, e => { delete strips[item.id]; throw e; });
  }
  function piece(c, move, W, H, j, v){
    const o = BORN[move](W, H, j, v);
    return Object.assign({ c, vx:0, vy:0, g:0, r:o.face ? 0 : rnd(-.6, .6), vr:0, q:rnd(0, 6.283), k:1, at:0, t:0, s:rnd(.8, 1.08) }, o, { x0:o.x });
  }
  function step(o, d, H){
    if(o.at > 0){ o.at -= d; return; }
    o.t += d;
    if(o.drag){ const q = Math.exp(-o.drag * d); o.vx *= q; if(o.life) o.vy *= q; }
    o.vy += o.g * d; if(o.cap && o.vy > o.cap) o.vy = o.cap;
    o.x += o.vx * d; o.y += o.vy * d; o.r += o.vr * d;
    if(o.b !== undefined && o.vy > 0 && o.y > H - 12){
      o.y = H - 12;
      if(o.b-- > 0){ o.vy *= -.42; o.vx *= .7; } else { o.vy = 0; o.g = 0; o.vx *= .9; o.vr *= .85; o.fl = 0; }
    }
    if(o.loop && o.y > H + 30){ o.y = -24; o.x = o.x0 + rnd(-20, 20); }
  }
  function draw(g, im, o, a, dpr){
    let k = o.s * o.k, sx = 1;
    if(o.tw){ const t = Math.abs(Math.sin(o.t * o.tw * .5 + o.q)); a *= .25 + .75 * t; k *= .75 + .35 * t; }
    if(o.pop){ k *= o.t < .35 ? 1.25 * Math.sin(o.t / .35 * 1.9) : 1.18; a *= Math.max(0, 1 - Math.max(0, o.t - 1.3) / .6); }
    if(o.life) a *= Math.max(0, 1 - (o.t / o.life) ** 2);
    if(a <= .01) return;
    if(o.fl){ sx = Math.cos(o.t * o.fl + o.q); if(Math.abs(sx) < .12) sx = .12; }
    const r = o.face && (o.vx || o.vy) ? Math.atan2(o.vy, o.vx) + 1.571 * o.face : o.tilt ? Math.cos(o.t * o.f + o.q) * o.tilt : o.r;
    const x = o.x + (o.sw ? Math.sin(o.t * o.f + o.q) * o.sw : 0), y = o.y + (o.sway ? Math.sin(o.t * o.f + o.q) * o.sway : 0) - (o.tilt ? Math.abs(Math.sin(o.t * o.f + o.q)) * o.tilt * 7 : 0);
    const C = Math.cos(r) * k * dpr, S = Math.sin(r) * k * dpr;
    g.globalAlpha = a; g.setTransform(C * sx, S * sx, -S, C, x * dpr, y * dpr); g.drawImage(im, o.c * CELL + 1, 0, CELL - 2, CELL, -29.3, -30, 58.6, 60);
  }
  // o: ms, count, still (one quiet picture), stay() (false ends it), done(cut), failed()
  function play(cv, item, o){
    const g = cv.getContext('2d'), moves = MOVES[item.n - 1], n = moves.length;
    let id = 0, over = false, dpr = 1;
    const wipe = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); };
    const me = { stop(){ if(over) return; over = true; cancelAnimationFrame(id); wipe(); }, frames:[], pieces:0, cut:false };
    load(item).then(im => {
      if(over) return;
      if(!cv.isConnected || (o.stay && !o.stay())){ me.stop(); if(o.done) o.done(); return; }
      const light = weak(), W = cv.clientWidth, H = cv.clientHeight, v = Math.max(1, Math.min(1.7, H / 480));
      const size = d => { dpr = d; cv.width = Math.round(W * d); cv.height = Math.round(H * d); };
      size(light ? 1 : Math.min(2, devicePixelRatio || 1));
      let ps = Array.from({ length:light ? 30 : o.count || 78 }, (_, j) => piece(j % n, moves[j % n], W, H, j / n | 0, v));
      me.pieces = ps.length;
      if(o.still){ ps.forEach(q => { q.at = 0; for(let t = 0; t < 1; t += .05) step(q, .05, H); q.life = q.pop = q.tw = 0; draw(g, im, q, 1, dpr); }); return; }
      let last = 0, T = 0; const d = me.frames;
      const frame = now => {
        if(over) return;
        if(!cv.isConnected || document.hidden || (o.stay && !o.stay())){ me.stop(); if(o.done) o.done(); return; }
        const raw = last ? now - last : 16, s = Math.min(raw, 50) / 1000; last = now; T += s * 1000; d.push(raw);
        // a slow phone gets fewer pieces and a smaller canvas, once
        if(!light && !me.cut && d.length > 4 && d.length % 20 === 4){
          const m = d.slice(-20).sort((a, b) => a - b);
          if(m[10] > 26 || m[15] > 40){ me.cut = true; ps = ps.filter((_, j) => j % 5 < 2); me.pieces = ps.length; size(1); }
        }
        wipe();
        const a = Math.min(1, T / 250, (o.ms - T) / 800);
        for(const q of ps){ step(q, s, H); if(q.at <= 0) draw(g, im, q, Math.max(0, Math.min(a, q.t / .12)), dpr); }
        if(T < o.ms) id = requestAnimationFrame(frame); else { me.stop(); if(o.done) o.done(); }
      };
      id = requestAnimationFrame(frame);
    }, () => { if(!over){ me.stop(); if(o.failed) o.failed(); } });
    return me;
  }
  self.NBParty = { play, load };
})();
