# Asset catalog

Every image, font and sound the game uses, and where new art goes.
Sizes are file sizes. «Used in» lists the files that reference each asset.

## Shipped art (keep these paths)

The code and the service worker load these by path, so they stay where they are.

### Mascot, logo, splash, cards

| File | What | Size | Used in |
|---|---|---|---|
| `assets/mascot.webp` | Nakhi, arms open (455×688) | 91 KB | css/styles.css, js/app.js, js/daily.js, js/nakhchin.js, js/wordrace.js, sw.js |
| `assets/mascot-laugh.webp` | Nakhi laughing, for wins | 88 KB | js/app.js, sw.js |
| `assets/logo.webp` | The «نخ بده» logo | 76 KB | index.html, js/app.js, sw.js |
| `assets/splash-full.webp` | Splash logo, complete | 139 KB | css/styles.css, js/app.js, sw.js |
| `assets/splash-base.webp` | Splash logo without its three dots | 117 KB | sw.js (not drawn since v197) |
| `assets/splash-dot-1.webp` | Splash dot 1 (thrown by Nakhi) | 8 KB | sw.js (not drawn since v197) |
| `assets/splash-dot-2.webp` | Splash dot 2 | 8 KB | sw.js (not drawn since v197) |
| `assets/splash-dot-3.webp` | Splash dot 3 | 7 KB | sw.js (not drawn since v197) |
| `assets/card-word.webp` | Word card face | 12 KB | js/app.js, sw.js |
| `assets/card-action.webp` | Action card face | 14 KB | js/app.js, sw.js |
| `assets/card-back.webp` | Card back | 21 KB | js/app.js, sw.js |

### City maps

Each city has four versions: the full board (`map-X.webp`), a light version for slow phones (`-lite`), a preview for the map picker (`-prev`) and a hero image (`-hero`).

| City | Files | Size (all four) |
|---|---|---|
| iran-cells (no preview), «از خلیج تا خزر» with stitched fabric cells, local game on portrait phones, v217 | `map-iran-cells-hero.webp`, `map-iran-cells-lite.webp`, `map-iran-cells.webp` | 4327 KB |
| iran-gc (no preview), the same map with diamond cells; online, landscape and large screens since v217 | `map-iran-gc-hero.webp`, `map-iran-gc-lite.webp`, `map-iran-gc.webp` | 3868 KB |
| 60j (unused since v213) | `map-60j-hero.webp`, `map-60j-lite.webp`, `map-60j.webp` | 3279 KB |
| ahvaz | `map-ahvaz-hero.webp`, `map-ahvaz-lite.webp`, `map-ahvaz-prev.webp`, `map-ahvaz.webp` | 3743 KB |
| bushehr | `map-bushehr-hero.webp`, `map-bushehr-lite.webp`, `map-bushehr-prev.webp`, `map-bushehr.webp` | 3416 KB |
| isfahan | `map-isfahan-hero.webp`, `map-isfahan-lite.webp`, `map-isfahan-prev.webp`, `map-isfahan.webp` | 2789 KB |
| kerman | `map-kerman-hero.webp`, `map-kerman-lite.webp`, `map-kerman-prev.webp`, `map-kerman.webp` | 3676 KB |
| kermanshah | `map-kermanshah-hero.webp`, `map-kermanshah-lite.webp`, `map-kermanshah-prev.webp`, `map-kermanshah.webp` | 2947 KB |
| mashhad | `map-mashhad-hero.webp`, `map-mashhad-lite.webp`, `map-mashhad-prev.webp`, `map-mashhad.webp` | 3252 KB |
| sanandaj | `map-sanandaj-hero.webp`, `map-sanandaj-lite.webp`, `map-sanandaj-prev.webp`, `map-sanandaj.webp` | 3104 KB |
| shiraz | `map-shiraz-hero.webp`, `map-shiraz-lite.webp`, `map-shiraz-prev.webp`, `map-shiraz.webp` | 2551 KB |
| tehran | `map-tehran-hero.webp`, `map-tehran-lite.webp`, `map-tehran-prev.webp`, `map-tehran.webp` | 3044 KB |
| yazd | `map-yazd-hero.webp`, `map-yazd-lite.webp`, `map-yazd-prev.webp`, `map-yazd.webp` | 3442 KB |

### Fonts

| File | What | Size |
|---|---|---|
| `assets/fonts/kufam-arabic.woff2` | Kufam (Arabic subset) | 36 KB |
| `assets/fonts/lalezar-arabic.woff2` | Lalezar (Arabic subset) | 51 KB |
| `assets/fonts/lalezar-latin.woff2` | Lalezar (Latin subset) | 16 KB |
| `assets/fonts/vazirmatn-arabic.woff2` | Vazirmatn (Arabic subset) | 45 KB |
| `assets/fonts/vazirmatn-latin.woff2` | Vazirmatn (Latin subset) | 34 KB |
| `assets/fonts/Vazirmatn-OFL.txt` | The licence of Vazirmatn (SIL Open Font License 1.1); stays with the font files | 4 KB |

### Music

| File | What | Size |
|---|---|---|
| `assets/music/fun.mp3` | Background music (licence in `docs/music-license.md`) | 1056 KB |

### Brand (not loaded by the game)

| File | What |
|---|---|
| `brand/README.md` | Mascot master |
| `brand/logo-full.svg` | Logo master |
| `brand/logo-mono.svg` | Logo master |
| `brand/logo-simple.svg` | Logo master |
| `brand/mascot-nakhi.png` | Mascot master |

## New Persian art: `assets/persian/`

| Folder | For | Format |
|---|---|---|
| `backgrounds/` | Full-screen backgrounds | WebP, at least 1080×2340 |
| `ornaments/` | Girih, eslimi, medallions, corners, dividers | SVG, or transparent WebP |
| `frames/` | Arches, gold rims, stitched borders | SVG or 9-slice WebP |
| `buttons/` | Button skins when CSS is not enough | Transparent WebP 1x/2x, `-pressed` variants |
| `mode-cards/` | Home carousel illustrations, one per mode | WebP 600×800 |
| `icons/` | UI icons; `icons/modes/` holds the handmade mode pictures of the local setup | SVG, 24×24 viewBox, `currentColor`; mode pictures WebP 256×256 transparent |
| `textures/` | Seamless knit, felt, paper, glaze | WebP/SVG 64–256 px |
| `effects/` | Confetti, sparkles, glows, strands | Transparent WebP/SVG or Lottie |
| `characters/` | Nakhi and other characters as cut-outs | Transparent WebP |

Add a row below for every file you put there.

