# History Of ___?

The companion website for **History Of**, a weekly stick-figure history channel: everyday things, told from India's side.
Every episode is a railway line; every dated claim is a stop with its sources.

Live site (after Pages is enabled): https://harikrish92.github.io/historyof/

## What's on the site

- **Episodes menu**: one searchable menu in the top bar (grouped into *On the line* and *Coming up*, scrolls as the list grows); on phones it opens as a bottom sheet. Episodes added to `episodes.json` appear in it automatically.
- **Departures board + ticket**: every episode on a split-flap board with a live IST clock; tap a row to see its ticket (stops, sources, premiere countdown).
- **Episode pages** (`#chai`, `#shampoo`, deep links like `#chai/s1848`):
  - **Journey**: a train rides the line between stops; swipe, use arrow keys, or press *Ride the line*.
  - **Watch with sources**: the video split into chapters; while it plays, the sources for that moment appear alongside.
  - **Passport**: every place the story stops at, as a rubber stamp; tap one for its stops and sources.
  - **All sources**: searchable reference table, filter by stop or type, with links into the video at the exact second.
  - **Myth or history**: flip cards.

## Adding an episode

1. Add a row to `site/data/episodes.json` (`id`, `title`, `hook`, `date`, `accent`, `thumb`, `youtube`, `data`, and `time` if it does not premiere at 19:30 IST).
2. Create `site/data/<id>.json` following `chai.json`: `stops` (each with `t` = timestamp in the video, `sources` keys, optional `photo` (without one, `icon` names a drawing in `site/js/scenes.js`), and `geo` = list of `{name, country, lat, lon}`), `myths`, `sources`.
   The YouTube link only goes live on the site once the premiere time (episode `date` at `time`, default 19:30 IST) has passed.
3. Put images in `site/img/`. Push to `main` and the site redeploys.

Rows without a `data` file show as "Scheduled" / "Ticket not issued yet".

## Run locally

```bash
cd site && python3 -m http.server 8000
```

Then open http://localhost:8000.

## Tech

Plain HTML, CSS and JavaScript, with no build step and no dependencies.
Deployed by `.github/workflows/pages.yml`.
