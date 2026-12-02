# Cape Town Nights

A mobile-first, installable web app (PWA) with Cape Town bar crawl routes, a nightlife
directory, a restaurant guide and a pub golf scorecard with a spin-the-wheel rule for every pub. Plain HTML, CSS and ES modules, with no build step.

Live at <https://maxb12345.github.io/cape_town/>.

## Install on your phone

- **iPhone:** open the link in Safari, tap Share, then **Add to Home Screen**.
- **Android:** open the link in Chrome and tap **Install app** (or menu → Add to Home screen).

Once opened, the app works offline. Maps show offline for the areas you have already viewed.

## Run locally

```bash
npm start
```

Then open <http://localhost:8080>. Service workers need `localhost` or HTTPS.

## Deploy

GitHub Pages serves the `gh-pages` branch. Commit to `main`, bump `CACHE_VERSION` in `sw.js`, then:

```bash
git push origin main:gh-pages
```

## Test

```bash
npm test
```

Tests check the distance helpers and that every crawl stop points at a real place.

## Project layout

- `data/` venue lists and crawl routes. Edit these to add places or routes.
- `js/lib/` pure helpers (distances, Google Maps links, data lookups).
- `js/views/` the crawl and directory screens. `js/app.js` is the router.
- `data/golf-rules.js` pub golf pars, penalties and wheel rules. Games save in localStorage.
- `sw.js` offline caching. Bump `CACHE_VERSION` when you change any file.
- `vendor/leaflet/` Leaflet 1.9.4 for maps, with OpenStreetMap tiles.

Venue details are a starting point. Places change hours, move or close, so check
before going.
