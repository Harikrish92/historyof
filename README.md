# History Of ___?

The companion website for **History Of**, a weekly stick-figure history channel: everyday things, told from India's side.
Every episode is a railway line; every dated claim is a stop with its sources.

Live site (after Pages is enabled): https://harikrish92.github.io/historyof/

## What's on the site

- **Departures board & ticket carousel**: every episode, with split-flap animations and a live IST clock.
- **Source atlas**: a world map of every place every episode stops at.
- **Episode pages** (`#chai`, `#shampoo`, deep links like `#chai/s1848`):
  - **Journey**: a train rides the line between stops; swipe, use arrow keys, or press *Ride the line*.
  - **Watch with sources**: the video split into chapters; while it plays, the sources for that moment appear alongside.
  - **Map**: where each stop happened, with its sources.
  - **All sources**: searchable reference table, filter by stop or type, with links into the video at the exact second.
  - **Myth or history**: flip cards.

## Adding an episode

1. Add a row to `site/data/episodes.json` (`id`, `title`, `hook`, `date`, `accent`, `thumb`, `youtube`, `data`).
2. Create `site/data/<id>.json` following `chai.json`: `stops` (each with `t` = timestamp in the video, `sources` keys, optional `photo`, and `geo` = list of `{name, lat, lon}`), `myths`, `sources`.
3. Put images in `site/img/`. Push to `main` and the site redeploys.

Rows without a `data` file show as "Scheduled" / "Ticket not issued yet".

## Run locally

```bash
cd site && python3 -m http.server 8000
```

Then open http://localhost:8000.

## Tech

Plain HTML, CSS and JavaScript, with no build step. d3 and topojson-client (for the maps) and the world map data are vendored in `site/vendor/`.
Deployed by `.github/workflows/pages.yml`.
