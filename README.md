# Yinran Zhu — Portfolio

Personal portfolio served by GitHub Pages at <https://friedfishzyr.github.io>.

Plain HTML and CSS. No framework and no build step. Edit a file, refresh the browser.

The site loads plain JavaScript files with `defer`. All articles remain readable without JavaScript. The interactive atlas is a separate, self-contained preview of the extension.

The design source is the Figma file **YinranZhu_Portfolios**, page **Portfolio**:

| Page | Figma frame | File |
|---|---|---|
| Home | `74:249` (superseded: the current Home was built in code, see below) | `index.html` |
| MuFIN Pathway Analysis article | `6:41` (superseded: rebuilt in code on the MuFIN Generation layout) | `work/mufin/index.html` |
| KeyPalette case study | `29:249` (superseded: rebuilt in code on the shared article layout) | `work/keypalette/index.html` |
| MeArm case study | `82:257` (superseded: rebuilt in code on the shared article layout) | `work/mearm/index.html` |
| MuFIN Generation article | `144:652` | `work/mufin-generation/index.html` |

The featured project [Constellation Unfold](work/constellation-unfold/index.html) uses the shared article layout. The project comes first in the featured section on Home and belongs to the Design and Build filters. Visitors can open the project or play a 37-second introduction to the three constellations. The [homepage film](assets/constellation-unfold/film.mp4) runs at 60 fps at 1760 × 1100. Both title cards use Mansalva, and the closing animation draws the extension icon. The closing section links to the GitHub repository for installation instructions. The film poster and article navigation share the same 16:9 Orion illustration. It sits inside the film’s 16:10 frame on Home.

