# History Of ___?

The companion website for **History Of**, a weekly stick-figure history channel: everyday things, told from India's side.
Every episode is a railway line; every dated claim is a stop with its sources.

Live site (after Pages is enabled): https://harikrish92.github.io/historyof/

## What's on the site

Play first, then watch, then read. Made for tablets, and checked on phones, laptops and projectors.

- **Home**: roll the story cube or pick a story from the shelf.
- **Games** (`#snakes-ladders`, `#chai`): every episode gets three quick games built from its JSON: *Fix the timeline*, *Picture puzzle* and *Myth or history?* (`#chai/order`, `#chai/jigsaw`, `#chai/myth`).
- **Climb the board** (`#snakes-ladders/board`): the 3D game. Play the old Indian board, then the 1892 London one, and compare. Devices without WebGL get a flat board; anyone can switch with *Flat board*.
- **Hands-on 3D games**: *Make the chai* (`#chai/brew`), *The foam lab* (`#shampoo/foam`), *Cloth inspector* (`#pyjamas/market`), *Crystal kitchen* (`#candy/crystal`), *The button box* (`#buttons/button`) and *Diamond workshop* (`#diamonds/cut`). Every step also works from the buttons alone, so they run without WebGL.
- **Watch**: each game ends with the video at the second that explains it, inside the page.
- **Stamps**: one per game, stored only in this browser. No login, no tracking, no outside requests until a video is opened.
- **Class mode**: big text, two to four teams, a score bar and *Reveal the answer*. Keys: Space rolls; 1 2 3 or A B C answer; M or H for myth or history; → for next.
- **Full story** (`#chai/story`, and deep links like `#chai/s1848`): the stop-by-stop page with every source, reached from *Explore deeper*. Everything below lives there or on the home page.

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
   For the games: give each myth a `stop` (the stop its video clip is at) and add three `truths` (`q`, `a`, `stop`) in the same file.
   Optional per stop: `clue` (one line with no date, for the timeline game) and `kid` (a short, simple version of the story). Without them the games use the title and place.
   `"game"` names the episode's big 3D game. Leave it out until there is one; the quick games work without it.
   If the stills have the year printed on them, set `"stillsShowYear": true` so the timeline game crops it out.
3. Put images in `site/img/`. Push to `main` and the site redeploys.

Rows without a `data` file show as "Scheduled" / "Ticket not issued yet".

## Run locally

```bash
cd site && python3 -m http.server 8000
```

Then open http://localhost:8000.

## Tech

Plain HTML, CSS and JavaScript, with no build step.
`js/app.js` (home, story pages, routing), `js/play.js` (games, stamps, class mode), `js/board.js` (board rules), `js/board3d.js` and `js/board2d.js` (how the board is drawn), `js/lab.js` (steps and words of the hands-on games), `js/labscenes.js` and `js/stage3d.js` (their 3D).
Fonts and three.js are kept in the repo so school networks need nothing else. three.js loads only when the 3D board opens.
`js/vendor/three.js` is three 0.188.0 cut down to what `board3d.js`, `stage3d.js` and `labscenes.js` use. If you use a new three.js class, rebuild it: write `export {…names} from 'three';` to a file and run `npx esbuild file.js --bundle --minify --format=esm --outfile=site/js/vendor/three.js`.
Deployed by `.github/workflows/pages.yml`.
