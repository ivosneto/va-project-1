# Presentation Outline — Boardgames Visualization (Task 2)

Slide 1 — Title
- Project: Boardgames Visualization
- Course, author, date

Slide 2 — Objectives
- Explore dataset and provide interactive comparisons using LDA
- Tasks: 2.1 Explore, 2.2 LDA projection, 2.3 LDA parameter interactions

Slide 3 — Dataset
- `boardgames_100.json`: top 100 boardgames, features: playtime, rating, reviews, categories, mechanics, players
- Short data sample (titles + key stats)

Slide 4 — Task 2.1 — Exploration
- Server-side preprocessing: playtime bins, rating-by-player buckets, scatter summary
- Visuals: playtime histogram, rating-by-players bars, playtime×rating scatter
- Screenshot / notes

Slide 5 — Task 2.2 — LDA
- Client-side LDA implementation (ml-matrix)
- Feature engineering: z-scored numeric features + category/mechanics encoding
- Visualization: 2D projection colored by group (primary category)
- Screenshot / interpretation pointers

Slide 6 — Task 2.3 — Interactions
- Controls: choose label field, include/exclude numeric/mechanics, number of components
- Live re-computation client-side for responsiveness

Slide 7 — 5-tuplas (required)
- Playtime histogram: Data=avgPlaytime/count/avgRating, Task=distribution, Encodings=bin→x/count→y, Transform=bin+aggregate, Interaction=tooltip
- Rating-by-players: Data=minplayers/avgRating/count, Task=compare buckets, Encodings=bucket→x/avgRating→y, Transform=bucket+aggregate, Interaction=tooltip
- LDA scatter: Data=LDA1/LDA2/label/rating/playtime, Task=cluster/compare, Encodings=xy+color, Transform=z-score+one/multi-hot+LDA, Interaction=tooltip+controls

Slide 8 — Results & Observations
- Example findings (clusters by category, notable outliers)
- Performance notes (100 samples, near-instant LDA)

Slide 9 — Next steps
- Improve feature selection, add PCA baseline, tune pre-processing
- Add export, more polished UI and slides

Slide 10 — Demo
- Steps to reproduce: `npm install`, `npm run dev`, open app, `Load boardgames`, `Run LDA`

Slide 11 — Q&A
- Contact / repo link

*Notes:* capture screenshots from the running app after final styling. Use this outline to create slides in PowerPoint or Google Slides.
