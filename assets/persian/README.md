# assets/persian

New Persian-styled art for the game, sorted by kind. See `docs/design/asset-catalog.md` for every file and where it is used,
and `docs/design/design-system.md` for colours, type and components.

The art the game already ships stays where it is (`assets/*.webp`, `assets/fonts`, `assets/music`): the code and the
service worker load it by those paths. Put new files here and reference them as `assets/persian/<folder>/<name>`.

Naming: lowercase, words joined by `-`, a size or state suffix when there are several (`coin-24.svg`, `patch-green-pressed.webp`).
Keep each image under 300 KB; prefer SVG for flat art and WebP for painted art.
