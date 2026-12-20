# ubini-embed

Embed [UBINI](https://ubini.click) vote and ticket buttons on any website with **one line**. UBINI is a contest-voting and ticketing platform for Africa: visitors see the button on your site, and voting or payment happens on UBINI itself. Zero dependencies, French and English, mobile-friendly.

## One line (CDN)

Vote button for a contest:

```html
<script src="https://cdn.jsdelivr.net/npm/ubini-embed" data-ubini-contest="miss-ete-2027"></script>
```

Ticket button for an event:

```html
<script src="https://cdn.jsdelivr.net/npm/ubini-embed" data-ubini-event="nuit-aziza"></script>
```

The button is inserted right where the script tag sits. You can also put the attributes on any element and load the script once:

```html
<div data-ubini-contest="miss-ete-2027" data-ubini-lang="en"></div>
<script src="https://cdn.jsdelivr.net/npm/ubini-embed"></script>
```

## Attributes

| Attribute | Meaning |
|---|---|
| `data-ubini-contest` | Contest slug → "Vote on UBINI" button, links to `https://ubini.click/concours/<slug>` |
| `data-ubini-event` | Event slug → "Buy a ticket" button, links to `https://ubini.click/event/<slug>` |
| `data-ubini-lang` | `fr` (default) or `en` |
| `data-ubini-color` | Button color, hex or rgb(). Default UBINI wine red `#7a1220` |
| `data-ubini-label` | Custom button text |
| `data-ubini-target` | CSS selector of the element that receives the button |
| `data-ubini-base` | Base URL override. Default `https://ubini.click` — only needed if UBINI routes ever move |

Buttons open UBINI in a new tab (`rel="noopener noreferrer"`), carry an `aria-label`, a visible focus ring, and a discreet "Powered by UBINI" link. Styles are isolated under the `ubini-embed-` prefix: nothing leaks into your page.

## JavaScript API

```bash
npm install ubini-embed
```

```js
import { createUbiniButton, initUbiniEmbed, ubiniUrl } from "ubini-embed";

createUbiniButton({
  type: "vote", // or "ticket"
  slug: "miss-ete-2027",
  lang: "en",
  color: "#7a1220",
  target: "#vote-here", // element or selector; omit to place it yourself
});

initUbiniEmbed(); // scan the page for data-ubini-* elements

ubiniUrl({ type: "ticket", slug: "nuit-aziza" });
// "https://ubini.click/event/nuit-aziza"
```

The standalone script also exposes the same API as the `UbiniEmbed` global.

## Leaderboard — honest limit

UBINI has **no public rankings API yet**, so this widget does not fetch live rankings by itself and does not pretend to. `createUbiniLeaderboard` renders the board, and you supply the data from your own backend:

```js
import { createUbiniLeaderboard } from "ubini-embed";

const board = createUbiniLeaderboard({
  contest: "miss-ete-2027",
  target: "#board",
  limit: 10,
  fetchRankings: async () => {
    const res = await fetch("/api/my-rankings");
    return res.json(); // [{ name: "Awa Sossou", votes: 1284 }, ...]
  },
});

board.refresh(); // reload the data
board.destroy(); // remove the widget
```

Names are HTML-escaped before rendering. When UBINI ships a public rankings API, a future version will wire it in directly.

## License

MIT © Bérenger ZOCLI — built for [UBINI](https://ubini.click).