The featured project [Tidal Forecast Mission](work/tidal-forecast-mission/index.html) uses the shared article layout with its own figures in `css/tidal-forecast-mission.css` and `js/tidal-forecast-mission.js`. It belongs to all three filters. The third featured project is [MuFIN Generation](work/mufin-generation/index.html).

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
work/constellation-unfold/index.html  Featured project for Stellarium Web
404.html                   "Page not found" (GitHub Pages serves it automatically)
DESIGN.md                  The design principles and decisions to keep true when changing the site
css/base.css               Shared: reset, .wrap layout column, focus styles, reduced motion
css/shell.css              Shared by every page: colours and fonts, the header, the drawn slash, the footer
css/home.css               Home and 404: the statement, the work grid, About (white page in ink and grey)
css/article.css            Shared by all pieces: opening, reading column, figure cards, captions, next-piece link, contents bar (Geist / Geist Mono / Source Serif 4)
css/case-study.css         Shared by the three case studies (MuFIN Pathway, KeyPalette, MeArm): stat row, topic grids, steps, rows, callouts, screenshot cards, colour legend, wide figure tier
css/mufin.css              MuFIN Pathway Analysis only: its own figures and modules
css/mearm.css              MeArm only: the sketch figure and the three diagnostic states
css/mufin-generation.css   MuFIN Generation only: its figures and the walkthrough demo
css/constellation-unfold.css  Constellation Unfold figures, workflow, comparison and demo styles
css/tidal-forecast-mission.css  Tidal Forecast Mission figures
js/shell.js                Every page: header scroll state, Work and Contact menus, mobile menu, the footer's work list, the next-piece link. Holds the one list of pieces
js/home.js                 Home only: featured slides and film, illustrated verbs, work filter and cover motion
js/article.js              All pieces: overview controls and the contents bar that appears after the reader passes Contents
js/mufin-generation.js     MuFIN Generation only: the live Figure 1 and the scripted walkthrough demo
js/constellation-unfold.js  Orion viewer, Cassiopeia parallax experiment and demo tabs
assets/constellation-unfold/  Illustrations, Mansalva font and license, captures, catalog credits and standalone atlas.html
assets/brand/              The hourglass avatar (yinran-hourglass.svg) and earlier marks
assets/covers/             The cover illustrations shown in Home's work grid (SVG, 16:9)
assets/mufin/              MuFIN charts, diagrams and artifact thumbnails (SVG)
assets/keypalette/         KeyPalette screenshots (WebP) and keyboard art (SVG)
assets/mearm/              MeArm screenshots (WebP)
assets/og/                 1200×630 link-preview images (Slack, LinkedIn, …)
favicon.svg, favicon-32.png, favicon.ico, apple-touch-icon.png
.nojekyll                  Tells GitHub Pages to serve the files as-is
```

Most pages use ink and grey on white. The header avatar is a brown hourglass on a yellow disc, and the three verbs on Home borrow those two colours. Elsewhere colour belongs to the covers, screenshots and figures. MuFIN Generation uses the warm paper and darker shades in `css/futures.css` with four sampled fills in `css/mufin-generation.css`. Lavender circles and sky blue squares mark the layered and non-layered groups. The retry chart uses sky blue for correct answers, gold for mistakes and warm grey for unobserved retries. The JSON and field notes share syntax colours. In the Pathway charts, red marks the 32 mismatch cases. In the MeArm diagnostics, amber is a caution and red a stop.

The pieces under `work/` share one layout. Stylesheets stack in this order, and each page links only the ones it needs:

1. `base.css` (every page): reset and accessibility basics.
   `shell.css` (every page, right after it): colours, fonts, the header, the slash and the footer.
2. `article.css` controls the opening, reading column, contents, project details and captions on all pieces. The header and footer live in `shell.css`.
   - Below the title, `.lead__kind` uses the project, kind and selected facts from Home. Keep numbers in sync and avoid repeating a number already featured in the opening diagram.
   - Use the same short project title on Home, in the article and in `js/shell.js`. The introduction (`.lead__deck`) explains what the tool does or what the study examined in plain language. The author's contribution (`.lead__role`) and shortcuts (`.lead__links`) stay visible above the first visual.
   - Product pieces open with the interface. MuFIN Pathway opens with a visual summary, and MuFIN Generation with a live Figure 1 (`initFigure1` in `js/mufin-generation.js`, which shares its graph with the walkthrough). Place `.lead__guide` after that first visual. MuFIN Generation also explains how the feedback was generated in a disclosure above the guide. Its two native disclosures hold the contents and project or study details on every screen size.
   - The pathway summary shows counts of observed retries after full credit. The SVG bands use one vertical unit per two retries. Figure 1 reports adjusted estimates across all scored retries, including other score groups.
   - Figures sit directly on the page. The `.card` frame uses the page colour and a hairline border. The `.mat` wrapper has no colour of its own.
3. `case-study.css` (the three case studies): the modules a case study is built from. Each section starts with its `<h2>`, then a slashed line (`<p class="sec__tag slashes">`) with the section number and its short name from the contents list. The text modules share one look (a rule on top, an 18px title, 16px text); the top of the file says which get an ink rule and which a grey one.
4. The page's own file, only for what no other page has. KeyPalette needs none.

Every page shares a header and footer in `shell.css` and `shell.js`. The 40px hourglass avatar and “Yinran Zhu” share one home link on the left. Each header carries the avatar as a small inline SVG (the same drawing as `assets/brand/yinran-hourglass.svg`), and CSS turns the hourglass over on hover. Keep the link’s accessible name “Yinran Zhu, home” when editing the artwork. The favicon and touch icon use the same hourglass.

On scroll the header gains a hairline and tightens on larger screens. The pieces use a 64px bar from the start (`article.css`) because the contents bar sits right under it. Each piece ends with a link to the next one.

From December 1 through January 6 in the visitor’s local time, snow falls automatically behind the introduction on Home. It collects on the line beside the piece count and can be brushed off. The snowflake beside the name turns the snow off and back on. Turning it back on briefly reveals a greeting and a Santa hat. With reduced motion, the button only shows the greeting and hat. The dates and animation live in `initHoliday` and `startSnow` in `js/home.js`.

The shared header and footer markup holds no list of pieces. `shell.js` has that list once, at the top of the file, and fills the Work menu, the footer's Work column and the next-piece link from it. The Contact menu is copied from the Contact column of the footer on the same page.

Home has five conventions.

- **Three pieces are featured.** They share one frame at the top of the work. Their titles sit under it as tabs. A stationary line marks the current title. The projects rotate every eight seconds. The cover drawings animate only on hover or keyboard focus. Pointing at the section or tabbing into it holds the timer. Choosing a piece, swiping or playing the film stops it, and the round button in the bar starts it again. Nothing moves by itself with reduced motion, and without JavaScript the three are listed in full. To feature a different piece, replace one `.feature` block and its `.featured__tab` in `index.html`, and move the old one to a card. The time is set by `featured-turn` in `home.css`.
- **The statement is the filter.** The words *study*, *design* and *build* are marked with `data-skill`. `home.js` turns each into a button and draws its line from the `verb-mark` template. Hover or keyboard focus highlights the line while leaving the projects at full contrast. Press a word to filter the pieces by `data-skills`. Press it again, use "Show all", or follow "All work" in the menu to reset the grid. Keep one clause in each `statement__line` so the two thoughts wrap independently on a phone.
- **The slash separates.** Items in a line (the line under the statement, a card's kind and date, a card's proof line) are separated by a drawn 42° slash, `<span class="sl" aria-hidden="true"></span>`, not a typed "/" or "·". A line that may wrap has the class `slashes` (in `shell.css`), and in it the slash sits inside the item it introduces (`<p class="slashes"><span>React app</span> <span><span class="sl" …></span>13 layouts</span></p>`), so a wrapped line never starts with a slash. The 404 page uses the same slash for the zero in "404".
- **Each card ends in proof.** A title, project, kind and date sit above the cover. Below it, give the same short summary as the article introduction. Follow it with a `piece__proof` line of three or four facts the article supports, such as a method, sample size or test count.
- **The covers explain the captions.** Mark the phrase each cover illustrates with `<em>` in `piece__desc`. Hover or keyboard focus underlines that phrase. On fine pointers the point returns to the mistake, 32 dots appear on the red branch, a thin outline selects the cream keycap, and a dashed outline preserves the arm’s starting pose. Touchscreens and reduced motion keep the original stills. One link on the title covers the whole piece.

## Edit text

All copy is in the HTML files. Open the page, find the sentence and change it. A few things to know:

- **Small uppercase labels are typed in sentence case.** Labels like "SUMMARY" or "FIGURE 1" are written as `Summary` and `Figure 1` and uppercased by CSS (`text-transform`). Type them normally.
- **The walkthrough on MuFIN Generation** sits at the end of section 03. Its text and the two feedback paths are in `js/mufin-generation.js`. Keep `#demo` and `#s06` for links from Figure 1 and MuFIN Pathway to the walkthrough and study results. The contents numbers follow reading order, independent of the older section IDs.
- **Special characters.** Write `&amp;` for &, and `&lt;` / `&gt;` for < and >. Curly quotes (“ ” ’), arrows (→) and dashes (—, –) can be typed directly.
- **Double spaces around "·"** in labels like `KeyPalette  ·  Product design + engineering` are intentional. Those elements have `class="pre"`, which keeps the spacing.
- **Contents list on the work pages.** Edit `.toc .toc__list` once per article. Use short labels such as "Method" and "Results" in section order. The contents bar under the header copies the same list.
- **Page title and link preview.** Update the `<title>`, `<meta name="description">` and `og:*` tags if you change a headline. The images in `assets/og/` for Home and both MuFIN pieces include the statement or title. Refresh those images when the wording changes. Home’s image also shows the three featured covers, so redo it when those change.

