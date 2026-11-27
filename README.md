[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Sidiq66/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Sidiq66/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# Deal Beacon — Black Friday 2026 deals, checked today

A static deal finder for Black Friday and Cyber Monday 2026: **25 deals from 6 stores in 13 categories**, each with its product, store, store link, sale price, usual price, discount, and the time its price was checked — searchable and filterable by category, store and discount, sortable by discount, saving or price, with an honest verdict on every deal (Standout / Strong / Good price / Modest saving, judged on discount depth alone). The same product at another store is shown side by side where the board holds it.

## How the deals were checked

Every deal on the board was found and checked by the maker on **27 November 2026** (Black Friday itself), reading the price in a deals source that names the store: Benzinga via TradingView, TechResearchOnline (prices via 9to5Toys and the Best Buy Black Friday ad), and Neeshu (retailer pages). Each deal records its source and check time (UTC) on its own page. No deal lists a product, store, price or link that no store or deals source showed at check time, and no deal claims a "new low" without price history behind it.

## The site

- `app/` — plain static files, no build step, no network request: `index.html`, `style.css`, `main.js` (routes + filter wiring), `views.js` (list and deal pages), `data.js` (the 25 checked deals).
- `main.ts` (Node 22) — copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.
- `screenshots/` — 4 real renders of the site in a browser: the board, a deal page, the same deal page at phone size (390×844), and the board filtered to Audio.
- `vendor/makefun-frontend.ts` — the kit's copy, unchanged.

Run it locally: serve `app/` with any static server (e.g. `python3 -m http.server --directory app`) and open http://localhost:8000. Hand it in: `MAKEFUN_OUTPUT_DIR=out node main.ts`.
