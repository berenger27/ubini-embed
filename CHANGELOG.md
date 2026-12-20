# Changelog

## 0.1.1 — 2026-12-20

- Button labels shortened: "Voter" / "Vote", "Acheter un billet" / "Get tickets".
- Powered-by line now reads "Propulsé par UBINI.CLICK" / "Powered by UBINI.CLICK".

## 0.1.0 — 2026-12-20

First release.

- One-line embed: `data-ubini-contest` vote button and `data-ubini-event` ticket button, auto-init from the script tag or any element.
- French and English labels, custom color/label, `data-ubini-target`, configurable base URL.
- JS API: `createUbiniButton`, `initUbiniEmbed`, `ubiniUrl` pure helper.
- `createUbiniLeaderboard` rendering with integrator-supplied `fetchRankings` (UBINI has no public rankings API yet — documented, not faked).
- Standalone CDN bundle `dist/ubini-embed.js` (global `UbiniEmbed`), zero dependencies, isolated `ubini-embed-` styles, accessible buttons.
