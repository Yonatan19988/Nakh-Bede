# «نخ بده» design system

The game's look in one place. The project skill `.claude/skills/persian-game-ui/SKILL.md` follows this document.
The code lives in `css/styles.css`, with the shared screen pieces in `js/daily.js`.

## Principles

1. **Persian first.** The whole interface is right-to-left, in casual spoken Persian, with Persian digits.
2. **A toy you can touch.** Everything looks hand-made: thick dark-brown outlines, raised glossy tiles, sewn-on patches and wool.
3. **Nakhi is the host.** The yarn-ball mascot asks the questions, reacts to every move and celebrates wins.
4. **Readable at a glance.** Big type, clear colour meaning (green right, yellow close, grey no, red wrong) and nothing under 12 px.
5. **Fits every phone.** Game screens size themselves to the viewport and never scroll.

## Colour

| Name | Value | Meaning / use |
|---|---|---|
| Ink | `#4a1a06` | Outlines (2.5–4 px) and the solid lip under raised elements |
| Cream | `#FFFDF4 → #F0DAA5` | Default tiles, keys, cards |
| Plate | `#FFF8E6 → #F3DCA4` | Boards, result cards, sentence cards |
| Well | `#EAD09A`, inset shadow | Empty tile slots |
| Green | `#93EE84 → #2DAA43`, lip `#1d5e22` | Right answer, primary action |
| Yellow | `#FFEA85 → #F5A81A`, lip `#8a4b05` | In the word but elsewhere, warning |
| Grey | `#A9B7C1 → #6B7D89`, lip `#3b4953` | Absent letter |
| Red | `#FF9B7E → #D9412A`, lip `#6a1a0a` | Wrong answer |
| Cyan | `#6FD6F0 → #1B86B3`, lip `#0b4a66` | Secondary action, team blue |
| Orange | `#FFA14A → #E2541A` | Streak, ribbon, team orange, delete |
| Gold text | `#FFE27A`, `#FFE9B0` | Numbers and captions on dark backgrounds |
| Night | `#2a93b5 → #0f5675 → #073047 → #041c2a` | Screen background (radial from the top) |
| Tray | `#104862 → #062536` | Bottom panels (keyboard, actions) |
| Thread | `#F7A81B` | Seams, timers, focus glow |

## Type

| Role | Font | Size |
|---|---|---|
| Titles, banners, big buttons | Lalezar 400 | 20–34 px |
| Chips, counters, captions | Lalezar 400 | 15–18 px |
| Letters on tiles and keys | Vazirmatn 900 | key `clamp(17px, kw × .66, 26px)`, tile `tile × .52` |
| Body text | Vazirmatn 700–800 | 13–15 px, line-height 1.8–1.9 |

The fonts ship in `assets/fonts` (Arabic and Latin subsets).
Do not put single letters in Lalezar: its «ر» looks like a comma.

## Shape and depth

- **Raised:** `border: 3px solid <lip>; box-shadow: 0 4px 0 <lip>`, a white top gloss (`::before`, 40% high, fading), and `translateY(-3px)` for placed tiles.
- **Pressed:** `translateY(3px)` and the lip shrinks to 1 px.
- **Sewn patch:** an inner dashed line (`inset 3px`, `1.6px dashed rgba(122,58,6,.5)`), white at 0.6 on coloured buttons.
- **Well:** `#EAD09A` with `inset 0 3px 5px rgba(74,26,6,.3)`.
- **Radii:** tiles 25% of their size, keys 9–12 px, cards 20–26 px, chips fully rounded.

## Components

| Component | Class / function | Notes |
|---|---|---|
| Screen shell | `.wg` | Background rays and knit texture; `--n` (letters) and `--fix` (fixed height) drive tile sizing |
| Top bar | `.wg-hud`, `.wg-coin`, `wgRibbonText()`, `.wg-back` | Coins on the right, banner in the middle, back on the left |
| Speech bubble | `.wg-bub` | One short line from Nakhi |
| Board | `.wg-plate`, `.wg-t` (`.has .is-g .is-y .is-x .is-caret .is-ghost`) | Tiles size from the viewport |
| Keyboard | `.wg-kb`, `.wg-k` | 11 keys a row like the phone: ض…ج / ش…گ / ظ…و چ, «پاک» at the end of row three, a wide «ثبت» under it |
| Big buttons | `.wg-btn--next` (green), `.wg-btn--share` (cyan) | 58 px high |
| Result | `.wg-res`, `wgConfetti()` | Sits where the keyboard was |
| Mode choice | `.hm-choose`, `.hm-pick--solo/--duel` | The first screen of every mode |
| Answer cards | `.hm-opt` (`.is-ok`, `.is-bad`) | Two or five choices |
| Online lobby | `.nc-lobby`, `.nc-code`, `.nc-mini`, `.nc-pl`, `.nc-join` | Room code, invite, players, join box |
| Icons | `wgIcon(name)` | coin, back, flame, check, cut, share |

## Motion

| Moment | Effect |
|---|---|
| Typing | Tile pop 160 ms |
| Reveal | Flip per tile, 230 ms apart |
| Invalid | Row shake 350 ms |
| Win | Jump wave, confetti of yarn bits, Nakhi laughs and hops |
| Buttons | 60–80 ms press |

All of it is switched off under `prefers-reduced-motion`.

## Layout

- Phone first: designed at 390×844, checked at 360×640 and 430×932. Content is capped at 480 px wide on large screens.
- Safe areas: `env(safe-area-inset-top/bottom)` padding on the HUD and on bottom trays.
- Touch targets are at least 40 px high, keys at least 28 px wide, with 4 px gaps.

## Voice

Nakhi speaks casually and kindly: «وای! فقط یکی مونده…»، «ایول! پیداش کردی!»، «اِی… درستش اینه».
Short sentences, at most one line on a 360 px phone. Errors say what to do next: «جای خالی رو پر کن!».
