---
name: persian-game-ui
description: Design and build Persian (RTL) game screens for «نخ بده» in its cartoon style — dark-brown outlines, raised glossy tiles, sewn-on patch buttons, wool trays and Nakhi the yarn mascot. Use when adding or redesigning any screen, mode, card, keyboard, result panel or mockup in this project, or when the user asks for a design proposal (طرح) for the game.
---

# Persian game UI — «نخ بده»

The game is a vanilla-JS PWA (no framework, no build step for app code), right-to-left, in Persian.
Every new screen should look like it belongs next to «حدس کلمه», «کدوم درسته؟» and «نخ‌چین».

Read these first:
- `docs/design/design-system.md`: colours, type, shapes, components, motion and voice (the source of truth).
- `docs/design/asset-catalog.md`: every asset and where it is used.

New art goes in `assets/persian/<backgrounds|ornaments|frames|buttons|mode-cards|icons|textures|effects>/`.
Add a row to the catalog for each new file. The shipped art in `assets/*.webp` keeps its paths.
Approved mockups can be saved to `docs/design/references/`.

## Workflow

1. **Propose before building.** For a new screen, mode or redesign, draw mockups first and let the user choose.
   - Write the mockup HTML in the scratchpad, reusing the real assets (`assets/mascot.webp`, `assets/mascot-laugh.webp`, `assets/fonts/*.woff2`).
   - Render it with Playwright (1290 px wide, three 390×844 phones side by side, `deviceScaleFactor: 2`).
   - Send the PNG with a short Persian description of each option and one recommendation.
2. **Build** only the approved option. Reuse the shared pieces below instead of new one-off styles.
3. **Test** in Playwright at 390×844, 360×640 and 430×932 (and desktop when the layout is centred).
   - Stub `js/firebase.js` with `ctx.route('**/js/firebase.js', …)`; Firebase is not reachable from the sandbox.
   - For online modes, use a fake RTDB shared across pages through localStorage and storage events.
   - Use `serviceWorkers: 'block'`, and limit the fake to the room path so account sync does not reload the pages.
4. **Ship.** Bump `js/version.js` (`self.NB_VERSION`), commit, push, open a PR and squash-merge it.
   Then reset the work branch onto `origin/main`.
   A new script goes into both `index.html` and the `sw.js` cache list.
   New database paths need rules in `database.rules.json`, and the user must publish them.

## Language and direction

- All copy is Persian and casual-spoken: «بزن بریم»، «یه حرف»، «کلمه‌ی بعدی».
- Write numbers with `faNum()`. Use ZWNJ (‌) in compounds such as «کلمه‌ی» and «پشت‌هم».
- The page is RTL. In a flex row, the first child sits on the **right**.
  The back button sits on the **left** of the HUD (the last child), and the coins on the right.
- Letter and word tiles use `direction: rtl`. Index 0 of a word is its right-most tile.
- Insert any text from data or players with `textContent`, never `innerHTML`; use `escHtml()` if markup is unavoidable.

## Type

- Titles, banners, numbers in chips and big buttons: **Lalezar** (`font-family:'Lalezar',sans-serif; font-weight:400`).
- Letters on tiles and keys, and body text: **Vazirmatn** 800–900. In Lalezar, «ر» reads like a comma.
- Never go below 12 px. Key letters use `clamp(17px, calc(var(--kw) * .66), 26px)`.

## Look (tokens)

| Token | Value | Use |
|---|---|---|
| ink | `#4a1a06` | 2.5–4 px outlines and the solid bottom lip of every raised element |
| cream | `linear-gradient(#FFFDF4,#F0DAA5)` | default tiles, keys, cards |
| plate | `linear-gradient(#FFF8E6,#F3DCA4)` | boards and result cards |
| green | `#93EE84 → #2DAA43`, lip `#1d5e22` | right, primary action |
| yellow | `#FFEA85 → #F5A81A`, lip `#8a4b05` | present / warning |
| grey | `#A9B7C1 → #6B7D89`, lip `#3b4953` | absent |
| red | `#FF9B7E → #D9412A`, lip `#6a1a0a` | wrong |
| cyan | `#6FD6F0 → #1B86B3`, lip `#0b4a66` | secondary (hint, share, team blue) |
| orange | `#FFA14A → #E2541A` | streak, ribbon, team orange |
| background | `radial-gradient(130% 70% at 50% -5%,#2a93b5,#0f5675 35%,#073047 70%,#041c2a)` | every game screen |

- **Raised element:** border in the lip colour, `box-shadow: 0 4px 0 <lip>`, and a top gloss as a `::before` with a white fade.
  On `:active`, `translateY(3px)` and shrink the shadow.
- **Sewn-on patch:** buttons and keys get an inner `::before` dashed border (`inset:3px; border:1.6px dashed rgba(122,58,6,.5)`); on coloured buttons, white at 0.6.
- **Wool tray:** the bottom panel is a dark knit pattern on `#104862 → #062536`, with a dashed orange seam (`#F7A81B`) along its top edge.
- Put text inside a positioned `<b>` when a `::before` gloss sits on top of it, or the gloss will cover the letters.

## Shared pieces (reuse these)

From `js/daily.js` and `css/styles.css`:

- `.wg` page shell: full height, background rays, knit texture. Set `--n` and `--fix` for the tile sizing.
- `.wg-hud` with `.wg-coin`, `wgRibbonText(text)` (the orange banner) and `.wg-back`.
- `wgIcon('coin' | 'back' | 'flame' | 'check' | 'cut' | 'share')`.
- `.wg-bub` speech bubble and Nakhi images: `mascot.webp`, or `mascot-laugh.webp` on wins.
- `.wg-btn--next` (green) and `.wg-btn--share` (cyan) big patch buttons.
- `.wg-res` result block and `wgConfetti(root)` falling yarn bits.
- `.wg-streak` chip, `.hm-pick` mode cards, `.hm-choose` first screen, `.hm-opt` answer cards with `.is-ok` / `.is-bad`.
- `.nc-lobby`, `.nc-code`, `.nc-mini`, `.nc-pl`, `.nc-join` for online room lobbies and the join-by-code form.

## Patterns

- **Mode first screen:** the HUD, Nakhi asking a question, then one `.hm-pick` per way to play (solo, with friends) and an `.nc-join` code box.
- **Nakhi reacts** to every action in a bubble: one short line, at most one line wide on a 360 px phone.
- **Motion:** pop on input, flip to reveal, shake on an invalid action, a jump wave plus confetti on a win.
  Respect `prefers-reduced-motion`.
- **Repaint narrowly** (`wgPaint`, replace one node). A full `render()` restarts animations and can eat taps.
- **Keyboards** follow the phone's Persian layout: 11 equal keys per row (ض…ج / ش…گ / ظ…و چ), «پاک» at the end of row three, and a wide «ثبت» under it.
  Keep coin-spending buttons away from the letters.
- **Sizing:** compute tiles from the viewport, e.g. `--tile: clamp(30px, min(width-based, height-based), 58px)`. No page scroll on game screens.
- **Online rooms** live at their own RTDB path (`xxrooms/CODE`). Timers use `srvNow()`, the host runs the turns, and invite links are `/?xx=CODE`.

## Checklist before shipping

- [ ] Fits 360×640 and 430×932 with no overflow; names and long words are ellipsized.
- [ ] Tap targets are at least 40 px high, and buttons get a press state.
- [ ] All copy is Persian, numbers go through `faNum`, the layout is RTL-correct.
- [ ] No console errors in Playwright; the back button and the phone's back key both work.
- [ ] The version is bumped, and new scripts are in `index.html` and `sw.js`.
