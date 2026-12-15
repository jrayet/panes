# re-start

a tui-style browser startpage paired with a matching pure-css Safari user stylesheet for DuckDuckGo, built with Svelte. Forked and heavily customized from [refact0r/re-start](https://github.com/refact0r/re-start).

**live page:** <https://jrayet.github.io/re-start/>

<img width="1732" height="1078" alt="Screenshot 2026-12-15 at 17 56 01" src="https://github.com/user-attachments/assets/e29c8fcc-b700-42ae-bc6f-5d2a6c79f528" /><img width="1776" height="1122" alt="Screenshot 2026-12-15 at 17 53 39" src="https://github.com/user-attachments/assets/2c9b9ff1-082c-41f0-8c9a-771c3d67f602" /><img width="1776" height="1122" alt="Screenshot 2026-12-15 at 17 54 17" src="https://github.com/user-attachments/assets/082ed5d7-cca7-4c40-a8da-c16ba2eee3a3" /><img width="1776" height="1122" alt="Screenshot 2026-12-15 at 17 54 41" src="https://github.com/user-attachments/assets/f09c8595-62de-4c7a-b840-1063782d183d" />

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
