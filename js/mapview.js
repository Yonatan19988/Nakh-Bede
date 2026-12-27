// نخ بده — the map screen of the local game on portrait phones, for boards with `plus: true`:
// a top bar (cell, team, target, the route with a numbered dot per team) and pawns that share a cell.
// Every other board, the online game and wide screens keep the plain route bar and pawns of app.js.
const MAP_PHONE = matchMedia('(max-width:600px) and (orientation:portrait)');
function mapPlus(){ return !!curMap().plus && state.screen === 'board' && MAP_PHONE.matches; }
const teamNo = (t) => faNum(state.teams.indexOf(t) + 1);
const mapEl = (tag, cls, text) => { const e = document.createElement(tag); if(cls) e.className = cls; if(text !== undefined) e.textContent = text; return e; };

// The board is drawn at 90 % of the common size, but never narrower than the screen (no empty edge).
const MAP_PLUS_ZOOM = .9;
const mapPlusScale = (base, cw) => Math.max(base * MAP_PLUS_ZOOM, cw / MAP_FOLLOW_W);

// ---------- top bar ----------
let mapGoalCell = null;      // where the running move ends; null = the pawn's own cell

// share of the route: the cities stand at equal distances, whatever number of cells is between them
function mapBarFrac(pos){
  const s = cityStart(), i = cityOf(pos);
  if(i >= s.length - 1) return 1;
  return (i + (pos - s[i]) / (s[i + 1] - s[i])) / (s.length - 1);
}
function buildMapBar(){
  const bar = mapEl('div', 'mbar'), row = mapEl('div', 'mbar__row'), team = mapEl('div', 'mbar__chip mbar__chip--team');
  team.append(mapEl('i'), mapEl('span'));
  row.append(mapEl('div', 'mbar__chip mbar__now'), team, mapEl('div', 'mbar__chip mbar__goal'));
  const way = mapEl('div', 'mbar__way');
  way.setAttribute('aria-hidden', 'true');
  way.appendChild(mapEl('s'));
  mapCities().forEach((n, i, a) => {
    const c = mapEl('div', 'mbar__city');
    c.style.left = i / (a.length - 1) * 100 + '%';
    c.append(mapEl('i'), mapEl('span', '', n));
    way.appendChild(c);
  });
  bar.append(row, way);
  return bar;
}
function updateMapBar(){
  const bar = mapCamEl && mapCamEl.querySelector('.mbar');
  if(!bar) return;
  const t = currentTeam();
  bar.querySelector('.mbar__now').textContent = `خانه ${faNum(t.position + 1)} از ${faNum(state.trackLength)}`;
  bar.querySelector('.mbar__goal').textContent = `مقصد ${faNum((mapGoalCell === null ? t.position : mapGoalCell) + 1)}`;
  bar.querySelector('.mbar__chip--team i').style.background = t.color;
  bar.querySelector('.mbar__chip--team span').textContent = t.name;
  bar.querySelector('.mbar__way s').style.width = mapBarFrac(t.position) * 100 + '%';
  bar.querySelectorAll('.mbar__city').forEach((c, i) => c.classList.toggle('is-on', i === cityOf(t.position)));
  paintMapDots(bar.querySelector('.mbar__way'), t);
}
// one numbered dot per team; close dots stand side by side, four or more become one ring with their count
function paintMapDots(way, me){
  const W = way.clientWidth || innerWidth - 88, STEP = 17;
  const width = (g) => g.teams.length > 3 ? 20 : g.teams.length * STEP;
  const groups = state.teams.filter(t => t !== me).map(t => ({ x: mapBarFrac(t.position) * W, teams: [t] })).sort((a, b) => a.x - b.x);
  for(let i = 0; i + 1 < groups.length;){
    const a = groups[i], b = groups[i + 1];
    if(b.x - a.x >= (width(a) + width(b)) / 2){ i++; continue; }
    const n = a.teams.length + b.teams.length;
    groups.splice(i, 2, { x: (a.x * a.teams.length + b.x * b.teams.length) / n, teams: a.teams.concat(b.teams) });
    i = 0;
  }
  way.querySelectorAll('.mbar__dot').forEach(d => d.remove());
  const dot = (cls, x, bg) => { const d = mapEl('u', 'mbar__dot ' + cls); d.style.left = x + 'px'; d.style.background = bg; way.appendChild(d); return d; };
  groups.forEach(g => {
    if(g.teams.length > 3){
      const n = g.teams.length, ring = g.teams.map((t, i) => `${t.color} ${i / n * 360}deg ${(i + 1) / n * 360}deg`).join(',');
      dot('is-many', g.x, `conic-gradient(${ring})`).appendChild(mapEl('b', '', faNum(n)));
    } else g.teams.forEach((t, i) => { dot('', g.x + (i - (g.teams.length - 1) / 2) * STEP, t.color).textContent = teamNo(t); });
  });
  dot('is-me', mapBarFrac(me.position) * W, me.color).textContent = teamNo(me);
}

