# Yinran Zhu — Portfolio

Personal portfolio served by GitHub Pages at <https://friedfishzyr.github.io>.

Plain HTML and CSS. No framework and no build step. Edit a file, refresh the browser.

JavaScript is four dependency-free files loaded with `defer`: `js/shell.js` (every page: the header, its menus, the footer's work list and the link to the next piece), `js/home.js` (Home), `js/article.js` (the contents bar on the four pieces under `work/`) and `js/mufin-generation.js` (the walkthrough demo on the MuFIN Generation article). The only requests any of them makes are `home.js` re-reading the four cover files from this site (see "Change a cover"), and every page still reads completely with JavaScript off.

The design source is the Figma file **YinranZhu_Portfolios**, page **Portfolio**:

| Page | Figma frame | File |
|---|---|---|
| Home | `74:249` (superseded: the current Home was built in code, see below) | `index.html` |
| MuFIN Pathway Analysis article | `6:41` (superseded: rebuilt in code on the MuFIN Generation layout) | `work/mufin/index.html` |
| KeyPalette case study | `29:249` (superseded: rebuilt in code on the shared article layout) | `work/keypalette/index.html` |
| MeArm case study | `82:257` (superseded: rebuilt in code on the shared article layout) | `work/mearm/index.html` |
| MuFIN Generation article | `144:652` | `work/mufin-generation/index.html` |

Case studies live under `/work/…` so they never collide with the KeyPalette app itself at `/KeyPalette`.

## Preview locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Use a server rather than opening the files directly: links and images use site-root paths such as `/css/base.css`, which only resolve over HTTP.

## Project layout

```
index.html                 Home
work/mufin/index.html      MuFIN Pathway Analysis article (what learners did after the feedback)
work/keypalette/index.html KeyPalette case study
work/mearm/index.html      MeArm case study
work/mufin-generation/index.html  MuFIN Generation article (how the feedback was generated)
404.html                   "Page not found" (GitHub Pages serves it automatically)
DESIGN.md                  The design principles and decisions to keep true when changing the site
css/base.css               Shared: reset, .wrap layout column, focus styles, reduced motion
css/shell.css              Shared by every page: colours and fonts, the header, the drawn slash, the footer
css/home.css               Home and 404: the statement, the work grid, About (white page in ink and grey)
css/article.css            Shared by all four pieces: lead row, reading column, figure cards, captions, next-piece link, contents bar (Geist / Geist Mono / Source Serif 4)
css/case-study.css         Shared by the three case studies (MuFIN Pathway, KeyPalette, MeArm): stat row, topic grids, steps, rows, callouts, screenshot cards, colour legend, wide figure tier
css/mufin.css              MuFIN Pathway Analysis only: its own figures and modules
css/mearm.css              MeArm only: the sketch figure and the three diagnostic states
css/mufin-generation.css   MuFIN Generation only: its figures and the walkthrough demo
js/shell.js                Every page: header name-to-monogram on scroll, Work and Contact menus, mobile menu, the footer's work list, the next-piece link. Holds the one list of pieces
js/home.js                 Home only: the study / design / build filter, cover motion
js/article.js              All four pieces: the contents bar that slides out from under the header once the contents rail scrolls away
js/mufin-generation.js     MuFIN Generation only: the scripted walkthrough demo
assets/covers/             The four cover illustrations shown in Home's work grid (SVG, 16:9)
assets/mufin/              MuFIN charts, diagrams and artifact thumbnails (SVG)
assets/keypalette/         KeyPalette screenshots (WebP) and keyboard art (SVG)
assets/mearm/              MeArm screenshots (WebP)
assets/og/                 1200×630 link-preview images (Slack, LinkedIn, …)
favicon.svg, favicon-32.png, apple-touch-icon.png
.nojekyll                  Tells GitHub Pages to serve the files as-is
```

Every page is white and keeps the interface in ink and grey: no accent colour on links, labels, hovers or focus rings. Colour is reserved for the cover art, for screenshots, and for figures where it means something (in the Generation figures, teal is the correct distance and red the mistaken one; in the Pathway charts, red marks the 32 mismatch cases; in the MeArm diagnostics, amber is a caution and red a stop).

The four pieces under `work/` share one layout. Stylesheets stack in this order, and each page links only the ones it needs:

1. `base.css` (every page): reset and accessibility basics.
   `shell.css` (every page, right after it): colours, fonts, the header, the slash and the footer.
2. `article.css` (all four pieces): the page shell. Edit this to change the title block, contents rail, metadata rail or captions everywhere. (The header and footer are in `shell.css`, shared with Home.)
   - The title is left-aligned at the page edge with a slashed line under it (`<p class="lead__kind slashes">`: project, then kind).
   - In the HTML the order is title, contents, Figure 1, summary, metadata. That is the order phones show; wide screens move the metadata into the right-hand rail.
   - Figures sit straight on the white page. A figure's frame is its `.card` (white, hairline border); `.mat` is only the wrapper around a figure's cards and has no colour of its own.
3. `case-study.css` (the three case studies): the modules a case study is built from. Each section starts with its `<h2>`, then a slashed line (`<p class="sec__tag slashes">`) with the section number and its short name from the contents list. The text modules share one look (a rule on top, an 18px title, 16px text); the top of the file says which get an ink rule and which a grey one.
4. The page's own file, only for what no other page has. KeyPalette needs none.

Every page has the same header and footer (`shell.css`, with the behaviour in `shell.js`). The YZ mark and the name sit on the left and plain text links on the right; once you scroll, the bar tightens, a hairline appears under it and the name folds back into the mark. The mark is an inline SVG drawn as one pen line, its Y's arm and Z's diagonal at the site's 42° slash angle (see `.brand` in `shell.css`); once a visit it draws itself (the `plot` class, set by the small script in each page's `<head>`). The favicons are the same mark. On the four pieces the bar is slimmer (64px, set in `article.css`) because the contents bar sits right under it, and each piece ends with a link to the next one.