| File | What | Size | Used in |
|---|---|---|---|
| `assets/persian/backgrounds/home/base-v2-c.webp` | Home background V2-C on portrait phones (852×1846; below the 1080×2340 guide, kept by the owner's decision) | 265 KB | js/app.js, sw.js |
| `assets/persian/mode-cards/card-local-saadi.webp` | «روی همین گوشی» card art: Saadi, the children and Nakhi (760×608, landscape to fit the framed card) | 122 KB | js/app.js, sw.js |
| `assets/persian/mode-cards/card-online-hafez.webp` | «آنلاین با دوستان» card art: Hafez, a far-away friend in a ring of yarn, Nakhi (760×608) | 130 KB | js/app.js, sw.js |
| `assets/persian/mode-cards/card-quick-khayyam.webp` | «بازی سریع» card art: Khayyam, the hourglass under the night sky, Nakhi (760×608) | 150 KB | js/app.js, sw.js |
| `assets/persian/mode-cards/card-nakhchin-rumi.webp` | «نخ‌چین» card art: Rumi with a basket of yarn and whirling threads, Nakhi (760×608) | 132 KB | js/app.js, js/nakhchinview.js, css/styles.css, sw.js |
| `assets/persian/mode-cards/card-homo-parvin.webp` | «کدوم درسته؟» card art: Parvin Etesami choosing between two picture cards, Nakhi B (760×608) | 116 KB | js/app.js, sw.js |
| `assets/persian/mode-cards/card-daily-ferdowsi.webp` | «حدس کلمه» card art: Ferdowsi placing the fifth tile in a row of coloured tiles, Nakhi B (760×608) | 89 KB | js/app.js, js/dailyview.js, sw.js |
| `assets/persian/characters/nakhi-b-front.webp` | Nakhi from sheet B, front view, transparent (350×412) | 50 KB | js/app.js (loading screen), js/homophones.js / css (.kd), sw.js |
| `assets/persian/characters/nakhi-emblem-512.webp` | The Nakhi emblem: Nakhi's face with «نخ بده», transparent (512×517; CL-0091, v199) | 79 KB | js/app.js (loading screen L3, login O2, end of the opening motion M2), sw.js |
| `assets/persian/characters/nakhi-head-badge-128.webp` | Nakhi's head badge beside the wordmark, transparent (128×128; CL-0091, v199) | 8 KB | js/app.js (home and setup/room/play headers, H2), sw.js |
| `assets/persian/loading/poster-default.webp` | Loading poster, the permanent one (owner's choice, from Nakh-Bede-Loading-Default-v1.png): 780×1744, WebP q50. The fixed bar of the drawing is taken out; the yarn bar and its ball are drawn by index.html. Plan of every poster: 911×2037 units; logo and figure between y 128 and y 1566, plain fabric below y 1600 for the bar (72–850 × 1696–1738, the yarn of Nakhi comes down to 72,1716), spare fabric above y 128 and below y 1745. Occasion posters: `NB_POSTERS` in index.html | 199 KB | index.html, sw.js |
| `assets/persian/intro/curtain-left-closed.webp` | Not used since v230 (the loading poster replaced the opening motion): left knitted curtain, closed (753×2089, WebP q82; CL-0078) | 330 KB | — (was: js/app.js; stored by sw.js the first time it is used) |
| `assets/persian/intro/curtain-right-closed.webp` | Not used since v230 (the loading poster replaced the opening motion): right curtain, closed (753×2089) | 316 KB | — |
| `assets/persian/intro/curtain-left-open.webp` | Not used since v230 (the loading poster replaced the opening motion): left curtain tied back with its tassel (724×2172) | 211 KB | — |
| `assets/persian/intro/curtain-right-open.webp` | Not used since v230 (the loading poster replaced the opening motion): right curtain tied back (724×2172) | 187 KB | — |
| (inline in `css/styles.css`, `.io-pre .l` / `.io-pre .r`) | Opening motion: blurred stand-in for the closed curtains while they load (two 48×133 WebP q45 data URIs made from the closed curtains; v198) | 3.4 + 3.3 KB (9.2 KB CSS, 7.0 KB gzip) | css/styles.css, js/app.js (`introPre`) |
| `assets/persian/icons/modes/general.webp` | Local setup mode picture, «کلمه‌های عمومی»: a red felt die with stitched dots and an embroidered flower, transparent (256×256, shown at 64px; CL-0128, v204) | 19 KB | js/app.js (`MODE_ART`, local setup step 2 on portrait phones), sw.js |
| `assets/persian/icons/modes/proverbs.webp` | Local setup mode picture, «ضرب‌المثل‌ها»: a rolled paper scroll with a felt ribbon and a wax seal, transparent (256×256, shown at 64px; CL-0128, v204) | 17 KB | js/app.js (`MODE_ART`, local setup step 2 on portrait phones), sw.js |
| `assets/persian/icons/modes/idioms.webp` | Local setup mode picture, «کنایه‌ها و اصطلاحات»: two stitched felt speech bubbles, transparent (256×256, shown at 64px; CL-0128, v204) | 17 KB | js/app.js (`MODE_ART`, local setup step 2 on portrait phones), sw.js |
| `assets/persian/icons/modes/food.webp` | Local setup mode picture, «غذاهای ایرانی»: a hammered copper pot of stew with its lid, transparent (256×256, shown at 64px; CL-0128, v204) | 18 KB | js/app.js (`MODE_ART`, local setup step 2 on portrait phones), sw.js |
| `assets/persian/icons/modes/places.webp` | Local setup mode picture, «شهرها و جاهای ایران»: a Persepolis double-bull column capital in stone, transparent (256×256, shown at 64px; CL-0128, v204) | 18 KB | js/app.js (`MODE_ART`, local setup step 2 on portrait phones), sw.js |
| `assets/persian/icons/modes/figures.webp` | Local setup mode picture, «شاعران، دانشمندان و قهرمانان»: embroidered books and a painted pen, transparent (256×256, shown at 64px; CL-0128, v204) | 21 KB | js/app.js (`MODE_ART`, local setup step 2 on portrait phones), sw.js |
| `assets/persian/icons/modes/movies.webp` | Local setup mode picture, «فیلم، سریال و کارتون»: a wooden clapperboard, transparent (256×256, shown at 64px; CL-0128, v204) | 17 KB | js/app.js (`MODE_ART`, local setup step 2 on portrait phones), sw.js |
| `assets/persian/icons/modes/sports.webp` | Local setup mode picture, «ورزش و ورزشکاران»: a crocheted football, transparent (256×256, shown at 64px; CL-0128, v204) | 20 KB | js/app.js (`MODE_ART`, local setup step 2 on portrait phones), sw.js |
| `assets/persian/icons/modes/animals.webp` | Local setup mode picture, «حیوانات»: a fabric lion face with a round mane, transparent (256×256, shown at 64px; CL-0128, v204) | 20 KB | js/app.js (`MODE_ART`, local setup step 2 on portrait phones), sw.js |
| `assets/persian/icons/modes/nowruz.webp` | Local setup mode picture, «نوروز»: sabzeh in a painted bowl with a red ribbon, transparent (256×256, shown at 64px; CL-0128, v204) | 24 KB | js/app.js (`MODE_ART`, local setup step 2 on portrait phones), sw.js |
| `assets/persian/icons/modes/yalda.webp` | Local setup mode picture, «شب یلدا»: a pomegranate and a slice of watermelon, transparent (256×256, shown at 64px; CL-0128, v204) | 21 KB | js/app.js (`MODE_ART`, local setup step 2 on portrait phones), sw.js |
| `assets/persian/icons/modes/kids.webp` | Local setup mode picture, «کودکانه»: a knitted teddy bear with a bow, transparent (256×256, shown at 64px; CL-0128, v204) | 21 KB | js/app.js (`MODE_ART`, local setup step 2 on portrait phones), sw.js |
| `assets/persian/icons/modes/random.webp` | Local setup mode picture, «تصادفی»: a cloth draw bag with three tokens, transparent (256×256, shown at 64px; CL-0128, v204) | 22 KB | js/app.js (`MODE_ART`, local setup steps 2 and 3 on portrait phones), sw.js |
| `assets/persian/icons/modes/more.webp` | Local setup mode picture, «مودهای بیشتر»: a painted wooden chest, transparent (256×256, shown at 64px; CL-0128, v204) | 21 KB | js/app.js (`MODE_ART`, local setup steps 2 and 3 on portrait phones), sw.js |
| `assets/persian/scenes/bg-c.webp` | Local game scene «طاق فیروزه‌ای», background: a tiled turquoise arch with painted flowers, no text or logo (1290×2796); CL-0138, v206 | 285 KB | css/styles.css (`.sk-c`, portrait phones), sw.js |
| `assets/persian/scenes/card-c.webp` | Local game scene «طاق فیروزه‌ای», the empty word card, cream with a gold edge and a small flower at each side, transparent (1200×800); CL-0138, v206 | 73 KB | css/styles.css (`.sk-c`, portrait phones), sw.js |
| `assets/persian/scenes/card-c1.webp` | The same word card, lower: one line of text; same width, corners, flowers and paper, only the side curve is redrawn (1200×502); CL-0146, v208 | 38 KB | css/styles.css (`.wv`, portrait phones), js/app.js (preload), sw.js |
| `assets/persian/scenes/card-c2.webp` | The same word card, two lines of text (1200×657); CL-0146, v208 | 46 KB | css/styles.css (`.wv`, portrait phones), js/app.js (preload), sw.js |
| `assets/persian/scenes/btn-c-ok.webp` | Local game scene «طاق فیروزه‌ای», the green ✓ button, transparent (480×480); CL-0138, v206 | 40 KB | css/styles.css (`.sk-c`, portrait phones), sw.js |
| `assets/persian/scenes/btn-c-no.webp` | Local game scene «طاق فیروزه‌ای», the red ✕ button, transparent (480×480); CL-0138, v206 | 39 KB | css/styles.css (`.sk-c`, portrait phones), sw.js |
| `assets/persian/scenes/orn.webp` | Local game scene «طاق فیروزه‌ای», the ornament on the left of the clock, mirrored in CSS for the right, transparent (200×220); CL-0138, v206 | 10 KB | css/styles.css (`.sk-c`, portrait phones), sw.js |
| `assets/persian/textures/kilim-band.webp` | Kilim strip with stepped diamonds, woven stitch by stitch (1440×192); made for this game by a script, no outside picture; CL-0155, v211 | 66 KB | css/styles.css (`.tc`, the turn-result card on portrait phones), sw.js |
| `assets/persian/textures/kilim-rug.webp` | Kilim rug with a border and the same diamonds (1440×768); made for this game by a script, no outside picture; CL-0155, v211 | 249 KB | css/styles.css (`.tc`, the turn-result card on portrait phones), sw.js |
| `assets/persian/textures/linen.webp` | Fine linen, grey, for multiply blending (192×192, seamless); made for this game by a script, no outside picture; CL-0155, v211 | 3 KB | css/styles.css (`.tc`, the turn-result card on portrait phones), sw.js |
| `assets/persian/textures/paper.webp` | Cream aged paper (512×512, seamless); made for this game by a script, no outside picture; CL-0155, v211 | 4 KB | css/styles.css (`.tc`, the turn-result card on portrait phones), sw.js |
| `assets/persian/icons/pawns/knit-01.webp` | Knitted pawn of team 1 on the Iran map, coral, with an empty circle for the number, transparent (184×245); art approved in CL-0185, v216 | 16 KB | js/mapview.js (local game, portrait phones), sw.js |
| `assets/persian/icons/pawns/knit-02.webp` | Knitted pawn of team 2 on the Iran map, turquoise, with an empty circle for the number, transparent (184×245); art approved in CL-0185, v216 | 16 KB | js/mapview.js (local game, portrait phones), sw.js |
| `assets/persian/icons/pawns/knit-03.webp` | Knitted pawn of team 3 on the Iran map, yellow, with an empty circle for the number, transparent (184×245); art approved in CL-0185, v216 | 17 KB | js/mapview.js (local game, portrait phones), sw.js |
| `assets/persian/icons/pawns/knit-04.webp` | Knitted pawn of team 4 on the Iran map, blue-violet, with an empty circle for the number, transparent (184×245); art approved in CL-0185, v216 | 16 KB | js/mapview.js (local game, portrait phones), sw.js |
| `assets/persian/icons/pawns/knit-05.webp` | Knitted pawn of team 5 on the Iran map, pink, with an empty circle for the number, transparent (184×245); art approved in CL-0185, v216 | 17 KB | js/mapview.js (local game, portrait phones), sw.js |
| `assets/persian/icons/pawns/knit-06.webp` | Knitted pawn of team 6 on the Iran map, blue, with an empty circle for the number, transparent (184×245); art approved in CL-0185, v216 | 17 KB | js/mapview.js (local game, portrait phones), sw.js |
| `assets/persian/icons/pawns/knit-07.webp` | Knitted pawn of team 7 on the Iran map, green, with an empty circle for the number, transparent (184×245); art approved in CL-0185, v216 | 17 KB | js/mapview.js (local game, portrait phones), sw.js |
| `assets/persian/icons/pawns/knit-08.webp` | Knitted pawn of team 8 on the Iran map, orange, with an empty circle for the number, transparent (184×245); art approved in CL-0185, v216 | 17 KB | js/mapview.js (local game, portrait phones), sw.js |
| `assets/persian/icons/pawns/knit-09.webp` | Knitted pawn of team 9 on the Iran map, lilac, with an empty circle for the number, transparent (184×245); art approved in CL-0185, v216 | 17 KB | js/mapview.js (local game, portrait phones), sw.js |
| `assets/persian/icons/pawns/knit-10.webp` | Knitted pawn of team 10 on the Iran map, mint with a dark stripe, with an empty circle for the number, transparent (184×245); art approved in CL-0185, v216 | 17 KB | js/mapview.js (local game, portrait phones), sw.js |
| `assets/persian/icons/pawns/cloth-normal.webp` | Plain cream cloth with turquoise stitching, laid under pawns on a normal cell of the Iran map; design 2 approved in message 95, v217 | 12 KB | css/styles.css, js/mapview.js, sw.js |
| `assets/persian/icons/pawns/cloth-special.webp` | The same in gold, for the 14 special cells, v217 | 13 KB | css/styles.css, js/mapview.js, sw.js |

### The page of the teams and players (local game, portrait phones)

All cut from the owner's picture of the approved page (CL-0211); the ten cushions are one picture in ten colours.

| File | What | Size | Used in |
|---|---|---|---|
| `assets/persian/teams/corner-left.webp` | Leaves and lamp, bottom left, CL-0211, v219 (300×310) | 10 KB | js/teamsview.js, css/styles.css, sw.js |
| `assets/persian/teams/corner-right.webp` | Leaves, bottom right, CL-0211, v219 (179×360) | 8 KB | js/teamsview.js, css/styles.css, sw.js |
| `assets/persian/teams/corner-top.webp` | Arches, lamps and leaves over the page, faded into the night, CL-0211, v219 (899×470) | 34 KB | js/teamsview.js, css/styles.css, sw.js |
| `assets/persian/teams/cushion-01.webp` | Cushion of a player in the colour of team 1 (TEAM_COLORS), CL-0211, v219 (300×300) | 26 KB | js/teamsview.js, sw.js |
| `assets/persian/teams/cushion-02.webp` | Cushion of a player in the colour of team 2 (TEAM_COLORS), CL-0211, v219 (300×300) | 27 KB | js/teamsview.js, sw.js |
| `assets/persian/teams/cushion-03.webp` | Cushion of a player in the colour of team 3 (TEAM_COLORS), CL-0211, v219 (300×300) | 27 KB | js/teamsview.js, sw.js |
| `assets/persian/teams/cushion-04.webp` | Cushion of a player in the colour of team 4 (TEAM_COLORS), CL-0211, v219 (300×300) | 27 KB | js/teamsview.js, sw.js |
| `assets/persian/teams/cushion-05.webp` | Cushion of a player in the colour of team 5 (TEAM_COLORS), CL-0211, v219 (300×300) | 26 KB | js/teamsview.js, sw.js |
| `assets/persian/teams/cushion-06.webp` | Cushion of a player in the colour of team 6 (TEAM_COLORS), CL-0211, v219 (300×300) | 27 KB | js/teamsview.js, sw.js |
| `assets/persian/teams/cushion-07.webp` | Cushion of a player in the colour of team 7 (TEAM_COLORS), CL-0211, v219 (300×300) | 26 KB | js/teamsview.js, sw.js |
| `assets/persian/teams/cushion-08.webp` | Cushion of a player in the colour of team 8 (TEAM_COLORS), CL-0211, v219 (300×300) | 26 KB | js/teamsview.js, sw.js |
| `assets/persian/teams/cushion-09.webp` | Cushion of a player in the colour of team 9 (TEAM_COLORS), CL-0211, v219 (300×300) | 26 KB | js/teamsview.js, sw.js |
| `assets/persian/teams/cushion-10.webp` | Cushion of a player in the colour of team 10 (TEAM_COLORS), CL-0211, v219 (300×300) | 27 KB | js/teamsview.js, sw.js |
| `assets/persian/teams/pool.webp` | Pool of the courtyard, without water light (that is drawn in CSS), CL-0211, v219 (856×700) | 147 KB | js/teamsview.js, css/styles.css, sw.js |

### The page of the modes and the board (local game, portrait phones)

| File | What | Size | Used in |
|---|---|---|---|
| `assets/persian/setup/cloth.webp` | Teal linen, the ground of the page; cut from the owner's picture, CL-0215, v218 (420×420) | 45 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/rope.webp` | Gold rope between the two halves, CL-0215, v218 (392×15) | 4 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/star.webp` | Diamond knot in the middle of the rope, CL-0215, v218 (52×58) | 2 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/corner-1.webp` | Flower corner, upper half, left, CL-0215, v218 (280×214) | 20 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/corner-2.webp` | Flower corner, upper half, right, CL-0215, v218 (281×224) | 26 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/corner-3.webp` | Flower corner, lower half, top left, CL-0215, v218 (200×210) | 17 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/corner-4.webp` | Flower corner, lower half, top right, CL-0215, v218 (196×210) | 17 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/corner-5.webp` | Flower corner, lower half, bottom left, CL-0215, v218 (165×227) | 16 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/corner-6.webp` | Flower corner, lower half, bottom right, CL-0215, v218 (161×232) | 16 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/btn-menu.webp` | Cream button behind the three lines, CL-0215, v218 (116×108) | 6 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/btn-back.webp` | Cream button with the back arrow, CL-0215, v218 (116×108) | 6 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/arrow-left.webp` | Next board, CL-0215, v218 (90×90) | 4 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/arrow-right.webp` | Previous board, CL-0215, v218 (90×90) | 4 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/btn-start.webp` | Gold fabric of «شروع بازی», CL-0215, v218 (730×178) | 59 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/map-frame.webp` | Gold frame of the board picture with its name plate, CL-0215, v218 (780×538) | 45 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/tick.webp` | Tick of a chosen mode, CL-0215, v218 (85×84) | 4 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/card-side-cream.webp` | Side card, CL-0215, v218 (259×467) | 59 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/card-side-teal.webp` | Side card, chosen, CL-0215, v218 (259×467) | 55 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/card-mid-cream.webp` | Middle card, CL-0215, v218 (335×545) | 87 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/card-mid-teal.webp` | Middle card, chosen, CL-0215, v218 (335×545) | 80 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/card-tall-cream.webp` | Middle card with a taller plate, for the longest name on small phones, CL-0215, v218 (335×545) | 93 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/card-tall-teal.webp` | The same, chosen, CL-0215, v218 (335×545) | 88 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/mode-general.webp` | Dice on a cushion, «عمومی», CL-0215, v218 (299×369) | 31 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/mode-food.webp` | Copper pot, «غذای ایرانی», CL-0215, v218 (236×324) | 33 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/mode-proverbs.webp` | Scroll, «ضرب‌المثل‌ها», CL-0215, v218 (236×324) | 25 KB | js/setupview.js, css/styles.css, sw.js |
| `assets/persian/setup/maps/ahvaz.webp` | Board ahvaz: a crop of its own full map, without its writing, v218 (1116×702) | 62 KB | js/setupview.js, sw.js |
| `assets/persian/setup/maps/bushehr.webp` | Board bushehr: a crop of its own full map, without its writing, v218 (1116×702) | 88 KB | js/setupview.js, sw.js |
| `assets/persian/setup/maps/iran.webp` | Poster «از خلیج تا خزر» of the owner's picture, v218 (744×468) | 178 KB | js/setupview.js, sw.js |
| `assets/persian/setup/maps/isfahan.webp` | Board isfahan: a crop of its own full map, without its writing, v218 (1116×702) | 92 KB | js/setupview.js, sw.js |
| `assets/persian/setup/maps/kerman.webp` | Board kerman: a crop of its own full map, without its writing, v218 (1116×702) | 75 KB | js/setupview.js, sw.js |
| `assets/persian/setup/maps/kermanshah.webp` | Board kermanshah: a crop of its own full map, without its writing, v218 (1116×702) | 27 KB | js/setupview.js, sw.js |
| `assets/persian/setup/maps/mashhad.webp` | Board mashhad: a crop of its own full map, without its writing, v218 (1116×702) | 100 KB | js/setupview.js, sw.js |
| `assets/persian/setup/maps/sanandaj.webp` | Board sanandaj: a crop of its own full map, without its writing, v218 (1116×702) | 81 KB | js/setupview.js, sw.js |
| `assets/persian/setup/maps/shiraz.webp` | Board shiraz: a crop of its own full map, without its writing, v218 (1116×702) | 39 KB | js/setupview.js, sw.js |
| `assets/persian/setup/maps/tehran.webp` | Board tehran: a crop of its own full map, without its writing, v218 (1116×702) | 60 KB | js/setupview.js, sw.js |
| `assets/persian/setup/maps/yazd.webp` | Board yazd: a crop of its own full map, without its writing, v218 (1116×702) | 100 KB | js/setupview.js, sw.js |
| `assets/persian/shop/ui/add.webp` | Shop page, piece «add», CL-0225, v220 (191×101) | 11 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/back.webp` | Shop page, piece «back», CL-0225, v220 (82×78) | 3 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/bag.webp` | Shop page, piece «bag», CL-0225, v220 (224×104) | 11 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/card.webp` | Shop page, piece «card», CL-0225, v220 (297×323) | 45 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/cat.webp` | Shop page, piece «cat», CL-0225, v220 (281×211) | 30 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/coin.webp` | Shop page, piece «coin», CL-0225, v220 (38×32) | 1 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/coin2.webp` | Shop page, piece «coin2», CL-0225, v220 (47×45) | 2 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/cream.webp` | Shop page, piece «cream», CL-0225, v220 (240×240) | 16 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/crown.webp` | Shop page, piece «crown», CL-0225, v220 (241×178) | 25 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/fl-shop-l.webp` | Shop page, piece «fl-shop-l», CL-0225, v220 (118×148) | 10 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/fl-shop-r.webp` | Shop page, piece «fl-shop-r», CL-0225, v220 (118×148) | 10 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/gold.webp` | Shop page, piece «gold», CL-0225, v220 (169×59) | 6 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/input.webp` | Shop page, piece «input», CL-0225, v220 (411×101) | 18 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/peacock.webp` | Shop page, piece «peacock», CL-0225, v220 (260×200) | 31 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/shop-hero.webp` | Shop page, piece «shop-hero», CL-0225, v220 (627×400) | 114 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/sp-l.webp` | Shop page, piece «sp-l», CL-0225, v220 (65×40) | 2 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/sp-r.webp` | Shop page, piece «sp-r», CL-0225, v220 (64×40) | 2 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/sun.webp` | Shop page, piece «sun», CL-0225, v220 (266×205) | 31 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/tab0.webp` | Shop page, piece «tab0», CL-0225, v220 (136×57) | 4 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/tab1.webp` | Shop page, piece «tab1», CL-0225, v220 (140×68) | 6 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/tabbar.webp` | Shop page, piece «tabbar», CL-0225, v220 (624×109) | 28 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/ui/teal.webp` | Shop page, piece «teal», CL-0225, v220 (360×360) | 40 KB | js/shopview.js, css/styles.css, sw.js |
| `assets/persian/shop/pack-1.webp` | Word mode «سازهای ایرانی», CL-0225, v220 (248×248) | 9 KB | js/shopdata.js |
| `assets/persian/shop/pack-2.webp` | Word mode «ریتم بندر», CL-0225, v220 (248×248) | 11 KB | js/shopdata.js |
| `assets/persian/shop/pack-3.webp` | Word mode «نانوایی محل», CL-0225, v220 (248×248) | 10 KB | js/shopdata.js |
| `assets/persian/shop/pack-4.webp` | Word mode «شیرینی‌فروشی», CL-0225, v220 (248×248) | 10 KB | js/shopdata.js |
| `assets/persian/shop/pack-5.webp` | Word mode «عطاری», CL-0225, v220 (248×248) | 10 KB | js/shopdata.js |
| `assets/persian/shop/pack-6.webp` | Word mode «چای و نبات», CL-0225, v220 (248×248) | 11 KB | js/shopdata.js |
| `assets/persian/shop/pack-7.webp` | Word mode «بازار قدیمی», CL-0225, v220 (248×248) | 9 KB | js/shopdata.js |
| `assets/persian/shop/pack-8.webp` | Word mode «قالی‌بافی», CL-0225, v220 (248×248) | 9 KB | js/shopdata.js |
| `assets/persian/shop/pack-9.webp` | Word mode «صنایع دستی», CL-0225, v220 (248×248) | 9 KB | js/shopdata.js |
| `assets/persian/shop/pack-10.webp` | Word mode «خانه‌ی مادربزرگ», CL-0225, v220 (248×248) | 8 KB | js/shopdata.js |
| `assets/persian/shop/pack-11.webp` | Word mode «کوچه‌بازی», CL-0225, v220 (248×248) | 9 KB | js/shopdata.js |
| `assets/persian/shop/pack-12.webp` | Word mode «زنگ تفریح», CL-0225, v220 (248×248) | 10 KB | js/shopdata.js |
| `assets/persian/shop/pack-13.webp` | Word mode «قصه‌های شاهنامه», CL-0225, v220 (248×248) | 9 KB | js/shopdata.js |
| `assets/persian/shop/pack-14.webp` | Word mode «قصه‌های کودکی», CL-0225, v220 (248×248) | 10 KB | js/shopdata.js |
| `assets/persian/shop/pack-15.webp` | Word mode «دورهمی فامیل», CL-0225, v220 (248×248) | 12 KB | js/shopdata.js |
| `assets/persian/shop/pack-16.webp` | Word mode «عروسی ایرانی», CL-0225, v220 (248×248) | 10 KB | js/shopdata.js |
| `assets/persian/shop/pack-17.webp` | Word mode «سفره‌ی صبحانه», CL-0225, v220 (248×248) | 9 KB | js/shopdata.js |
| `assets/persian/shop/pack-18.webp` | Word mode «باغ ایرانی», CL-0225, v220 (248×248) | 11 KB | js/shopdata.js |
| `assets/persian/shop/pack-19.webp` | Word mode «معماری ایران», CL-0225, v220 (248×248) | 11 KB | js/shopdata.js |
| `assets/persian/shop/pack-20.webp` | Word mode «دریای جنوب», CL-0225, v220 (248×248) | 10 KB | js/shopdata.js |
| `assets/persian/shop/pack-21.webp` | Word mode «شالیزار», CL-0225, v220 (248×248) | 10 KB | js/shopdata.js |
| `assets/persian/shop/pack-22.webp` | Word mode «کویرگردی», CL-0225, v220 (248×248) | 9 KB | js/shopdata.js |
| `assets/persian/shop/pack-23.webp` | Word mode «زندگی عشایری», CL-0225, v220 (248×248) | 9 KB | js/shopdata.js |
| `assets/persian/shop/pack-24.webp` | Word mode «آجیل‌فروشی», CL-0225, v220 (248×248) | 10 KB | js/shopdata.js |
| `assets/persian/shop/pack-25.webp` | Word mode «ترشی و شور», CL-0225, v220 (248×248) | 11 KB | js/shopdata.js |
| `assets/persian/shop/pack-26.webp` | Word mode «گل‌های باغچه», CL-0225, v220 (248×248) | 9 KB | js/shopdata.js |
| `assets/persian/shop/pack-27.webp` | Word mode «مشاغل قدیمی», CL-0225, v220 (248×248) | 8 KB | js/shopdata.js |
| `assets/persian/shop/pack-28.webp` | Word mode «چمدان سوغات», CL-0225, v220 (248×248) | 10 KB | js/shopdata.js |
| `assets/persian/shop/pack-29.webp` | Word mode «خوشنویسی», CL-0225, v220 (248×248) | 10 KB | js/shopdata.js |
| `assets/persian/shop/pack-30.webp` | Word mode «چهارشنبه‌سوری», CL-0225, v220 (248×248) | 9 KB | js/shopdata.js |
| `assets/persian/shop/pack-31.webp` | Word mode «سیزده‌بدر», CL-0225, v220 (248×248) | 11 KB | js/shopdata.js |
| `assets/persian/shop/pack-32.webp` | Word mode «دهه‌ی شصت و هفتاد», CL-0225, v220 (248×248) | 10 KB | js/shopdata.js |
| `assets/persian/shop/avatar-1.webp` | Avatar «پیروز», CL-0225, v220 (272×261) | 25 KB | js/shopdata.js |
| `assets/persian/shop/avatar-2.webp` | Avatar «آهوی دشت», CL-0225, v220 (256×298) | 19 KB | js/shopdata.js |
| `assets/persian/shop/avatar-3.webp` | Avatar «هدهد», CL-0225, v220 (269×301) | 21 KB | js/shopdata.js |
| `assets/persian/shop/avatar-4.webp` | Avatar «فک خزری», CL-0225, v220 (303×222) | 18 KB | js/shopdata.js |
| `assets/persian/shop/avatar-5.webp` | Avatar «انار خندان», CL-0225, v220 (296×263) | 23 KB | js/shopdata.js |
| `assets/persian/shop/avatar-6.webp` | Avatar «سنبل هفت‌سین», CL-0225, v220 (242×309) | 22 KB | js/shopdata.js |
| `assets/persian/shop/avatar-7.webp` | Avatar «گل زعفران», CL-0225, v220 (297×265) | 24 KB | js/shopdata.js |
| `assets/persian/shop/avatar-8.webp` | Avatar «ماهی گلی», CL-0225, v220 (290×243) | 22 KB | js/shopdata.js |
| `assets/persian/shop/avatar-9.webp` | Avatar «سماور برنجی», CL-0225, v220 (252×287) | 20 KB | js/shopdata.js |
| `assets/persian/shop/avatar-10.webp` | Avatar «چای لب‌سوز», CL-0225, v220 (266×258) | 18 KB | js/shopdata.js |
| `assets/persian/shop/avatar-11.webp` | Avatar «گلدان مینا», CL-0225, v220 (213×276) | 19 KB | js/shopdata.js |
| `assets/persian/shop/avatar-12.webp` | Avatar «تار دلنواز», CL-0225, v220 (292×284) | 17 KB | js/shopdata.js |
| `assets/persian/shop/avatar-13.webp` | Avatar «لنج بادبانی», CL-0225, v220 (291×288) | 26 KB | js/shopdata.js |
| `assets/persian/shop/avatar-14.webp` | Avatar «بادگیر کویری», CL-0225, v220 (250×280) | 20 KB | js/shopdata.js |
| `assets/persian/shop/avatar-15.webp` | Avatar «عروسک محلی», CL-0225, v220 (274×296) | 26 KB | js/shopdata.js |
| `assets/persian/shop/avatar-16.webp` | Avatar «قله‌ی دماوند», CL-0225, v220 (309×263) | 26 KB | js/shopdata.js |
| `assets/persian/shop/frame-1.webp` | Avatar frame «خاتم شیراز», CL-0225, v220 (260×260) | 12 KB | js/shopdata.js |
| `assets/persian/shop/frame-2.webp` | Avatar frame «مینای لاجورد», CL-0225, v220 (260×260) | 16 KB | js/shopdata.js |
| `assets/persian/shop/frame-3.webp` | Avatar frame «بته‌جقه», CL-0225, v220 (260×260) | 14 KB | js/shopdata.js |
| `assets/persian/shop/frame-4.webp` | Avatar frame «شمسه‌ی طلایی», CL-0225, v220 (260×260) | 18 KB | js/shopdata.js |
| `assets/persian/shop/frame-5.webp` | Avatar frame «گلیم قشقایی», CL-0225, v220 (260×260) | 24 KB | js/shopdata.js |
| `assets/persian/shop/frame-6.webp` | Avatar frame «سفال لالجین», CL-0225, v220 (260×260) | 15 KB | js/shopdata.js |
| `assets/persian/shop/frame-7.webp` | Avatar frame «ترمه‌ی یزد», CL-0225, v220 (260×260) | 16 KB | js/shopdata.js |
| `assets/persian/shop/frame-8.webp` | Avatar frame «آینه‌کاری», CL-0225, v220 (260×260) | 15 KB | js/shopdata.js |
| `assets/persian/shop/frame-9.webp` | Avatar frame «کاشی معرق», CL-0225, v220 (260×260) | 13 KB | js/shopdata.js |
| `assets/persian/shop/frame-10.webp` | Avatar frame «پته‌ی کرمان», CL-0225, v220 (260×260) | 16 KB | js/shopdata.js |
| `assets/persian/shop/frame-11.webp` | Avatar frame «گل و مرغ», CL-0225, v220 (260×260) | 15 KB | js/shopdata.js |
| `assets/persian/shop/frame-12.webp` | Avatar frame «ارسی رنگین», CL-0225, v220 (260×260) | 13 KB | js/shopdata.js |
| `assets/persian/shop/frame-13.webp` | Avatar frame «سوزن‌دوزی بلوچ», CL-0225, v220 (260×260) | 15 KB | js/shopdata.js |
| `assets/persian/shop/frame-14.webp` | Avatar frame «مروارید جنوب», CL-0225, v220 (260×260) | 18 KB | js/shopdata.js |
| `assets/persian/shop/frame-15.webp` | Avatar frame «چوب گردو», CL-0225, v220 (260×260) | 13 KB | js/shopdata.js |
| `assets/persian/shop/frame-16.webp` | Avatar frame «مس زنجان», CL-0225, v220 (260×260) | 17 KB | js/shopdata.js |
| `assets/persian/shop/frame-17.webp` | Avatar frame «ملیله‌ی سیمین», CL-0225, v220 (260×260) | 33 KB | js/shopdata.js |
| `assets/persian/shop/frame-18.webp` | Avatar frame «زیلوی میبد», CL-0225, v220 (260×260) | 23 KB | js/shopdata.js |
| `assets/persian/shop/frame-19.webp` | Avatar frame «موج کردستان», CL-0225, v220 (260×260) | 17 KB | js/shopdata.js |
| `assets/persian/shop/frame-20.webp` | Avatar frame «فیروزه‌کوب», CL-0225, v220 (260×260) | 17 KB | js/shopdata.js |
| `assets/persian/shop/frame-21.webp` | Avatar frame «قالی تبریز», CL-0225, v220 (260×260) | 14 KB | js/shopdata.js |
| `assets/persian/shop/frame-22.webp` | Avatar frame «ساقه‌ی گندم», CL-0225, v220 (260×260) | 24 KB | js/shopdata.js |
| `assets/persian/shop/frame-23.webp` | Avatar frame «نقش سرو», CL-0225, v220 (260×260) | 17 KB | js/shopdata.js |
| `assets/persian/shop/frame-24.webp` | Avatar frame «صدف خلیج», CL-0225, v220 (260×260) | 17 KB | js/shopdata.js |
| `assets/persian/shop/frame-25.webp` | Avatar frame «رودوزی رشتی», CL-0225, v220 (260×260) | 15 KB | js/shopdata.js |
| `assets/persian/shop/frame-26.webp` | Avatar frame «زعفران و زر», CL-0225, v220 (260×260) | 23 KB | js/shopdata.js |
| `assets/persian/shop/frame-27.webp` | Avatar frame «گل انار», CL-0225, v220 (260×260) | 17 KB | js/shopdata.js |
| `assets/persian/shop/frame-28.webp` | Avatar frame «تذهیب نیلی», CL-0225, v220 (260×260) | 19 KB | js/shopdata.js |
| `assets/persian/shop/frame-29.webp` | Avatar frame «چاپ قلمکار», CL-0225, v220 (260×260) | 17 KB | js/shopdata.js |
| `assets/persian/shop/frame-30.webp` | Avatar frame «نقش لوزی», CL-0225, v220 (260×260) | 16 KB | js/shopdata.js |
| `assets/persian/shop/frame-31.webp` | Avatar frame «زردوزی», CL-0225, v220 (260×260) | 15 KB | js/shopdata.js |
| `assets/persian/shop/frame-32.webp` | Avatar frame «لاله‌ی واژگون», CL-0225, v220 (260×260) | 18 KB | js/shopdata.js |
| `assets/persian/shop/party-1.webp` | Celebration, still picture of «دانه‌های انار», CL-0225, v220 (252×252) | 17 KB | js/shopdata.js |
| `assets/persian/shop/party-2.webp` | Celebration, still picture of «شکوفه‌ی بادام», CL-0225, v220 (252×252) | 24 KB | js/shopdata.js |
| `assets/persian/shop/party-3.webp` | Celebration, still picture of «برگ چنار», CL-0225, v220 (252×252) | 28 KB | js/shopdata.js |
| `assets/persian/shop/party-4.webp` | Celebration, still picture of «ستاره‌های کویر», CL-0225, v220 (252×252) | 20 KB | js/shopdata.js |
| `assets/persian/shop/party-5.webp` | Celebration, still picture of «پر سیمرغ», CL-0225, v220 (252×252) | 24 KB | js/shopdata.js |
| `assets/persian/shop/party-6.webp` | Celebration, still picture of «نقل عروسی», CL-0225, v220 (252×252) | 21 KB | js/shopdata.js |
| `assets/persian/shop/party-7.webp` | Celebration, still picture of «باران گلاب», CL-0225, v220 (252×252) | 17 KB | js/shopdata.js |
| `assets/persian/shop/party-8.webp` | Celebration, still picture of «پولک‌های بندر», CL-0225, v220 (252×252) | 17 KB | js/shopdata.js |
| `assets/persian/shop/party-9.webp` | Celebration, still picture of «سنبل بنفش», CL-0225, v220 (252×252) | 25 KB | js/shopdata.js |
| `assets/persian/shop/party-10.webp` | Celebration, still picture of «بهارنارنج», CL-0225, v220 (252×252) | 22 KB | js/shopdata.js |
| `assets/persian/shop/party-11.webp` | Celebration, still picture of «برگ زیتون», CL-0225, v220 (252×252) | 21 KB | js/shopdata.js |
| `assets/persian/shop/party-12.webp` | Celebration, still picture of «جرقه‌ی مسگری», CL-0225, v220 (252×252) | 17 KB | js/shopdata.js |
| `assets/persian/shop/party-13.webp` | Celebration, still picture of «پر طاووس», CL-0225, v220 (252×252) | 35 KB | js/shopdata.js |
| `assets/persian/shop/party-14.webp` | Celebration, still picture of «برف البرز», CL-0225, v220 (252×252) | 30 KB | js/shopdata.js |
| `assets/persian/shop/party-15.webp` | Celebration, still picture of «قطره‌های خزر», CL-0225, v220 (252×252) | 19 KB | js/shopdata.js |
| `assets/persian/shop/party-16.webp` | Celebration, still picture of «کاشی‌ریزه», CL-0225, v220 (252×252) | 18 KB | js/shopdata.js |
| `assets/persian/shop/party-17.webp` | Celebration, still picture of «زرشک سرخ», CL-0225, v220 (252×252) | 18 KB | js/shopdata.js |
| `assets/persian/shop/party-18.webp` | Celebration, still picture of «گلبرگ زعفران», CL-0225, v220 (252×252) | 19 KB | js/shopdata.js |
| `assets/persian/shop/party-19.webp` | Celebration, still picture of «برگ بید», CL-0225, v220 (252×252) | 24 KB | js/shopdata.js |
| `assets/persian/shop/party-20.webp` | Celebration, still picture of «ستاره‌ی یلدا», CL-0225, v220 (252×252) | 23 KB | js/shopdata.js |
| `assets/persian/shop/party-21.webp` | Celebration, still picture of «پر هدهد», CL-0225, v220 (252×252) | 25 KB | js/shopdata.js |
| `assets/persian/shop/party-22.webp` | Celebration, still picture of «شکوفه‌ی گیلاس», CL-0225, v220 (252×252) | 26 KB | js/shopdata.js |
| `assets/persian/shop/party-23.webp` | Celebration, still picture of «باران رشت», CL-0225, v220 (252×252) | 22 KB | js/shopdata.js |
| `assets/persian/shop/party-24.webp` | Celebration, still picture of «آینه‌ریزه», CL-0225, v220 (252×252) | 18 KB | js/shopdata.js |
| `assets/persian/shop/atlas-1.webp` | Celebration, pieces of «دانه‌های انار», CL-0225, v220 (360×90) | 2 KB | js/shopdata.js |
| `assets/persian/shop/atlas-2.webp` | Celebration, pieces of «شکوفه‌ی بادام», CL-0225, v220 (360×90) | 3 KB | js/shopdata.js |
| `assets/persian/shop/atlas-3.webp` | Celebration, pieces of «برگ چنار», CL-0225, v220 (360×90) | 4 KB | js/shopdata.js |
| `assets/persian/shop/atlas-4.webp` | Celebration, pieces of «ستاره‌های کویر», CL-0225, v220 (360×90) | 3 KB | js/shopdata.js |
| `assets/persian/shop/atlas-5.webp` | Celebration, pieces of «پر سیمرغ», CL-0225, v220 (360×90) | 3 KB | js/shopdata.js |
| `assets/persian/shop/atlas-6.webp` | Celebration, pieces of «نقل عروسی», CL-0225, v220 (360×90) | 2 KB | js/shopdata.js |
| `assets/persian/shop/atlas-7.webp` | Celebration, pieces of «باران گلاب», CL-0225, v220 (360×90) | 2 KB | js/shopdata.js |
| `assets/persian/shop/atlas-8.webp` | Celebration, pieces of «پولک‌های بندر», CL-0225, v220 (360×90) | 2 KB | js/shopdata.js |
| `assets/persian/shop/atlas-9.webp` | Celebration, pieces of «سنبل بنفش», CL-0225, v220 (360×90) | 3 KB | js/shopdata.js |
| `assets/persian/shop/atlas-10.webp` | Celebration, pieces of «بهارنارنج», CL-0225, v220 (360×90) | 4 KB | js/shopdata.js |
| `assets/persian/shop/atlas-11.webp` | Celebration, pieces of «برگ زیتون», CL-0225, v220 (360×90) | 2 KB | js/shopdata.js |
| `assets/persian/shop/atlas-12.webp` | Celebration, pieces of «جرقه‌ی مسگری», CL-0225, v220 (360×90) | 3 KB | js/shopdata.js |
| `assets/persian/shop/atlas-13.webp` | Celebration, pieces of «پر طاووس», CL-0225, v220 (360×90) | 4 KB | js/shopdata.js |
| `assets/persian/shop/atlas-14.webp` | Celebration, pieces of «برف البرز», CL-0225, v220 (360×90) | 4 KB | js/shopdata.js |
| `assets/persian/shop/atlas-15.webp` | Celebration, pieces of «قطره‌های خزر», CL-0225, v220 (360×90) | 2 KB | js/shopdata.js |
| `assets/persian/shop/atlas-16.webp` | Celebration, pieces of «کاشی‌ریزه», CL-0225, v220 (360×90) | 3 KB | js/shopdata.js |
| `assets/persian/shop/atlas-17.webp` | Celebration, pieces of «زرشک سرخ», CL-0225, v220 (360×90) | 2 KB | js/shopdata.js |
| `assets/persian/shop/atlas-18.webp` | Celebration, pieces of «گلبرگ زعفران», CL-0225, v220 (360×90) | 2 KB | js/shopdata.js |
| `assets/persian/shop/atlas-19.webp` | Celebration, pieces of «برگ بید», CL-0225, v220 (360×90) | 3 KB | js/shopdata.js |
| `assets/persian/shop/atlas-20.webp` | Celebration, pieces of «ستاره‌ی یلدا», CL-0225, v220 (360×90) | 3 KB | js/shopdata.js |
| `assets/persian/shop/atlas-21.webp` | Celebration, pieces of «پر هدهد», CL-0225, v220 (360×90) | 2 KB | js/shopdata.js |
| `assets/persian/shop/atlas-22.webp` | Celebration, pieces of «شکوفه‌ی گیلاس», CL-0225, v220 (360×90) | 3 KB | js/shopdata.js |
| `assets/persian/shop/atlas-23.webp` | Celebration, pieces of «باران رشت», CL-0225, v220 (360×90) | 3 KB | js/shopdata.js |
| `assets/persian/shop/atlas-24.webp` | Celebration, pieces of «آینه‌ریزه», CL-0225, v220 (360×90) | 3 KB | js/shopdata.js |
| `assets/persian/shop/scene-1.webp` | Word scene «صبح دماوند», CL-0225, v220 (420×265) | 15 KB | js/shopdata.js |
| `assets/persian/shop/scene-2.webp` | Word scene «مه ماسوله», CL-0225, v220 (420×265) | 13 KB | js/shopdata.js |
| `assets/persian/shop/scene-3.webp` | Word scene «تیمچه‌ی فرش», CL-0225, v220 (420×265) | 17 KB | js/shopdata.js |
| `assets/persian/shop/scene-4.webp` | Word scene «کوچه‌ی سرخ», CL-0225, v220 (420×265) | 19 KB | js/shopdata.js |
| `assets/persian/shop/scene-5.webp` | Word scene «دره‌ی مهتاب», CL-0225, v220 (420×265) | 7 KB | js/shopdata.js |
| `assets/persian/shop/scene-6.webp` | Word scene «خانه‌های سنگی», CL-0225, v220 (420×265) | 19 KB | js/shopdata.js |
| `assets/persian/shop/scene-7.webp` | Word scene «میدان بارانی», CL-0225, v220 (420×265) | 14 KB | js/shopdata.js |
| `assets/persian/shop/scene-8.webp` | Word scene «آبشار آسیاب», CL-0225, v220 (420×265) | 17 KB | js/shopdata.js |
| `assets/persian/shop/scene-9.webp` | Word scene «جوی باغ سرو», CL-0225, v220 (420×265) | 20 KB | js/shopdata.js |
| `assets/persian/shop/scene-10.webp` | Word scene «نیلوفر آبی», CL-0225, v220 (420×265) | 19 KB | js/shopdata.js |
| `assets/persian/shop/scene-11.webp` | Word scene «ماسه‌ی سرخ», CL-0225, v220 (420×265) | 19 KB | js/shopdata.js |
| `assets/persian/shop/scene-12.webp` | Word scene «باروی خشتی», CL-0225, v220 (420×265) | 16 KB | js/shopdata.js |
| `assets/persian/shop/scene-13.webp` | Word scene «ساحل نمک», CL-0225, v220 (420×265) | 14 KB | js/shopdata.js |
| `assets/persian/shop/scene-14.webp` | Word scene «باغ بوعلی», CL-0225, v220 (420×265) | 17 KB | js/shopdata.js |
| `assets/persian/shop/scene-15.webp` | Word scene «کوه‌های رنگین», CL-0225, v220 (420×265) | 17 KB | js/shopdata.js |
| `assets/persian/shop/scene-16.webp` | Word scene «تپه‌های بهاری», CL-0225, v220 (420×265) | 23 KB | js/shopdata.js |
| `assets/persian/shop/scene-17.webp` | Word scene «شب پرستاره», CL-0225, v220 (420×265) | 4 KB | js/shopdata.js |
| `assets/persian/shop/scene-18.webp` | Word scene «ایوان لاجورد», CL-0225, v220 (420×265) | 11 KB | js/shopdata.js |
| `assets/persian/shop/scene-19.webp` | Word scene «سفره‌ی قلمکار», CL-0225, v220 (420×265) | 17 KB | js/shopdata.js |
| `assets/persian/shop/scene-20.webp` | Word scene «حوض ماهی», CL-0225, v220 (420×265) | 9 KB | js/shopdata.js |
| `assets/persian/shop/scene-21.webp` | Word scene «چایخانه», CL-0225, v220 (420×265) | 12 KB | js/shopdata.js |
| `assets/persian/shop/scene-22.webp` | Word scene «حیاط اناری», CL-0225, v220 (420×265) | 10 KB | js/shopdata.js |
| `assets/persian/shop/scene-23.webp` | Word scene «پنجره‌ی ارسی», CL-0225, v220 (420×265) | 15 KB | js/shopdata.js |
| `assets/persian/shop/scene-24.webp` | Word scene «طاق آینه», CL-0225, v220 (420×265) | 15 KB | js/shopdata.js |
| `assets/persian/shop/scene-1-l.webp` | Word scene, large, for the card of the game: «صبح دماوند», CL-0225, v220 (960×606) | 32 KB | js/shopdata.js |
| `assets/persian/shop/scene-2-l.webp` | Word scene, large, for the card of the game: «مه ماسوله», CL-0225, v220 (960×606) | 30 KB | js/shopdata.js |
| `assets/persian/shop/scene-3-l.webp` | Word scene, large, for the card of the game: «تیمچه‌ی فرش», CL-0225, v220 (960×606) | 39 KB | js/shopdata.js |
| `assets/persian/shop/scene-4-l.webp` | Word scene, large, for the card of the game: «کوچه‌ی سرخ», CL-0225, v220 (960×606) | 41 KB | js/shopdata.js |
| `assets/persian/shop/scene-5-l.webp` | Word scene, large, for the card of the game: «دره‌ی مهتاب», CL-0225, v220 (960×606) | 17 KB | js/shopdata.js |
| `assets/persian/shop/scene-6-l.webp` | Word scene, large, for the card of the game: «خانه‌های سنگی», CL-0225, v220 (960×606) | 41 KB | js/shopdata.js |
| `assets/persian/shop/scene-7-l.webp` | Word scene, large, for the card of the game: «میدان بارانی», CL-0225, v220 (960×606) | 32 KB | js/shopdata.js |
| `assets/persian/shop/scene-8-l.webp` | Word scene, large, for the card of the game: «آبشار آسیاب», CL-0225, v220 (960×606) | 36 KB | js/shopdata.js |
| `assets/persian/shop/scene-9-l.webp` | Word scene, large, for the card of the game: «جوی باغ سرو», CL-0225, v220 (960×606) | 45 KB | js/shopdata.js |
| `assets/persian/shop/scene-10-l.webp` | Word scene, large, for the card of the game: «نیلوفر آبی», CL-0225, v220 (960×606) | 42 KB | js/shopdata.js |
| `assets/persian/shop/scene-11-l.webp` | Word scene, large, for the card of the game: «ماسه‌ی سرخ», CL-0225, v220 (960×606) | 45 KB | js/shopdata.js |
| `assets/persian/shop/scene-12-l.webp` | Word scene, large, for the card of the game: «باروی خشتی», CL-0225, v220 (960×606) | 33 KB | js/shopdata.js |
| `assets/persian/shop/scene-13-l.webp` | Word scene, large, for the card of the game: «ساحل نمک», CL-0225, v220 (960×606) | 31 KB | js/shopdata.js |
| `assets/persian/shop/scene-14-l.webp` | Word scene, large, for the card of the game: «باغ بوعلی», CL-0225, v220 (960×606) | 36 KB | js/shopdata.js |
| `assets/persian/shop/scene-15-l.webp` | Word scene, large, for the card of the game: «کوه‌های رنگین», CL-0225, v220 (960×606) | 37 KB | js/shopdata.js |
| `assets/persian/shop/scene-16-l.webp` | Word scene, large, for the card of the game: «تپه‌های بهاری», CL-0225, v220 (960×606) | 49 KB | js/shopdata.js |
| `assets/persian/shop/scene-17-l.webp` | Word scene, large, for the card of the game: «شب پرستاره», CL-0225, v220 (960×606) | 9 KB | js/shopdata.js |
| `assets/persian/shop/scene-18-l.webp` | Word scene, large, for the card of the game: «ایوان لاجورد», CL-0225, v220 (960×606) | 24 KB | js/shopdata.js |
| `assets/persian/shop/scene-19-l.webp` | Word scene, large, for the card of the game: «سفره‌ی قلمکار», CL-0225, v220 (960×606) | 40 KB | js/shopdata.js |
| `assets/persian/shop/scene-20-l.webp` | Word scene, large, for the card of the game: «حوض ماهی», CL-0225, v220 (960×606) | 26 KB | js/shopdata.js |
| `assets/persian/shop/scene-21-l.webp` | Word scene, large, for the card of the game: «چایخانه», CL-0225, v220 (960×606) | 30 KB | js/shopdata.js |
| `assets/persian/shop/scene-22-l.webp` | Word scene, large, for the card of the game: «حیاط اناری», CL-0225, v220 (960×606) | 24 KB | js/shopdata.js |
| `assets/persian/shop/scene-23-l.webp` | Word scene, large, for the card of the game: «پنجره‌ی ارسی», CL-0225, v220 (960×606) | 30 KB | js/shopdata.js |
| `assets/persian/shop/scene-24-l.webp` | Word scene, large, for the card of the game: «طاق آینه», CL-0225, v220 (960×606) | 29 KB | js/shopdata.js |
| `assets/persian/shop/wheel-1.webp` | Wheel «چرخ سفال», CL-0225, v220 (268×268) | 14 KB | js/shopdata.js |
| `assets/persian/shop/wheel-2.webp` | Wheel «دف کردستان», CL-0225, v220 (268×268) | 17 KB | js/shopdata.js |
| `assets/persian/shop/wheel-3.webp` | Wheel «شمسه‌ی مینا», CL-0225, v220 (268×268) | 18 KB | js/shopdata.js |
| `assets/persian/shop/wheel-4.webp` | Wheel «چرخ آسیاب», CL-0225, v220 (268×268) | 16 KB | js/shopdata.js |
| `assets/persian/shop/wheel-5.webp` | Wheel «گل قالی», CL-0225, v220 (268×268) | 16 KB | js/shopdata.js |
| `assets/persian/shop/wheel-6.webp` | Wheel «ترنج ترمه», CL-0225, v220 (268×268) | 17 KB | js/shopdata.js |
| `assets/persian/shop/wheel-7.webp` | Wheel «برش هندوانه», CL-0225, v220 (268×268) | 16 KB | js/shopdata.js |
| `assets/persian/shop/wheel-8.webp` | Wheel «حلقه‌ی نارنج», CL-0225, v220 (268×268) | 18 KB | js/shopdata.js |
| `assets/persian/shop/wheel-9.webp` | Wheel «چرخ نخ‌ریسی», CL-0225, v220 (268×268) | 26 KB | js/shopdata.js |
| `assets/persian/shop/wheel-10.webp` | Wheel «دایره زنگی», CL-0225, v220 (268×268) | 18 KB | js/shopdata.js |
| `assets/persian/shop/wheel-11.webp` | Wheel «ستاره‌ی خاتم», CL-0225, v220 (268×268) | 18 KB | js/shopdata.js |
| `assets/persian/shop/wheel-12.webp` | Wheel «پرّه‌های باد», CL-0225, v220 (268×268) | 23 KB | js/shopdata.js |
| `assets/persian/shop/wheel-13.webp` | Wheel «گل شاه‌عباسی», CL-0225, v220 (268×268) | 17 KB | js/shopdata.js |
| `assets/persian/shop/wheel-14.webp` | Wheel «گلستان سعدی», CL-0225, v220 (268×268) | 17 KB | js/shopdata.js |
| `assets/persian/shop/wheel-15.webp` | Wheel «قاچ انار», CL-0225, v220 (268×268) | 20 KB | js/shopdata.js |
| `assets/persian/shop/wheel-16.webp` | Wheel «خورشید کویر», CL-0225, v220 (268×268) | 20 KB | js/shopdata.js |
| `assets/persian/shop/wheel-17.webp` | Wheel «سینی مسی», CL-0225, v220 (268×268) | 16 KB | js/shopdata.js |
| `assets/persian/shop/wheel-18.webp` | Wheel «دف ماهی», CL-0225, v220 (268×268) | 17 KB | js/shopdata.js |
| `assets/persian/shop/wheel-19.webp` | Wheel «ستاره‌ی قطبی», CL-0225, v220 (268×268) | 14 KB | js/shopdata.js |
| `assets/persian/shop/wheel-20.webp` | Wheel «آسباد نشتیفان», CL-0225, v220 (268×268) | 16 KB | js/shopdata.js |
| `assets/persian/shop/wheel-21.webp` | Wheel «نیلوفر ایرانی», CL-0225, v220 (268×268) | 16 KB | js/shopdata.js |
| `assets/persian/shop/wheel-22.webp` | Wheel «ترنج ابریشم», CL-0225, v220 (268×268) | 18 KB | js/shopdata.js |
| `assets/persian/shop/wheel-23.webp` | Wheel «نارنگی شمال», CL-0225, v220 (268×268) | 17 KB | js/shopdata.js |
| `assets/persian/shop/wheel-24.webp` | Wheel «آفتابگردان», CL-0225, v220 (268×268) | 22 KB | js/shopdata.js |
| `assets/persian/shop/wheel-1-l.webp` | Wheel, large, for the game: «چرخ سفال», CL-0225, v220 (640×640) | 44 KB | js/shopdata.js |
| `assets/persian/shop/wheel-2-l.webp` | Wheel, large, for the game: «دف کردستان», CL-0225, v220 (640×640) | 54 KB | js/shopdata.js |
| `assets/persian/shop/wheel-3-l.webp` | Wheel, large, for the game: «شمسه‌ی مینا», CL-0225, v220 (640×640) | 58 KB | js/shopdata.js |
| `assets/persian/shop/wheel-4-l.webp` | Wheel, large, for the game: «چرخ آسیاب», CL-0225, v220 (640×640) | 50 KB | js/shopdata.js |
| `assets/persian/shop/wheel-5-l.webp` | Wheel, large, for the game: «گل قالی», CL-0225, v220 (640×640) | 52 KB | js/shopdata.js |
| `assets/persian/shop/wheel-6-l.webp` | Wheel, large, for the game: «ترنج ترمه», CL-0225, v220 (640×640) | 54 KB | js/shopdata.js |
| `assets/persian/shop/wheel-7-l.webp` | Wheel, large, for the game: «برش هندوانه», CL-0225, v220 (640×640) | 50 KB | js/shopdata.js |
| `assets/persian/shop/wheel-8-l.webp` | Wheel, large, for the game: «حلقه‌ی نارنج», CL-0225, v220 (640×640) | 59 KB | js/shopdata.js |
| `assets/persian/shop/wheel-9-l.webp` | Wheel, large, for the game: «چرخ نخ‌ریسی», CL-0225, v220 (640×640) | 79 KB | js/shopdata.js |
| `assets/persian/shop/wheel-10-l.webp` | Wheel, large, for the game: «دایره زنگی», CL-0225, v220 (640×640) | 57 KB | js/shopdata.js |
| `assets/persian/shop/wheel-11-l.webp` | Wheel, large, for the game: «ستاره‌ی خاتم», CL-0225, v220 (640×640) | 55 KB | js/shopdata.js |
| `assets/persian/shop/wheel-12-l.webp` | Wheel, large, for the game: «پرّه‌های باد», CL-0225, v220 (640×640) | 72 KB | js/shopdata.js |
| `assets/persian/shop/wheel-13-l.webp` | Wheel, large, for the game: «گل شاه‌عباسی», CL-0225, v220 (640×640) | 54 KB | js/shopdata.js |
| `assets/persian/shop/wheel-14-l.webp` | Wheel, large, for the game: «گلستان سعدی», CL-0225, v220 (640×640) | 56 KB | js/shopdata.js |
| `assets/persian/shop/wheel-15-l.webp` | Wheel, large, for the game: «قاچ انار», CL-0225, v220 (640×640) | 63 KB | js/shopdata.js |
| `assets/persian/shop/wheel-16-l.webp` | Wheel, large, for the game: «خورشید کویر», CL-0225, v220 (640×640) | 62 KB | js/shopdata.js |
| `assets/persian/shop/wheel-17-l.webp` | Wheel, large, for the game: «سینی مسی», CL-0225, v220 (640×640) | 53 KB | js/shopdata.js |
| `assets/persian/shop/wheel-18-l.webp` | Wheel, large, for the game: «دف ماهی», CL-0225, v220 (640×640) | 54 KB | js/shopdata.js |
| `assets/persian/shop/wheel-19-l.webp` | Wheel, large, for the game: «ستاره‌ی قطبی», CL-0225, v220 (640×640) | 43 KB | js/shopdata.js |
| `assets/persian/shop/wheel-20-l.webp` | Wheel, large, for the game: «آسباد نشتیفان», CL-0225, v220 (640×640) | 50 KB | js/shopdata.js |
| `assets/persian/shop/wheel-21-l.webp` | Wheel, large, for the game: «نیلوفر ایرانی», CL-0225, v220 (640×640) | 48 KB | js/shopdata.js |
| `assets/persian/shop/wheel-22-l.webp` | Wheel, large, for the game: «ترنج ابریشم», CL-0225, v220 (640×640) | 58 KB | js/shopdata.js |
| `assets/persian/shop/wheel-23-l.webp` | Wheel, large, for the game: «نارنگی شمال», CL-0225, v220 (640×640) | 54 KB | js/shopdata.js |
| `assets/persian/shop/wheel-24-l.webp` | Wheel, large, for the game: «آفتابگردان», CL-0225, v220 (640×640) | 67 KB | js/shopdata.js |
| `assets/persian/shop/view-1.webp` | Landscape, only to look at: «دماوند», CL-0225, v220 (410×280) | 26 KB | js/shopdata.js |
| `assets/persian/shop/view-2.webp` | Landscape, only to look at: «ماسوله», CL-0225, v220 (410×280) | 28 KB | js/shopdata.js |
| `assets/persian/shop/view-3.webp` | Landscape, only to look at: «بازار تبریز», CL-0225, v220 (410×280) | 31 KB | js/shopdata.js |
| `assets/persian/shop/view-4.webp` | Landscape, only to look at: «ابیانه», CL-0225, v220 (410×280) | 28 KB | js/shopdata.js |
| `assets/persian/shop/view-5.webp` | Landscape, only to look at: «دره‌ی ستارگان», CL-0225, v220 (410×280) | 23 KB | js/shopdata.js |
| `assets/persian/shop/view-6.webp` | Landscape, only to look at: «کندوان», CL-0225, v220 (410×280) | 29 KB | js/shopdata.js |
| `assets/persian/shop/view-7.webp` | Landscape, only to look at: «رشت بارانی», CL-0225, v220 (410×280) | 25 KB | js/shopdata.js |
| `assets/persian/shop/view-8.webp` | Landscape, only to look at: «آسیاب‌های شوشتر», CL-0225, v220 (410×280) | 27 KB | js/shopdata.js |
| `assets/persian/shop/view-9.webp` | Landscape, only to look at: «باغ سرو و حوض», CL-0225, v220 (410×280) | 30 KB | js/shopdata.js |
| `assets/persian/shop/view-10.webp` | Landscape, only to look at: «تالاب انزلی», CL-0225, v220 (410×280) | 29 KB | js/shopdata.js |
| `assets/persian/shop/view-11.webp` | Landscape, only to look at: «ساحل هرمز», CL-0225, v220 (410×280) | 27 KB | js/shopdata.js |
| `assets/persian/shop/view-12.webp` | Landscape, only to look at: «ارگ بم», CL-0225, v220 (410×280) | 23 KB | js/shopdata.js |
| `assets/persian/shop/view-13.webp` | Landscape, only to look at: «دریاچه‌ی ارومیه», CL-0225, v220 (410×280) | 20 KB | js/shopdata.js |
| `assets/persian/shop/view-14.webp` | Landscape, only to look at: «همدان», CL-0225, v220 (410×280) | 25 KB | js/shopdata.js |
| `assets/persian/shop/view-15.webp` | Landscape, only to look at: «کوه‌های رنگی هرمز», CL-0225, v220 (410×280) | 25 KB | js/shopdata.js |
| `assets/persian/shop/view-16.webp` | Landscape, only to look at: «ترکمن‌صحرا», CL-0225, v220 (410×280) | 33 KB | js/shopdata.js |
| `assets/persian/friends/badge-blue.webp` | Friends page, piece «badge-blue», CL-0219, v221 (116×120) | 8 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/friends/badge-green.webp` | Friends page, piece «badge-green», CL-0219, v221 (116×120) | 8 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/friends/badge-plum.webp` | Friends page, piece «badge-plum», CL-0219, v221 (116×120) | 8 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/friends/badge-red.webp` | Friends page, piece «badge-red», CL-0219, v221 (116×120) | 8 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/friends/badge-teal.webp` | Friends page, piece «badge-teal», CL-0219, v221 (116×120) | 8 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/friends/corner-l.webp` | Friends page, piece «corner-l», CL-0219, v221 (125×74) | 6 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/friends/corner-r.webp` | Friends page, piece «corner-r», CL-0219, v221 (124×74) | 6 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/friends/count.webp` | Friends page, piece «count», CL-0219, v221 (164×59) | 5 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/friends/hero.webp` | Friends page, piece «hero», CL-0219, v221 (624×395) | 112 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/friends/panel.webp` | Friends page, piece «panel», CL-0219, v221 (622×407) | 46 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/friends/rowline.webp` | Friends page, piece «rowline», CL-0219, v221 (180×11) | 1 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/friends/share.webp` | Friends page, piece «share», CL-0219, v221 (616×137) | 35 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/friends/trash.webp` | Friends page, piece «trash», CL-0219, v221 (75×75) | 3 KB | js/friendsview.js, css/styles.css, sw.js |
| `assets/persian/room/back.webp` | «آنلاین با دوستان» and the waiting room, piece «back», CL-0228, v222 (96×96) | 5 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/chk.webp` | «آنلاین با دوستان» and the waiting room, piece «chk», CL-0228, v222 (50×43) | 2 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/cnt-l.webp` | «آنلاین با دوستان» and the waiting room, piece «cnt-l», CL-0228, v222 (95×55) | 4 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/cnt-r.webp` | «آنلاین با دوستان» and the waiting room, piece «cnt-r», CL-0228, v222 (96×55) | 4 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/cor-l.webp` | «آنلاین با دوستان» and the waiting room, piece «cor-l», CL-0228, v222 (86×64) | 4 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/cor-r.webp` | «آنلاین با دوستان» and the waiting room, piece «cor-r», CL-0228, v222 (86×64) | 4 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/creamy.webp` | «آنلاین با دوستان» and the waiting room, piece «creamy», CL-0228, v222 (240×240) | 16 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/door.webp` | «آنلاین با دوستان» and the waiting room, piece «door», CL-0228, v222 (207×187) | 20 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/gold.webp` | «آنلاین با دوستان» and the waiting room, piece «gold», CL-0228, v222 (240×240) | 24 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/gro-l.webp` | «آنلاین با دوستان» and the waiting room, piece «gro-l», CL-0228, v222 (104×80) | 6 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/gro-r.webp` | «آنلاین با دوستان» and the waiting room, piece «gro-r», CL-0228, v222 (104×80) | 6 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/hero-home.webp` | «آنلاین با دوستان» and the waiting room, piece «hero-home», CL-0228, v222 (624×772) | 174 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/hero-room.webp` | «آنلاین با دوستان» and the waiting room, piece «hero-room», CL-0228, v222 (624×256) | 73 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/nakhi.webp` | «آنلاین با دوستان» and the waiting room, piece «nakhi», CL-0228, v222 (420×412) | 60 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/rib-cloth.webp` | «آنلاین با دوستان» and the waiting room, piece «rib-cloth», CL-0228, v222 (120×120) | 5 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/rib-mask.webp` | «آنلاین با دوستان» and the waiting room, piece «rib-mask», CL-0228, v222 (290×76) | 1 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/rib-rope.webp` | «آنلاین با دوستان» and the waiting room, piece «rib-rope», CL-0228, v222 (290×76) | 9 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/rope.webp` | «آنلاین با دوستان» and the waiting room, piece «rope», CL-0228, v222 (338×198) | 16 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/ropeg.webp` | «آنلاین با دوستان» and the waiting room, piece «ropeg», CL-0228, v222 (338×198) | 17 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/spr-l.webp` | «آنلاین با دوستان» and the waiting room, piece «spr-l», CL-0228, v222 (126×47) | 5 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/spr-r.webp` | «آنلاین با دوستان» and the waiting room, piece «spr-r», CL-0228, v222 (126×47) | 5 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/ticket.webp` | «آنلاین با دوستان» and the waiting room, piece «ticket», CL-0228, v222 (176×142) | 12 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/vine-l.webp` | «آنلاین با دوستان» and the waiting room, piece «vine-l», CL-0228, v222 (182×104) | 9 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/room/vine-r.webp` | «آنلاین با دوستان» and the waiting room, piece «vine-r», CL-0228, v222 (184×104) | 9 KB | js/roomview.js, css/styles.css, sw.js |
| `assets/persian/quick/navy.webp` | «بازی سریع» and the public waiting room, night cloth, CL-0230, v223 | 18 KB | css/styles.css, sw.js |
| `assets/persian/quick/sky.webp` | «بازی سریع» and the public waiting room, Nakhi with the telescope in the Khayyam garden, CL-0230, v223 | 214 KB | js/quickview.js, sw.js |
| `assets/persian/homo/cover.webp` | «کدوم درسته؟», first page, Nakhi and Mir Emad in the calligraphy workshop, v229 (1320×880) | 308 KB | js/homophones.js, sw.js |
| `assets/persian/vajebaf/cover.webp` | «واژه‌باف», first page, Nakhi and Dehkhoda at the loom, v226 (1120×896) | 274 KB | js/modes/vajebaf.js, sw.js |
| `assets/persian/vajebaf/dehkhoda.webp` | «واژه‌باف», Dehkhoda on the first page, the help and the result, v226 (220×220) | 15 KB | js/modes/vajebaf.js, sw.js |
| `assets/persian/vajebaf/paper.webp` | «واژه‌باف», paper of the clue and the result, v226 (512×512) | 3 KB | js/modes/vajebaf.js, js/homophones.js / css (.kd), sw.js |
| `assets/persian/vajebaf/weave.webp` | «واژه‌باف», cloth behind the puzzle, v226 (360×360) | 33 KB | js/modes/vajebaf.js, js/homophones.js / css (.kd), sw.js |
| `assets/persian/gooyesh/band.webp` | «گویش‌گرد», band of the travel book, v226 (720×96) | 11 KB | js/modes/gooyesh.js, js/homophones.js / css (.kd), sw.js |
| `assets/persian/gooyesh/bushehr.webp` | «گویش‌گرد», picture of the city or region «bushehr», v226 (760×478) | 36 KB | js/modes/gooyesh.js, sw.js |
| `assets/persian/gooyesh/cover.webp` | «گویش‌گرد», first page, Nakhi and Naser Khosrow on the road, v226 (1120×896) | 313 KB | js/modes/gooyesh.js, sw.js |
| `assets/persian/gooyesh/dashtestan.webp` | «گویش‌گرد», picture of the city or region «dashtestan», v226 (690×690) | 153 KB | js/modes/gooyesh.js, sw.js |
| `assets/persian/gooyesh/isfahan.webp` | «گویش‌گرد», picture of the city or region «isfahan», v226 (760×478) | 39 KB | js/modes/gooyesh.js, sw.js |
| `assets/persian/gooyesh/kazerun.webp` | «گویش‌گرد», picture of the city or region «kazerun», v226 (690×690) | 175 KB | js/modes/gooyesh.js, sw.js |
| `assets/persian/gooyesh/kerman.webp` | «گویش‌گرد», picture of the city or region «kerman», v226 (760×478) | 31 KB | js/modes/gooyesh.js, sw.js |
| `assets/persian/gooyesh/linen.webp` | «گویش‌گرد», cloth behind the pages, v226 (240×240) | 15 KB | js/modes/gooyesh.js, sw.js |
| `assets/persian/gooyesh/mashhad.webp` | «گویش‌گرد», picture of the city or region «mashhad», v226 (760×478) | 41 KB | js/modes/gooyesh.js, sw.js |
| `assets/persian/gooyesh/naser-khosrow.webp` | «گویش‌گرد», Naser Khosrow in the first page, the help and the travel book, v226 (220×220) | 17 KB | js/modes/gooyesh.js, sw.js |
| `assets/persian/gooyesh/pin.webp` | «گویش‌گرد», pin of the travel book, v226 (128×128) | 8 KB | js/modes/gooyesh.js, sw.js |
| `assets/persian/gooyesh/shiraz.webp` | «گویش‌گرد», picture of the city or region «shiraz», v226 (760×478) | 18 KB | js/modes/gooyesh.js, sw.js |
| `assets/persian/nakhkeshi/cover.webp` | «نخ‌کشی», first page, Nakhi and Pouria-ye Vali with the rope, v226 (1120×896) | 270 KB | js/modes/nakhkeshi.js, sw.js |
| `assets/persian/nakhkeshi/nakhi-pull.webp` | «نخ‌کشی», Nakhi pulling, v226 (500×500) | 75 KB | js/modes/nakhkeshi.js, sw.js |
| `assets/persian/nakhkeshi/night.webp` | «نخ‌کشی», night cloth behind the pages, v226 (360×360) | 19 KB | js/modes/nakhkeshi.js, sw.js |
| `assets/persian/nakhkeshi/pouria-pull.webp` | «نخ‌کشی», Pouria-ye Vali pulling, v226 (560×560) | 107 KB | js/modes/nakhkeshi.js, sw.js |
| `assets/persian/nakhkeshi/pouria-win.webp` | «نخ‌کشی», Pouria-ye Vali, hand won, v226 (500×500) | 82 KB | js/modes/nakhkeshi.js, sw.js |
| `assets/persian/nakhkeshi/pouria.webp` | «نخ‌کشی», Pouria-ye Vali in the first page, the help and the result, v226 (220×220) | 18 KB | js/modes/nakhkeshi.js, sw.js |
| `assets/persian/nakhkeshi/yard.webp` | «نخ‌کشی», yard and pool of the contest, v226 (624×395) | 102 KB | js/modes/nakhkeshi.js, sw.js |
| `assets/persian/mode-cards/card-vajebaf-dehkhoda.webp` | Home card «واژه‌باف»: Nakhi and Dehkhoda, v226 (760×608) | 141 KB | js/app.js, sw.js |
| `assets/persian/mode-cards/card-gooyesh-naser-khosrow.webp` | Home card «گویش‌گرد»: Nakhi and Naser Khosrow, v226 (760×608) | 161 KB | js/app.js, sw.js |
| `assets/persian/mode-cards/card-nakhkeshi-pouria.webp` | Home card «نخ‌کشی»: Nakhi and Pouria-ye Vali, v226 (760×608) | 148 KB | js/app.js, sw.js |

## Drawn in code

Some art is CSS or inline SVG, not files: the knit texture and the background rays (`.wg-bg`), the wool tray and its seam (`.wg-kb`), the ribbon (`wgRibbonText`), the icons (`wgIcon`), tiles, keys and patches. See `docs/design/design-system.md`.