## Constellation Unfold

The opening figure uses eight stars from the extension’s Orion model. The illustration and the cover simplify the full model. Keep the eight positions, line data, CC BY-SA credits and distance estimates in sync with the source catalog. The hollow point on the belt has no distance estimate. The social preview doubles as the opening figure when JavaScript is disabled.

The Cassiopeia figure uses five positions from the catalog in a fixed camera frame. The slider moves the observer up to ten light-years to the left. The three silent H.264 demos show Stellarium Web with Constellation Unfold 1.0.0 installed, at 1760 × 1100 and 60 fps. Cassiopeia starts with Schedar and a live sky match. Orion goes from the atlas search to Betelgeuse on the sky map. Cygnus starts on Deneb’s card and compares the two scales after a drag to 90°. The handwritten annotations use Mansalva. When replacing the clips, update the media version in Figure 8. Keep the matching WebP posters in the same 16:10 framing. Only the visible chapter starts automatically. Reduced motion and data saver keep playback manual. The text below each video describes the action, and the native video controls work without scripts.

For local video seeking, use a static file server with HTTP byte-range support. Python’s simple HTTP server can play the movies sequentially but may jump to the beginning when you scrub.

The separate [atlas preview](assets/constellation-unfold/atlas.html) is the unmodified standalone HTML from Constellation Unfold 1.0.0, including its license notices. To update it, replace it with the standalone export from the extension project. The preview uses a simulated sky. Its search for “Betel” should open Orion and select Betelgeuse.

## Update the résumé

The Resume links (in the header and the footer of every page) point to the résumé PDF on Google Drive. To update it without changing the link, open the file in Drive and use "Manage versions" → "Upload new version". If you share a different file instead, search the HTML files for `drive.google.com` and update the address. Keep the file shared as "Anyone with the link can view".

Contact emails are written in the footer of every page (search for the address to change it everywhere). The header's Contact menu copies them from there. The Gmail address is labelled "Jobs" and the CMU address "School".

PDF files in this folder are ignored by git (`.gitignore`), so a résumé kept here stays on this computer and is not published.

## Swap an image