The header and footer markup is the same block in all six HTML files, marked "the same on every page". It holds no list of pieces: `shell.js` has that list once, at the top of the file, and fills the Work menu, the footer's Work column and the next-piece link from it. The Contact menu is copied from the Contact column of the footer on the same page.

Three things on Home are its own, and new work should follow them:

- **The statement is the filter.** In "I study what learners do with AI feedback, then design and build what they need next", the words *study*, *design* and *build* are marked with `data-skill`. `home.js` turns each into a button: pointing at one fades the pieces that don't show it, pressing it keeps only the ones that do, and pressing it again shows everything. These three words are the only filter. The bar above the grid says what is showing ("2 pieces / study") and, while a word is picked, has a "Show all" button. Each card says what it shows in `data-skills`, for example `data-skills="design build"`. The sentence is split into three `statement__line` spans, which are its three lines on wide screens; keep the split at phrase breaks if you reword it.
- **The slash separates.** Items in a line (the line under the statement, a card's kind and date, a card's proof line) are separated by a drawn 42° slash, `<span class="sl" aria-hidden="true"></span>`, not a typed "/" or "·". A line that may wrap has the class `slashes` (in `shell.css`), and in it the slash sits inside the item it introduces (`<p class="slashes"><span>React app</span> <span><span class="sl" …></span>13 layouts</span></p>`), so a wrapped line never starts with a slash. The 404 page uses the same slash for the zero in "404".
- **Each card ends in proof.** A card is a title, a line with its kind and date, the cover, one sentence, and a `piece__proof` line of three or four short facts (a method, a sample size, a test count). Every fact on that line must be one the piece's own page states; update the card when the page changes.
- **The covers move.** Pointing at a card plays its cover: the coral point slides down the curve into the dashed ring, the pathway's main band fades to leave the red strand, the keycaps swap colours, the robot arm swings across its sweep. The rules are under "Cover motion" in `home.css` and are switched off for people who ask for reduced motion.

## Edit text

All copy is in the HTML files. Open the page, find the sentence and change it. A few things to know:

- **Small uppercase labels are typed in sentence case.** Labels like "SUMMARY" or "FIGURE 1" are written as `Summary` and `Figure 1` and uppercased by CSS (`text-transform`). Type them normally.
- **The walkthrough on MuFIN Generation** sits at the end of section 05, where the two conditions it switches between have just been explained. It keeps `id="demo"`, which the "Walkthrough" link in the metadata rail points to.
- **Special characters.** Write `&amp;` for &, and `&lt;` / `&gt;` for < and >. Curly quotes (“ ” ’), arrows (→) and dashes (—, –) can be typed directly.
- **Double spaces around "·"** in labels like `KeyPalette  ·  Product design + engineering` are intentional. Those elements have `class="pre"`, which keeps the spacing.
- **Contents list on the four pieces.** The rail beside Figure 1 uses short labels ("Method", "Results"), not the full section headings. Each label is written twice near the top of the page: once in `<nav class="toc">` and once in `<details class="toc-mini">` (the version phones show). Change both. The contents bar under the top bar copies the first list.
- **Page title and link preview.** Each page's `<head>` has a `<title>`, a `<meta name="description">` and `og:*` tags. Update them if you change a headline. Home's preview image (`assets/og/home.png`) has the statement written in it, so it needs redrawing when the statement changes.

## Update the résumé

The Resume links (in the header and the footer of every page) point to the résumé PDF on Google Drive. To update it without changing the link, open the file in Drive and use "Manage versions" → "Upload new version". If you share a different file instead, search the HTML files for `drive.google.com` and update the address. Keep the file shared as "Anyone with the link can view".

Contact emails are written in the footer of every page (six HTML files; search for the address to change it everywhere). The header's Contact menu copies them from there. The Gmail address is labelled "Jobs" and the CMU address "School".

PDF files in this folder are ignored by git (`.gitignore`), so a résumé kept here stays on this computer and is not published.

## Swap an image

