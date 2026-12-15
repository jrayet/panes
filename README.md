# re-start

a tui-style browser startpage paired with a matching pure-css Safari user stylesheet for DuckDuckGo, built with Svelte. Forked and heavily customized from [refact0r/re-start](https://github.com/refact0r/re-start).

**live page:** <https://jrayet.github.io/re-start/>

<!-- Replace or add screenshots under files/ -->
<!--
![startpage light](files/startpage-light.png)
![startpage dark](files/startpage-dark.png)
![duckduckgo results](files/ddg-results.png)
![duckduckgo images](files/ddg-images.png)
-->

## what's included

### startpage (`re-start`)
- **auto ivory / gruvbox theme** — follows system light/dark mode (`#faf9f5` Ivory light, `#282828` Gruvbox dark) with `Geist Mono Variable`, flat `2px` borders (`4px` accent highlight on hover/focus), and Safari-native `Start Page` tab icon & title.
- **DuckDuckGo search bar** — inline `all` / `images` toggle that launches directly into Web or Images search.
- **modular widget catalog** — open **settings** (hover bottom-right corner) to add, duplicate, reorder, resize (`auto` / `half` / `full`), or remove widgets:
  - `search`, `datetime` (multi-timezone), `stats`, `weather` (with Nothing OS dot-matrix weather icon), `tasks` (local / Todoist / Google Tasks with natural date parsing), `links` (with Simple Icons + hotkeys)
  - `solar clock` (sun arc & daylight progress), `calendar`, `countdown` (`name DDMMYYYY`), `pomodoro`, `scratchpad`, and `custom` (sandboxed HTML/CSS)
- **vim-style keyboard navigation**:
  - `h` / `j` / `k` / `l` — move between cards (and between items once inside a card)
  - `Enter` — enter the selected card / activate focused item
  - `Esc` — exit card, unfocus search/inputs, or clear selection
  - `/` — focus search bar · `a` — new task (inside Tasks) · `e` — edit focused task

### DuckDuckGo Safari user stylesheet ([`safari/ddg-minimal.css`](safari/ddg-minimal.css))
Zero-extension CSS reskin of DuckDuckGo (`start.duckduckgo.com`, Web results, and Images) to match the startpage:
- Same auto Ivory Light / Gruvbox Dark palette, embedded `Geist Mono Variable` (`data:` woff2 URI), `30px` edge padding, and `1400px` centered board.
- Variable-width justified flexbox result rows with unified whole-card click targets, theme-native `01`/`02`/`03` rank badges, and full-width sitelink hero cards.
- Matching `all` / `images` toggle inside the search bar, full-width `more results` / `show more` buttons, staggered card fade-in, fixed bottom scroll fade, and hidden scrollbars.
- Pure-CSS 3-row ASCII clock spinner replacing DuckDuckGo's loading indicators.

## Safari setup

### 1. set the startpage as your homepage / new tab
1. Open **Safari → Settings (`⌘,`) → General**.
2. Set **Homepage** to `https://jrayet.github.io/re-start/`.
3. Set **New windows open with** and **New tabs open with** to **Homepage**.

### 2. apply the DuckDuckGo user stylesheet
1. Download [`safari/ddg-minimal.css`](safari/ddg-minimal.css) (e.g. save it to `~/Documents/ddg-minimal.css`).
2. Open **Safari → Settings (`⌘,`) → Advanced → Style sheet → Other…** and select `ddg-minimal.css`.
3. *(Optional)* Enable **Infinite Scroll** at <https://duckduckgo.com/settings> if you want Web results to auto-load like Images.

## development / build from source

1. Clone this repo and install dependencies:
   ```bash
   npm install
   ```
2. Run locally in dev mode (`http://localhost:5173`):
   ```bash
   npm run dev
   ```
3. Run unit tests and production build:
   ```bash
   npm test
   npm run build
   ```

## credits

- Upstream startpage: [refact0r/re-start](https://github.com/refact0r/re-start)
- Font: [Geist Mono](https://vercel.com/font)
- Weather data: [Open-Meteo](https://open-meteo.com/)
