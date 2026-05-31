**Project: Boardgames Visualization (Task 2)**

**Overview:**
- Repository contains a Node + Webpack template adapted for a university visualisation assignment (Task 2). The goal is to implement three sub-tasks:
  - Explore (2.1): overall dataset exploration visualizations
  - Compare / Group (2.2): LDA dimensionality reduction and visualization
  - Interaction (2.3): LDA parameter exploration and UI

**How to run (dev):**

- Install dependencies:

  ```bash
  npm install
  ```

- Start dev stack (backend + webpack dev server):

  ```bash
  npm run dev
  ```

- Open: `http://localhost:3000` and use the sidepanel button "Load boardgames" to fetch the preprocessed summary and render visualizations.

**Presentation slides (local)**

- A simple Reveal.js slide deck is provided at the repository root: `slides.html`.
- Open it with a static server or via `file://` (the dev server does not serve this file by default).

```bash
npx http-server -c-1 . -p 8080
# then open http://localhost:8080/slides.html
```

Include screenshots from the running demo into the slides before presenting.

**Files added/modified (quick refs):**
- `src/_server/websocket.js` — added a `getBoardgames` socket listener that reads `boardgames_100.json`, computes playtime bins, rating-by-players buckets, and a scatter summary, and emits `boardgamesSummary`.
- `src/_public/explore_viz.js` — D3 helpers: `drawPlaytimeHistogram`, `drawRatingByPlayers`, `drawPlaytimeRatingScatter`.
- `src/_public/index.js` — wired UI button `load_boardgames_button` to emit `getBoardgames` and listen for `boardgamesSummary`.
- `src/html/template.html` — added `Load boardgames` button in sidepanel.
- `scripts/test_get_boardgames.cjs` — small Node test script to request `boardgamesSummary` and print a sample payload.

**Task 2.1 — Explore (what I did)**

- Implemented server-side summary for `boardgames_100.json` which produces:
  - `bins`: playtime buckets (0-30, 30-60, 60-120, 120-300) with `count` and `avgRating`.
  - `ratingByPlayers`: buckets for player counts (`1`, `2`, `3-4`, `5+`) with `count` and `avgRating`.
  - `scatter`: lightweight array of objects with `{ title, avgPlaytime, rating, reviews, minplayers }` for scatter/dot plotting.

- Created D3 drawing helpers in `src/_public/explore_viz.js`:
  - `drawPlaytimeHistogram(bins)` — draws bar histogram in `#barchart_svg`.
  - `drawRatingByPlayers(data)` — draws bucketed average rating bars in `#scatterplot_svg`.
  - `drawPlaytimeRatingScatter(data)` — overlays a scatter of `avgPlaytime` vs `rating` into `#barchart_svg` area.

- Wired client UI in `src/_public/index.js`: clicking the `Load boardgames` button emits `getBoardgames` and the client listens for `boardgamesSummary` to call the three drawing helpers.

**Task 2.1 — Results / Verification**

- I validated the end-to-end flow using `scripts/test_get_boardgames.cjs` which connected to the running server and received a payload with `bins`, `ratingByPlayers` and `scatter` (sample output printed). Example `bins` output:

  - `[{ range: '0-30', count: 2, avgRating: 8.0895 }, { range: '30-60', count: 12, avgRating: 7.9263 }, ... ]`

- On the browser, opening the app and clicking `Load boardgames` will now render the three visualizations (histogram, rating-by-players bars, and playtime×rating scatter). The visuals are implemented in `src/_public/explore_viz.js`.

**Task 2.2 — LDA (implemented)**

- Implemented client-side LDA in `src/_public/lda.js` using `ml-matrix`.
- Added server socket listener `getBoardgamesFull` that emits the full processed dataset (`boardgamesFull`) for client-side LDA preprocessing.
- UI controls in the sidepanel: `label_field` (category or designer), `lda_components` (1–3), and `Run LDA` button.
- The client caches `boardgamesFull`, runs `computeAndProject(...)`, and visualizes the projection with `drawLDAScatter`.

**Task 2.3 — Interactions (implemented)**

- Controls allow changing the LDA label field, toggling numeric/mechanics features, and selecting number of components.
- Re-compute happens client-side for responsiveness.

**How to run LDA in the app**

1. Start the dev stack:

```bash
npm run dev
```

2. Open `http://localhost:3000`.
3. Click `Load boardgames` (optional for LDA).
4. Click `Run LDA` to project and render the LDA scatter.

**Notes on implementation**
- Feature construction: z-scored numeric features (`avgPlaytime`, `rating`, `minplayers`, `log(reviews+1)`), one-hot for primary category, multi-hot for mechanics.
- LDA implementation: compute `Sw` and `Sb`, solve generalized eigenproblem via `EVD` (`ml-matrix`), project with top eigenvectors.
- Visualization: colored scatter with tooltip for `title`, `label`, `rating`, `playtime`.

**5-tuplas (visualizações)**

1) **Playtime histogram**
  - Data: `avgPlaytime`, count, `avgRating`
  - Task: distribution + compare bins
  - Encodings: x=bin, y=count, color=orange, tooltip=avgRating
  - Transform: binning + aggregation (count, mean)
  - Interaction: hover tooltip

2) **Rating-by-players bars**
  - Data: `minplayers` bucket, `avgRating`, count
  - Task: compare average rating across player buckets
  - Encodings: x=bucket, y=avgRating, tooltip=count
  - Transform: bucket + aggregation (mean, count)
  - Interaction: hover tooltip

3) **LDA projection (scatter)**
  - Data: LDA components, label (`category` or `designer`), `rating`, `avgPlaytime`
  - Task: cluster/compare groups and outliers
  - Encodings: x=LDA1, y=LDA2, color=label, tooltip=rating/playtime
  - Transform: z-score + one/multi-hot + LDA projection
  - Interaction: hover tooltip, label/feature toggles

**Presentation slides (local)**

- `slides.html` is served via a static server or opened with `file://`.
- Example:

```bash
npx http-server -c-1 . -p 8080
# then open http://localhost:8080/slides.html
```

---
Updated on 2026-05-28.
