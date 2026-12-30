# Asset catalog

Every image, font and sound the game uses, and where new art goes.
Sizes are file sizes. «Used in» lists the files that reference each asset.

## Shipped art (keep these paths)

The code and the service worker load these by path, so they stay where they are.

### Mascot, logo, splash, cards

| File | What | Size | Used in |
|---|---|---|---|
| `assets/mascot.webp` | Nakhi, arms open (455×688) | 91 KB | css/styles.css, js/app.js, js/daily.js, js/homophones.js, js/nakhchin.js, js/wordrace.js, sw.js |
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
| `assets/persian/mode-cards/card-nakhchin-rumi.webp` | «نخ‌چین» card art: Rumi with a basket of yarn and whirling threads, Nakhi (760×608) | 132 KB | js/app.js, sw.js |
| `assets/persian/mode-cards/card-homo-parvin.webp` | «کدوم درسته؟» card art: Parvin Etesami choosing between two picture cards, Nakhi B (760×608) | 116 KB | js/app.js, sw.js |
| `assets/persian/mode-cards/card-daily-ferdowsi.webp` | «حدس کلمه» card art: Ferdowsi placing the fifth tile in a row of coloured tiles, Nakhi B (760×608) | 89 KB | js/app.js, sw.js |
| `assets/persian/characters/nakhi-b-front.webp` | Nakhi from sheet B, front view, transparent (350×412) | 50 KB | js/app.js (loading screen), sw.js |
| `assets/persian/characters/nakhi-emblem-512.webp` | The Nakhi emblem: Nakhi's face with «نخ بده», transparent (512×517; CL-0091, v199) | 79 KB | js/app.js (loading screen L3, login O2, end of the opening motion M2), sw.js |
| `assets/persian/characters/nakhi-head-badge-128.webp` | Nakhi's head badge beside the wordmark, transparent (128×128; CL-0091, v199) | 8 KB | js/app.js (home and setup/room/play headers, H2), sw.js |
| `assets/persian/intro/curtain-left-closed.webp` | Opening motion: left knitted curtain, closed (753×2089, WebP q82; CL-0078) | 330 KB | js/app.js (opening motion; stored by sw.js the first time it is used) |
| `assets/persian/intro/curtain-right-closed.webp` | Opening motion: right curtain, closed (753×2089) | 316 KB | js/app.js |
| `assets/persian/intro/curtain-left-open.webp` | Opening motion: left curtain tied back with its tassel (724×2172) | 211 KB | js/app.js |
| `assets/persian/intro/curtain-right-open.webp` | Opening motion: right curtain tied back (724×2172) | 187 KB | js/app.js |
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

## Drawn in code

Some art is CSS or inline SVG, not files: the knit texture and the background rays (`.wg-bg`), the wool tray and its seam (`.wg-kb`), the ribbon (`wgRibbonText`), the icons (`wgIcon`), tiles, keys and patches. See `docs/design/design-system.md`.