1. Export the new image at **2×** the size it appears on the page (for example, 1224×764 for a 612×382 slot).
2. Convert it to WebP. <https://squoosh.app> works well: WebP, quality about 80.
3. Save two files in the page's folder under `assets/`: a 1× and a 2× version, e.g. `assets/keypalette/06-compare-612.webp` and `…-1224.webp`. The simplest option is to overwrite the existing files with the same names.
4. If the file names change, update the `<img>` tag: `src`, `srcset`, and `width`/`height` (the 1× size, which prevents layout jumps while loading).
5. Update the `alt` text so it describes the new image.

Vector art (keyboard, MuFIN charts and diagrams) is SVG. Export it from Figma as SVG with **Outline text** turned on, so it looks the same without web fonts. The text inside these SVGs is converted to shapes, so it can't be edited in the HTML. To change a chart label, edit it in Figma and re-export the SVG. Keep the file name the same and the page picks it up.

On phones, wide charts and drawings scroll sideways inside their own box (`class="scroll-x"`) instead of shrinking until the text is unreadable. The `--min` value on that box sets how wide the chart stays. Give each such box `tabindex="0" role="region" aria-label="…"` so it can be scrolled from the keyboard; `js/article.js` takes those off again on screens wide enough to show the whole chart, so there is no empty keyboard stop. While a box does scroll, the same script marks which sides have more to show (`data-more`), and `article.css` fades those sides out as the cue. The charts under `assets/mufin/` are exported from Figma with their text turned into outlines, so they cannot be re-flowed for phones in code; a phone-sized version of a chart has to be drawn and exported there.

## Change a cover

Each piece has one cover illustration, shown in the work grid on Home. The drawings live in the Figma file **YinranZhu_Portfolios**, page **Arts**, as four 1600×900 frames. They share one recipe: a flat pale background and one or two simple shapes cut from 24px graph paper, in three or four colours.

To change one, edit its frame in Figma, export the frame as SVG with **Include "id" attribute** turned on, and save it over the file of the same name in `assets/covers/` (`mufin-generation.svg`, `mufin-pathway.svg`, `keypalette.svg`, `mearm.svg`). Keep the frame at 1600×900 so it fills its slot. If the drawing changes meaning, update its `alt` text in `index.html`.

The hover motion finds the moving parts by their Figma layer names, which the export writes as ids. Keep these names, or that cover stops moving (it still shows, just still):

| Cover | Layers the motion uses |
|---|---|
| `mufin-generation.svg` | `right-point` (the solid coral point) |
| `mufin-pathway.svg` | `most-episodes` (the dark band) |
| `keypalette.svg` | `blue-key`, `cream-key`, `coral-key`, each holding `…-key-body` and `…-key-dish` |
| `mearm.svg` | `arm` |

If you move or reshape one of these parts, the numbers in the "Cover motion" rules in `home.css` need to follow: the curve the point rides, the arm's pivot and angles, and the keycap colours are written there.

## Add a new case study

1. Copy an existing case study folder, e.g. `work/keypalette/` → `work/new-project/`. KeyPalette is the plainest one: it uses only the shared stylesheets.
2. Build the page from the shared modules first (see `case-study.css` for the list: stat row, topic grid, steps, rows, callout, labelled note, screenshot cards, colour legend). Only if the page needs something none of them covers, create `css/new-project.css` and link it last.
3. In the new `index.html`:
   - update `<title>`, the meta description, the `og:*` tags and the `canonical` URL,
   - keep exactly one `<h1>`,
   - write the contents list twice (see "Edit text"), with short labels,
   - number the sections `s01`, `s02`, … so the contents links and the contents bar find them.
4. Put images in `assets/new-project/`, a 1200×630 preview image in `assets/og/new-project.png`, and a 1600×900 cover in `assets/covers/new-project.svg` (see "Change a cover").
5. Add one entry to the list of pieces at the top of `js/shell.js` (most recent first). That puts it in the Work menu, the footer and the next-piece chain on every page.
6. Add a card to the work grid on Home (`index.html`; most recent first, with `data-skills` listing which of `study`, `design` and `build` it shows) with a proof line, and update the "4 pieces" count. A new cover is a still image unless you give its `<img>` a `data-cover` name and write motion rules for it in `home.css`.

## Accessibility and performance checklist

- One `<h1>` per page, headings in order (h1 → h2 → h3).
- Every `<img>` has `alt` text, `width` and `height`. Images below the first screen use `loading="lazy"`.
- Interactive elements show a visible focus ring when tabbing (`:focus-visible` in `base.css`).
- Motion respects `prefers-reduced-motion`.
- Motion uses the timings and curves named at the top of `css/shell.css` (`--t-fast`, `--t-ui`, `--t-shell`, `--ease-out`, `--ease-move`); the comment there says which is for what. Menus fade in over 0.2s and close at once. Buttons answer a press (`:active`). Hover styles on buttons sit inside `@media (hover: hover)` so they do not stay on after a tap on a touch screen.
- Anything you can tap is at least 44px tall on screens up to 820px wide, where the header has folded into a menu button.
- Check new pages at 1440px, 1024px, 768px and 390px wide: nothing should scroll sideways.

## Deploy

GitHub Pages publishes the `main` branch from the repository root. Push to `main` and the site updates within a minute or two.