1. Export the new image at **2×** the size it appears on the page (for example, 1224×764 for a 612×382 slot).
2. Convert it to WebP. <https://squoosh.app> works well: WebP, quality about 80.
3. Save two files in the page's folder under `assets/`: a 1× and a 2× version, e.g. `assets/keypalette/06-compare-612.webp` and `…-1224.webp`. The simplest option is to overwrite the existing files with the same names.
4. If the file names change, update the `<img>` tag: `src`, `srcset`, and `width`/`height` (the 1× size, which prevents layout jumps while loading).
5. Update the `alt` text so it describes the new image.

Vector art (keyboard, MuFIN charts and diagrams) is SVG. Export it from Figma as SVG with **Outline text** turned on, so it looks the same without web fonts. The text inside these SVGs is converted to shapes, so it can't be edited in the HTML. To change a chart label, edit it in Figma and re-export the SVG. Keep the file name the same and the page picks it up.

The box-and-arrow diagrams on MuFIN Generation (Figures 2, 4, 6 and the top of 7) sit in a `class="stacks"` box and turn into a numbered list when there is no room for the arrows. The plots in Figures 5 and 7 resize with the page. Update both the plot and its accessible data table when editing a value. Figure 5 (results) retains `#fig6` and Figure 6 (procedure) retains `#fig5` for incoming links.

Other wide charts and drawings on phones scroll sideways inside their own box (`class="scroll-x"`) instead of shrinking until the text is unreadable. The `--min` value on that box sets how wide the chart stays. Give each such box `tabindex="0" role="region" aria-label="…"` so it can be scrolled from the keyboard; `js/article.js` takes those off again on screens wide enough to show the whole chart, so there is no empty keyboard stop. While a box does scroll, the same script marks which sides have more to show (`data-more`), and `article.css` fades those sides out as the cue. The charts under `assets/mufin/` are exported from Figma with their text turned into outlines, so they cannot be re-flowed for phones in code; a phone-sized version of a chart has to be drawn and exported there.

## Change a cover

All six pieces use cover illustrations on Home. The original four drawings live in the Figma file **YinranZhu_Portfolios**, page **Arts**, as four 1600×900 frames. They share one recipe: a flat pale background and one or two simple shapes cut from 24px graph paper, in three or four colours.

To change one, edit its frame in Figma, export the frame as SVG with **Include "id" attribute** turned on, and save it over the file of the same name in `assets/covers/` (`mufin-generation.svg`, `mufin-pathway.svg`, `keypalette.svg`, `mearm.svg`). Keep the frame at 1600×900 so it fills its slot. If the drawing changes meaning, update its `alt` text in `index.html`.

The hover motion finds the moving parts by their Figma layer names, which the export writes as ids. Keep these names, or that cover stops moving (it still shows, just still):

| Cover | Layers the motion uses |
|---|---|
| `mufin-generation.svg` | `right-point` (the solid gold point), `wrong-point` (the dashed amber ring) |
| `mufin-pathway.svg` | `most-episodes` (the dark band), `the-32` (the red branch) |
| `keypalette.svg` | `cream-key-body` (the first path is the keycap shape) |
| `mearm.svg` | `arm` |
| `tidal-forecast-mission.svg` (edit directly) | `ocean`, `moon` |
| `constellation-unfold.svg` (edit directly) | `sightline` (the path to Betelgeuse on Home, hidden in article navigation) |

If you change the curve or the arm, update the path calculation or pivot and angles under "Cover motion" in `home.css`. The helper `prepareCover` in `js/home.js` adds the extra marks when it inlines each illustration. If you redraw the Pathway branch, move the dotted path to its new centreline. Its `pathLength` gives the number of reviewed cases.

## Add a new case study

1. Copy an existing case study folder, e.g. `work/keypalette/` → `work/new-project/`. KeyPalette is the plainest one: it uses only the shared stylesheets.
2. Build the page from the shared modules first (see `case-study.css` for the list: stat row, topic grid, steps, rows, callout, labelled note, screenshot cards, colour legend). Only if the page needs something none of them covers, create `css/new-project.css` and link it last.
3. In the new `index.html`:
   - update `<title>`, the meta description, the `og:*` tags and the `canonical` URL,
   - keep exactly one `<h1>`,
   - write the contents list with short labels (see "Edit text"),
   - number the sections `s01`, `s02`, … so the contents links and the contents bar find them.
4. Put images in `assets/new-project/`, a 1200×630 preview image in `assets/og/new-project.png`, and a 1600×900 cover in `assets/covers/new-project.svg` (see "Change a cover").
5. Add one entry to the list of pieces at the top of `js/shell.js`. That sets the order for the Work menu, footer and next-piece links.
6. Add a card in the same position on Home (`index.html`). Set `data-skills` to the applicable words from `study`, `design` and `build`, add a caption and proof line, and update the piece count. A new cover is a still image unless you give its `<img>` a `data-cover` name and write motion rules for it in `home.css`.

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