// ---------- the knitted pawns: one picture per team, its number is written on it ----------
const KNIT_SRC = Array.from({ length: 10 }, (_, i) => `assets/persian/icons/pawns/knit-${String(i + 1).padStart(2, '0')}.webp`);
// how far the ink of a number lies from the middle of its box, in em: with it every number sits in the middle of the circle
const KNIT_INK = [[-.016, -.095], [-.009, -.095], [-.007, -.095], [.002, -.095], [-.002, -.095], [.004, -.075], [-.002, -.095], [-.002, -.065], [-.016, -.09], [-.013, -.095]];
const CLOTH_SRC = ['normal', 'special'].map(n => `assets/persian/icons/pawns/cloth-${n}.webp`);      // under the pawns, see placeTags
let knitReady = null;                    // the pictures, kept so that a pawn never shows up late
function loadKnitPawns(){
  if(!knitReady && curMap().plus && MAP_PHONE.matches) knitReady = KNIT_SRC.concat(CLOTH_SRC).map(src => { const i = new Image(); i.src = src; return i; });
}
function dressPawn(tok, t){
  const i = state.teams.indexOf(t), body = tok.querySelector('.mapcam__tok-body');
  if(!KNIT_SRC[i]) return;
  const plain = body.innerHTML, img = mapEl('img', 'knit'), no = mapEl('b', 'knit__no'), u = mapEl('u', '', teamNo(t));
  img.alt = ''; img.src = KNIT_SRC[i];
  img.onerror = () => { body.innerHTML = plain; tok.classList.remove('is-knit'); };      // no picture: the plain pawn stays in the game
  u.style.transform = `translate(calc(-50% - ${KNIT_INK[i][0]}em), calc(-50% - ${KNIT_INK[i][1]}em))`;
  no.appendChild(u); body.replaceChildren(img, no); tok.classList.add('is-knit');
}

// ---------- pawns that share a cell ----------
// 2 to 4 stand side by side with their numbers; from 5 on one pawn stands for the cell (the active team
// if it is there) and a plate next to it shows the colour and number of the others.
const PAWN_SPREAD = { 2: [[-17, 0], [17, 0]], 3: [[0, -27], [-17, 6], [17, 6]], 4: [[-17, -28], [17, -28], [-17, 6], [17, 6]] };
const PAWN_SCALE = { 2: .8, 3: .68, 4: .66 };
const PAWN_BOX = [-20, -56, 20, 3];      // a pawn around the point of its cell, in its own pixels
const PLATE_GAP = 6;                     // free space kept to the screen's edges and the bar
const PLATE_LINE = 17;                   // free length of a plate's line, in screen pixels (about 15 are seen: the pawn's edge is soft)
let plateView = null;                    // { world, cam }: the last camera order
let plateSeen = [];                      // cameras still on their way
let plateSpot = {};                      // cell -> the place of its plate, kept while it still fits
let plateTimer = 0;

