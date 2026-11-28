# best-national-statistics-site

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/goudanai3a4c/best-national-statistics-site/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/goudanai3a4c/best-national-statistics-site/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

**Atlas Stats** — a national statistics explorer for the 30 most populous countries, styled after Apple's system web design: frosted-glass navigation, an iOS segmented control, white cards on #f5f5f7, and a frosted bottom tab bar on phones.

Four linked views, all driven by one local dataset (`app/data.js`), with no network requests and no build step:

- **Rankings** — a sortable, searchable table of all 30 countries (population, GDP, GDP per capita, life expectancy, density) with a Top-10 population chart.
- **Compare** — any two countries head to head across six measures, with the larger figure marked and pair-share bars.
- **Country** — a profile per country: headline tiles, a 2000–2024 population trend chart, its rank on every measure, and its share of the 30-country totals.
- **Charts** — Top-10 bar charts for any of the six measures, with the full 30-country table beneath.

Figures are rounded approximations compiled from UN World Population Prospects 2024 and World Bank / IMF series; each view names its source and reference year. The site's own source is split by job: `app/data.js` (figures), `app/charts.js` (canvas drawing), `app/app.js` (routing and views), `app/style.css` (design).

## Run it

```sh
# Just look at the site — no build step, no server needed:
# open app/index.html in any modern browser.

# Or produce the make.fun hand-in (Node 22+):
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=0tpyvkjg&utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>
