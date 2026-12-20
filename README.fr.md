# ubini-embed

Intégrez les boutons de vote et de billetterie [UBINI](https://ubini.click) sur n'importe quel site en **une seule ligne**. UBINI est une plateforme de concours à votes et de billetterie pour l'Afrique : le visiteur voit le bouton chez vous, et le vote ou le paiement se fait sur UBINI. Zéro dépendance, français et anglais, adapté mobile.

## Une ligne (CDN)

Bouton vote pour un concours :

```html
<script src="https://cdn.jsdelivr.net/npm/ubini-embed" data-ubini-contest="miss-ete-2027"></script>
```

Bouton billet pour un événement :

```html
<script src="https://cdn.jsdelivr.net/npm/ubini-embed" data-ubini-event="nuit-aziza"></script>
```

Le bouton s'insère exactement à l'endroit de la balise script. Vous pouvez aussi mettre les attributs sur n'importe quel élément et charger le script une seule fois :

```html
<div data-ubini-contest="miss-ete-2027" data-ubini-lang="fr"></div>
<script src="https://cdn.jsdelivr.net/npm/ubini-embed"></script>
```

## Attributs

| Attribut | Rôle |
|---|---|
| `data-ubini-contest` | Slug du concours → bouton « Voter sur UBINI », lien `https://ubini.click/concours/<slug>` |
| `data-ubini-event` | Slug de l'événement → bouton « Acheter un billet », lien `https://ubini.click/event/<slug>` |
| `data-ubini-lang` | `fr` (défaut) ou `en` |
| `data-ubini-color` | Couleur du bouton, hex ou rgb(). Défaut rouge vin UBINI `#7a1220` |
| `data-ubini-label` | Texte personnalisé du bouton |
| `data-ubini-target` | Sélecteur CSS de l'élément qui reçoit le bouton |
| `data-ubini-base` | Base URL personnalisée. Défaut `https://ubini.click` — seulement si les routes UBINI évoluent un jour |

Les boutons ouvrent UBINI dans un nouvel onglet (`rel="noopener noreferrer"`), avec `aria-label`, focus visible et mention discrète « Propulsé par UBINI ». Les styles sont isolés sous le préfixe `ubini-embed-` : rien ne fuit dans votre page.

## API JavaScript

```bash
npm install ubini-embed
```

```js
import { createUbiniButton, initUbiniEmbed, ubiniUrl } from "ubini-embed";

createUbiniButton({
  type: "vote", // ou "ticket"
  slug: "miss-ete-2027",
  lang: "fr",
  color: "#7a1220",
  target: "#vote-ici", // élément ou sélecteur ; omettez pour placer vous-même
});

initUbiniEmbed(); // scanne la page à la recherche des éléments data-ubini-*

ubiniUrl({ type: "ticket", slug: "nuit-aziza" });
// "https://ubini.click/event/nuit-aziza"
```

Le script autonome expose la même API via le global `UbiniEmbed`.

## Classement — limite honnête

UBINI n'a **pas encore d'API publique de classement** : ce widget ne récupère donc rien tout seul et ne fait pas semblant. `createUbiniLeaderboard` affiche le classement, et vous fournissez les données depuis votre propre backend :

```js
import { createUbiniLeaderboard } from "ubini-embed";

const board = createUbiniLeaderboard({
  contest: "miss-ete-2027",
  target: "#classement",
  limit: 10,
  fetchRankings: async () => {
    const res = await fetch("/api/mon-classement");
    return res.json(); // [{ name: "Awa Sossou", votes: 1284 }, ...]
  },
});

board.refresh(); // recharger les données
board.destroy(); // retirer le widget
```

Les noms sont échappés en HTML avant affichage. Quand UBINI publiera une API de classement, une future version la branchera directement.

## Licence

MIT © Bérenger ZOCLI — créé pour [UBINI](https://ubini.click).