const cellPoint = (c) => { const k = curMap().coords[c]; return [k[0] / 100 * MAP_FOLLOW_W, k[1] / 100 * MAP_FOLLOW_W / curMap().ratio]; };
const boxOverlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
function mapCamera(){
  if(camLastX === null) return null;
  const bar = mapCamEl.querySelector('.mbar');
  return { x: camLastX, y: camLastY, s: camLastS, tok: parseFloat(mapWorldEl.style.getPropertyValue('--tok-scale')) || 1, plate: 1 / camLastS,
    w: mapCamEl.clientWidth, h: mapCamEl.clientHeight, top: bar ? bar.offsetHeight : 0 };
}
// is a box around board point p fully on the screen, below the bar?
function boxVisible(v, p, b, scale){
  const X = v.x + v.s * p[0], Y = v.y + v.s * p[1], k = v.s * scale;
  return X + b[0] * k >= PLATE_GAP && X + b[2] * k <= v.w - PLATE_GAP && Y + b[1] * k >= v.top + PLATE_GAP && Y + b[3] * k <= v.h - PLATE_GAP;
}
// half width of the knitted pawn at height y (its own pixels, 0 = the point of the cell)
const knitHalf = y => y < -55.3 || y > 2.4 ? 0 : y < -30 ? 14.5 * Math.sqrt(Math.max(0, 1 - ((y + 42.6) / 12.7) ** 2)) : y < -26 ? 11 : y < -7 ? 11 + (y + 26) * .437 : 19.4;
// moves a plate away from the cell, along its own line, until enough of the line is free
function pushPlate(x, y, base, w, h, views, free){
  const L = Math.hypot(x, y + 10) || 1, cx = x / L, cy = (y + 10) / L; let out = 0;
  views.forEach(v => { const q = v.tok / v.plate; for(let d = 70 * q; d > out; d -= .5) if(Math.abs(d * cx) <= knitHalf((d * cy - 10) / q) * q){ out = d; break; } });
  const inBox = Math.min(w / 2 / Math.max(1e-6, Math.abs(cx)), h / 2 / Math.max(1e-6, Math.abs(cy))), add = Math.max(0, free - (L - inBox - out));
  return [x + cx * add, y + cy * add, base + add];
}
// the nearest place that every camera shows and that covers the fewest numbers and pawns
function findPlateSpot(cell, w, h, views, solid, old, free = PLATE_LINE){
  const p = cellPoint(cell), k = views[views.length - 1].plate, tries = old ? [[old.x, old.y, -25]] : [];
  for(const r of [4, 10, 18, 28, 40, 56]) for(let a = 0; a < 360; a += 15){
    const q = a * Math.PI / 180;
    tries.push([Math.cos(q) * (20 + r + w / 2), -22 + Math.sin(q) * (28 + r + h / 2), r]);
  }
  const big = Math.max(...views.map(v => v.tok / v.plate)), pawn = PAWN_BOX.map(n => n * big);   // the pawn in the plate's pixels
  let best = null;
  for(let [x, y, base] of tries){
    [x, y, base] = pushPlate(x, y, base, w, h, views, free);
    const b = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
    if(boxOverlap(b, pawn) > 0 || !views.every(v => boxVisible(v, p, b, v.plate))) continue;
    const box = [p[0] + (b[0] - 3) * k, p[1] + (b[1] - 3) * k, p[0] + (b[2] + 3) * k, p[1] + (b[3] + 3) * k];
    const cost = base + solid.reduce((s, o) => s + boxOverlap(box, o.box) * o.cost, 0);
    if(!best || cost < best.cost) best = { cost, x, y, box };
  }
  if(!best && free) return findPlateSpot(cell, w, h, views, solid, old, free > 9 ? 9 : 0);      // near an edge: a shorter line is better than no plate
  return best;
}
function setPawn(t, cell, dx, dy, scale, z, numbered, hidden){
  const e = mapWorldEl.querySelector(`.mapcam__tok[data-team="${t.id}"]`);
  if(!e) return;
  const [px, py] = curMap().coords[cell];
  e.style.left = px + '%'; e.style.top = py + '%'; e.style.zIndex = z;
  e.style.setProperty('--dx', dx + 'px'); e.style.setProperty('--dy', dy + 'px'); e.style.setProperty('--s', scale);
  e.classList.toggle('is-hidden', !!hidden); e.classList.toggle('is-shared', !!numbered);
  let n = e.querySelector('.mapcam__tok-no');
  if(numbered){
    if(!n) e.appendChild(n = mapEl('em', 'mapcam__tok-no'));
    n.textContent = teamNo(t); n.style.background = t.color;
  } else if(n) n.remove();
  tokLastPos[t.id] = { x: px, y: py };
}
// the number of a cell that a pawn stands on, on a small tag at the pawn's feet; a plain cloth hides the big number
const TAG_TOP = { 1: 4, 2: 3, 3: 9, 4: 9 };
const isGoldCell = (c) => state.obstacles.includes(c);
// the pawns of a cell in board pixels: head, body and the circle with the number
function pawnParts(c, n, k){
  const [x, y] = cellPoint(c), at = PAWN_SPREAD[n] || [[0, 0]], s = PAWN_SCALE[n] || 1, no = n > 1 && n < 5 ? 11.5 : 10 * s;
  const part = (dx, dy, l, t, r, b) => [x + (dx + l * s) * k, y + (dy + t * s) * k, x + (dx + r * s) * k, y + (dy + b * s) * k];
  return at.map(([dx, dy]) => { const cy = y + (dy - 15.4 * s) * k; return { head: part(dx, dy, -14, -55, 14, -30), body: part(dx, dy, -20, -30, 20, 2.5), no: [x + (dx - no) * k, cy - no * k, x + (dx + no) * k, cy + no * k] }; });
}
const CELL_W = 73.5, CELL_H = 46.8;      // a cell of the picture, in board pixels
// The tag stands straight below the pawn. When a pawn of a cell next to it is there, the tag takes the nearest free place
// that still lies on its own cell: to a side, a little higher, or beside the pawn. Numbers of teams are never covered.
function placeTags(by, cells, k, p, solid){
  const pawns = cells.map(c => pawnParts(c, by[c].length, k));
  cells.forEach(c => {
    const [x, y] = cellPoint(c), top = (TAG_TOP[by[c].length] || 4) * k, w = 22 * p, h = 15 * p; let best = null;
    const near = cells.map((o, i) => [o, pawns[i]]).filter(([o]) => Math.hypot(cellPoint(o)[0] - x, cellPoint(o)[1] - y) < 170);
    const tiles = curMap().coords.map((_, o) => [o, cellPoint(o)]).filter(([o, q]) => o !== c && Math.hypot(q[0] - x, q[1] - y) < 130).map(([, q]) => [q[0] - CELL_W / 2, q[1] - CELL_H / 2, q[0] + CELL_W / 2, q[1] + CELL_H / 2]);
    for(let dx = -44; dx <= 44; dx += 2) for(let dy = 0; dy >= -28; dy -= 2){
      const b = [x + dx - w / 2, y + top + dy, x + dx + w / 2, y + top + dy + h];
      const on = boxOverlap(b, [x - CELL_W / 2, y - CELL_H / 2, x + CELL_W / 2, y + CELL_H / 2]) / (w * h);
      if(on < .3 && (dx || dy)) continue;                       // it must stay on its own cell
      let cost = Math.abs(dx) * .6 + Math.abs(dy) * 1.2 + (dx || dy ? (1 - on) * 24 : 0) + tiles.reduce((s, o) => s + boxOverlap(b, o) * .3, 0);
      near.forEach(([o, L]) => L.forEach(q => {
        cost += boxOverlap(b, q.no) * 40 + (boxOverlap(b, q.head) + boxOverlap(b, q.body)) * (o === c ? .5 : 6);
      }));
      if(!best || cost < best.cost) best = { cost, dx, dy, b };
    }
    const [px, py] = curMap().coords[c], gold = isGoldCell(c) ? ' is-gold' : '', cloth = mapEl('div', 'mcloth' + gold), e = mapEl('div', 'mtag' + gold, faNum(c + 1));
    [cloth, e].forEach(q => { q.style.left = px + '%'; q.style.top = py + '%'; });
    e.dataset.cell = c; e.style.setProperty('--tx', best.dx + 'px'); e.style.setProperty('--ty', top + best.dy + 'px');
    mapWorldEl.append(cloth, e);
    solid.push({ box: best.b, cost: 3 });
  });
}
// the plate lies above the pawns, its line under them
function buildPlate(cell, others, spot, w, h){
  const [px, py] = curMap().coords[cell], g = mapEl('div', 'mplate'), under = mapEl('div', 'mplate-under'), line = mapEl('div', 'mplate__line' + (isGoldCell(cell) ? ' is-gold' : '')), box = mapEl('div', 'mplate__box');
  g.dataset.cell = cell;
  [g, under].forEach(e => { e.style.left = px + '%'; e.style.top = py + '%'; });
  line.style.width = Math.hypot(spot.x, spot.y + 10) + 'px';
  line.style.transform = `translateY(-10px) rotate(${Math.atan2(spot.y + 10, spot.x)}rad)`;
  Object.assign(box.style, { left: spot.x - w / 2 + 'px', top: spot.y - h / 2 + 'px', width: w + 'px', height: h + 'px' });
  others.forEach(t => { const i = mapEl('i', '', teamNo(t)); i.style.background = t.color; box.appendChild(i); });
  under.append(line); g.append(box);
  return [under, g];
}
function layoutPawns(){
  if(!mapWorldEl) return;
  mapWorldEl.querySelectorAll('.mplate, .mplate-under, .mtag, .mcloth').forEach(e => e.remove());
  const now = plateView && plateView.cam, views = now ? plateSeen.concat(now) : [], me = currentTeam(), last = curMap().coords.length - 1;
  const by = {};
  state.teams.forEach(t => { if(t === glideTeam) return; const c = Math.max(0, Math.min(t.position, last)); (by[c] = by[c] || []).push(t); });
  const cells = Object.keys(by).map(Number).sort((a, b) => by[b].includes(me) - by[a].includes(me));
  // what a plate should not cover: the numbers of the cells and the other pawns
  const solid = curMap().coords.map((_, c) => { const [x, y] = cellPoint(c); return { box: [x - 20, y - 15, x + 20, y + 15], cost: 1 }; });
  cells.forEach(c => {
    const [x, y] = cellPoint(c), k = now ? now.tok : 1, w = by[c].length > 1 && by[c].length < 5 ? 28 : 20;
    solid.push({ box: [x - w * k, y - 52 * k, x + w * k, y + 8 * k], cost: .6 });
  });
  placeTags(by, cells, now ? now.tok : 1.11, now ? now.plate : 1.11, solid);
  const spots = {};
  cells.forEach(c => {
    const g = by[c].slice().sort((a, b) => (b === me) - (a === me)), n = g.length;
    if(n === 1) return setPawn(g[0], c, 0, 0, 1, g[0] === me ? 50 : 20);
    if(n < 5){
      const at = PAWN_SPREAD[n].slice().reverse();
      return g.forEach((t, i) => setPawn(t, c, at[i][0], at[i][1], PAWN_SCALE[n], t === me ? 50 : 30 + at[i][1], true));
    }
    g.forEach((t, i) => setPawn(t, c, 0, 0, 1, t === me ? 50 : 20, false, i > 0));
    // the plate shows only while its pawn is fully on the screen
    if(!views.length || !views.every(v => boxVisible(v, cellPoint(c), PAWN_BOX, v.tok))) return;
    const others = g.slice(1), cols = others.length <= 6 ? 3 : 5, w = cols * 21 + 11, h = Math.ceil(others.length / cols) * 21 + 11;
    const old = plateSpot[c], spot = findPlateSpot(c, w, h, views, solid, old && old.n === others.length ? old : null);
    if(!spot) return;
    spots[c] = { x: spot.x, y: spot.y, n: others.length };
    solid.push({ box: spot.box, cost: 3 });
    mapWorldEl.append(...buildPlate(c, others, spot, w, h));
  });
  plateSpot = spots;
}
// after a camera order: a place that fits the old and the new view; once at rest, the best one for the new view
function mapCameraMoved(world){
  if(world !== mapWorldEl || !mapCamEl || !mapCamEl.classList.contains('mapcam--plus')) return;
  if(plateView && plateView.world === world && plateView.cam) plateSeen = plateSeen.concat(plateView.cam);
  else { plateSeen = []; plateSpot = {}; }
  plateView = { world, cam: mapCamera() };
  layoutPawns();
  clearTimeout(plateTimer);
  const rest = () => {
    if(mapWorldEl !== world || !world.isConnected) return;
    if(world.getAnimations && world.getAnimations().length){ plateTimer = setTimeout(rest, 60); return; }
    plateSeen = [];
    layoutPawns();
  };
  plateTimer = setTimeout(rest, 120);
}
// called by renderMapFullScreen once the board and its pawns exist
function mountMapPlus(cam){
  cam.classList.add('mapcam--plus');
  cam.appendChild(buildMapBar());
  plateView = null; plateSeen = []; plateSpot = {};
  // the sizes of the first camera, before it is placed: without them the pawns would grow into them
  const s = mapPlusScale(state.mapFit ? MAP_SETTLE_SCALE : 1, innerWidth);
  mapWorldEl.style.setProperty('--tok-scale', ((state.mapFit ? MAP_SETTLE_SCALE : 1) / s).toFixed(3));
  mapWorldEl.style.setProperty('--plate-scale', (1 / s).toFixed(3));
  state.teams.forEach(t => { const e = mapWorldEl.querySelector(`.mapcam__tok[data-team="${t.id}"]`); if(e) dressPawn(e, t); });
  updateMapBar();
  layoutPawns();
  queueMicrotask(() => {      // the board is put on its screen right after this call
    const screen = cam.closest('.play-screen');
    if(screen) screen.classList.add('has-mbar');      // hides the old header under the bar
  });
  requestAnimationFrame(updateMapBar);                // the dots need the real width of the bar
}

