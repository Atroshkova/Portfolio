# Anastasia Troshkova — Website

## Pages

The whole site is dark: background `#151515` (`--bg`), white text (`--fg`), and
the grey text is white at 58% opacity (`--text-soft`).

**`index.html`** — the entire page is the hero: a single film photo, pinned
in place while you scroll through it, panning only as far as you actually
scroll. "Anastasia Troshkova" is yellow and is the only link on the page — it
surfaces whenever the cursor moves (and fades away after 3 seconds of
stillness, staying while you hover it) and opens **`main.html`** in a new tab.

**`main.html`** — the main page: black and empty, only the menu on the left.
Everything in the menu then switches pages inside this same tab.

**`works.html`** — the menu plus one right-hand column that switches between
two views (by URL hash, so the menu works from every page):
- **Notes** (`works.html#notes`) — plain, non-clickable entries; the code
  (A001, A002 …) is white and the note follows on the same line in grey, like
  one sentence. Hovering a note shows its photo in the middle of the screen.
- **Selected Works** (`works.html#works`) — only the title, the year and the
  type of each work (no description). Hovering a work lights up its title in
  yellow and shows its photo in the middle of the screen (only works with a
  photo or a `preview` still show one). A title opens `project.html`, or the
  work's own `link` if it has one (A Testimony of Birdwatching does).

**The menu** (same on every page, built by `js/menu.js`): About · Selected
Works · Notes · Archive · CV. CV opens the CV on Google Drive in a new tab
(the address is at the top of `menu.js`). Every hyperlink turns yellow on
hover.

**`about.html`** — the same fixed-menu shell, with the bio/contact/
exhibitions/education content as the (single, non-switching) pane.

**`archive.html`** — a completely different, fullscreen photo viewer: one
photo fills the entire browser window at a time, arrow keys / on-screen
tap zones / swipe move left–right through every photo from every work, in
sequence. No menu, no captions — a plain `×` in the corner returns to
`works.html`.

**`project.html`** — laid out after `Project_page.pdf`: the photos/video sit
in one wide column in the middle (the only thing that scrolls), the text
column on the right is pinned to the screen — title, year + type, and the
full description (paragraphs separated by a blank line in `works-data.js`).
Video plays in place with a normal player (a `preview` still is its poster);
photos keep their own proportions and open large on click. There's no breadcrumb.

## Font

The whole site uses **Inter** and nothing else. The font files are bundled in
`fonts/` (the variable font, all weights; SIL Open Font License, licence in
`fonts/Inter-LICENSE.txt`) and declared at the top of `css/style.css`, so it
looks the same on every machine and doesn't need Google Fonts. It's applied
through the `--font` variable.

## Structure

```
FILE THIS/
├── index.html         — hero only
├── works.html          — menu + Notes/Selected Works
├── about.html
├── archive.html
├── project.html
├── css/
│   └── style.css
├── fonts/            — Inter (variable font) + its licence
├── js/
│   ├── works-data.js   — all works: title / url / medium / venue / images / video / date / description
│   ├── notes-data.js    — Nastya's notes: date + text (+ optional image, shown on hover)
│   ├── menu.js              — the shared menu + list of works under Selected Works
│   ├── hero.js            — film-pan + grain (index.html)
│   ├── works.js            — menu switching + Notes/Works panes (works.html)
│   ├── viewer.js            — the fullscreen photo flip (archive.html)
│   ├── project.js            — the individual project template (project.html)
│   └── cursor.js               — the dot cursor, shared by every page
├── images/
│   ├── film-strip.jpg    — the single hero photo
│   ├── grain/              — 8 real noise photographs used for the grain flicker
│   └── signature.svg
└── media/
    ├── 6-days.mp4
    └── circle.mp4
```

## How to edit

Everything about the works lives in `js/works-data.js` — same as before
(`title`, `url`, `medium`, `venue`, `images`, `videos`, `date`, `time`,
`text`). The order in the array is the order everywhere.

**Notes** — `js/notes-data.js`. Add `image: "..."` to a note to make it
show a photo on hover in the Notes pane; leave it out for a plain
text-only note.

**Layout from the mockup** — the menu, the right-hand column (Notes and
Selected Works) and the hover photo follow `Frame_8.pdf` (451 x 310) and
are scaled to the real screen width: 1 mockup unit = `100vw / 451`.
Three text sizes: titles (`--size-title`), running text (`--size-body`,
smaller) and the small year/type line (`--size-meta`). Titles are black,
everything under them is the soft grey (`--text-soft`); line spacing
is set by `--lh-title`, `--lh-list` and `--lh-body`; the gap between
entries is `--entry-gap` (7 units); the active/hover gold is
`--yellow` (the same yellow as the name on the hero). All of these are
variables at the top of `css/style.css`.

**Hover photo** — Selected Works shows `preview` if a work has one, else its
first `images` entry. 6 days and How to Choose a Side of a Circle only have
video, so they use stills in `images/previews/` (6 days is a crop of the
original video; swap in the frame you prefer). Works with neither show no photo.

**Yellow** — the exact color is the `--yellow` variable at the top of
`css/style.css`, currently `#FFE033` — picked to stay readable on the dark page, on the grey
text it replaces on hover, and over the film scan.

## Still to fill in

- **Exotic Gaze** and **Shapes** still have a placeholder description in
  `works-data.js`: their pages on anastasiatroshkova.cargo.site return a
  server error (503) every time. Every other description is the artist's own
  text copied from that site. **Dear Blanche** has no description there, so it
  has none here either.
- Most notes are still placeholders — replace with real ones.
- `venue` is only filled in for four works — add more as you confirm them.

---

## Earlier experiments

`index-a.html` through `index-g.html` (with matching `style-*.css` /
`script-*.js`) are earlier single-screen layout explorations from before
the site settled on the structure above. They're unrelated to the current
pages and can be deleted whenever you're ready to tidy up.