// ---------- the moving pawn: one hop and one landing for every cell ----------
let glideTeam = null;       // the travelling pawn; the others keep their places while it passes
const HOP_MS = 450, HOP_AIR = .62, HOP_DOWN = .84, HOP_UP = 24;      // ms per cell; shares of it: in the air until, landed until (then it stands still); height
const GLIDE_WAIT = 250, GLIDE_WAIT_MAX = 800;                 // ms before it leaves; longer only while the map's picture is not ready

// a curve through the cells instead of straight lines; u = cells travelled
function glidePoint(cells, u){
  const i = Math.max(0, Math.min(cells.length - 2, Math.floor(u))), t = u - i;
  const [a, b, c, d] = [i - 1, i, i + 1, i + 2].map(k => cells[Math.max(0, Math.min(cells.length - 1, k))]);
  return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t));
}
// how far the trip is (0 to 1) after a share k of its time: soft start and stop, the same speed between
function glideEase(k, n){
  const r = Math.min(.5, .6 / n), v = 1 / (1 - r);
  return k < r ? v * k * k / (2 * r) : k > 1 - r ? 1 - v * (1 - k) * (1 - k) / (2 * r) : v * (k - r / 2);
}
// a share q of one hop: how far to the next cell, the height, and the squeeze of the landing
function hopPose(q){
  const k = Math.min(1, q / HOP_AIR), d = q > HOP_AIR && q < HOP_DOWN ? Math.sin(Math.PI * (q - HOP_AIR) / (HOP_DOWN - HOP_AIR)) : 0;
  const sy = 1 + .07 * Math.sin(Math.PI * k) - .16 * d;
  return [k, -HOP_UP * 4 * k * (1 - k), 2 - sy, sy];
}
// returns false when there is no pawn on the screen to move; the caller then moves it the plain way
function glidePawn(team, from, to, onDone){
  const dir = to > from ? 1 : -1, n = Math.abs(to - from), cells = Array.from({ length: n + 1 }, (_, i) => curMap().coords[from + dir * i]);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;      // then it steps from cell to cell
  const run = HOP_MS * n;
  let world = null, tok, body, e = -1, last = 0, shown = -1, camX = null, camY = null, ready = false;
  const asked = performance.now();
  // a redraw replaces the board: go on with the pawn of the new one
  const grab = () => {
    world = mapWorldEl; tok = world && world.querySelector(`.mapcam__tok[data-team="${team.id}"]`); body = tok && tok.querySelector('.mapcam__tok-body');
    if(!body) return false;
    body.classList.remove('is-hop', 'is-turn'); tok.classList.remove('is-land');
    shown = -1;
    return true;
  };
  if(!grab()) return false;
  const img = world.querySelector('.mapcam__img'), go = () => { ready = true; };
  if(img && img.decode) img.decode().then(go, go); else go();
  mapGoalCell = to; updateMapBar();
  glideTeam = team;

  const camAt = (p, s) => {
    const cw = mapCamEl.clientWidth, ch = mapCamEl.clientHeight, w = MAP_FOLLOW_W * s, h = w / curMap().ratio;
    return [Math.max(Math.min(0, cw - w), Math.min(0, cw / 2 - p[0] / 100 * w)), Math.max(Math.min(0, ch - h), Math.min(0, ch / 2 - p[1] / 100 * h))];
  };
  // after the frame, not inside it: the redraw places its board in the next one, before anything is painted
  const finish = (seen) => setTimeout(() => {
    glideTeam = null;
    team.position = to;
    tokLastPos[team.id] = { x: cells[n][0], y: cells[n][1] };      // the redraw must not play a second hop
    if(seen){
      body.style.transform = ''; tok.style.transition = '';
    }
    showCityBanner(from, to);
    onDone();
    // see animateMove: the close-up has to be painted before the camera eases back
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(startMapZoomOut, 30)));
  });
  const frame = (now) => {
    // another screen, or the phone was turned: nothing left to animate, so the turn simply ends
    if(!mapPlus() || !mapWorldEl || !mapWorldEl.isConnected || (mapWorldEl !== world && !grab())) return finish(false);
    if(e < 0){
      const waited = now - asked;
      if(waited < GLIDE_WAIT || (!ready && waited < GLIDE_WAIT_MAX)) return requestAnimationFrame(frame);
      e = 0; last = now;
    }
    // a frame that comes late (the big picture is painted, the app was in the background) must not skip cells
    const dt = Math.min(64, now - last); last = now; e += dt;
    const i = Math.min(n - 1, Math.floor(e / HOP_MS)), [k, y, sx, sy] = calm ? [1, 0, 1, 1] : hopPose(Math.min(1, e / HOP_MS - i));
    const p = [0, 1].map(j => cells[i][j] + (cells[i + 1][j] - cells[i][j]) * k), s = mapPlusScale(1, mapCamEl.clientWidth), c = from + dir * (k < 1 ? i : i + 1);
    if(c !== shown){
      if(team.position !== c){
        team.position = c; sfxHop(); updateRouteBar();
        if(!calm){ tok.classList.remove('is-land'); void tok.offsetWidth; tok.classList.add('is-land'); }      // dust at every landing
      }
      shown = c;
      // the plates have to fit this view and the one a cell further on
      const view = mapCamera();
      if(view){
        const next = camAt(curMap().coords[dir > 0 ? Math.min(to, c + 1) : Math.max(to, c - 1)], s);
        plateSeen = [view]; plateView = { world, cam: Object.assign({}, view, { x: next[0], y: next[1] }) };
        clearTimeout(plateTimer); layoutPawns();
      }
    }
    tok.style.transition = 'none'; tok.style.zIndex = 70; tok.style.left = p[0] + '%'; tok.style.top = p[1] + '%';
    tok.style.setProperty('--dx', '0px'); tok.style.setProperty('--dy', '0px'); tok.style.setProperty('--s', 1);
    tok.classList.remove('is-hidden', 'is-shared');
    const no = tok.querySelector('.mapcam__tok-no'); if(no) no.remove();
    body.style.transform = `translateY(${y.toFixed(2)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
    // the camera follows the route at an even pace: it neither jumps nor goes up and down with the hops
    const aim = camAt(calm ? p : glidePoint(cells, glideEase(Math.min(1, e / run), n) * n), s), a = calm ? 1 : 1 - Math.exp(-dt / 110);
    if(camX === null) [camX, camY] = camLastX === null ? aim : [camLastX, camLastY];
    camX += (aim[0] - camX) * a; camY += (aim[1] - camY) * a;
    world.style.transition = 'none'; world.style.transform = `translate(${camX}px, ${camY}px) scale(${s})`;
    camLastX = camX; camLastY = camY; camLastS = s;
    if(e >= run) return finish(true);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return true;
}
