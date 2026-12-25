---
name: Yinran Zhu — Portfolio
description: A personal portfolio that reads like a small research publication, with three illustrated verbs that filter the work.
colors:
  paper: "#ffffff"
  ink: "#101418"
  body: "#2a2f36"
  secondary: "#4a525c"
  muted: "#656e7a"
  quiet: "#8a9099"
  rule: "#e3e6ea"
  control-border: "#d5d9de"
  verb-guide: "#61766f"
  verb-trace: "#086d61"
  verb-point: "#e15836"
  hover: "#f3f4f6"
  dark: "#101418"
typography:
  statement:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(30px, 4.9cqw, 60px)"
    fontWeight: 500
    lineHeight: "max(45px, 1.44em)"
    letterSpacing: "-0.037em"
  statement-mobile:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(26px, 9cqw, 38px)"
    fontWeight: 500
    lineHeight: 1.47
    letterSpacing: "-0.037em"
  statement-verb:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "1.12em"
    fontStyle: italic
    fontWeight: 600
    lineHeight: 0.9
    letterSpacing: "-0.038em"
  title:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(20px, 2.8vw, 24px)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  article-introduction:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "21px"
    fontWeight: 400
    lineHeight: 1.45
  article-body:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "19px"
    fontWeight: 400
  personal-caption:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "clamp(17px, 1.65vw, 19px)"
    fontWeight: 400
    lineHeight: 1.45
  about-lead:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "clamp(26px, 2.55vw, 36px)"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  about-body:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "clamp(18px, 1.65vw, 20px)"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 500
    letterSpacing: "0.08em"
  numerals-404:
    fontFamily: "Archivo, Geist, sans-serif"
    fontWeight: 600
rounded:
  s: "6px"
  m: "10px"
  l: "14px"
---

# Design

How this site should look and behave, and why. The values above reflect
the shared styles in `css/shell.css` and the type in `css/home.css` and
`css/article.css`. If a value differs, follow the stylesheet and update
this file. `README.md` explains how to edit the site.

## Overview

The site is a strong foundation, not a problem to solve. Changes are
targeted and few. The owner's words for the goal (December 2026): "not to
redesign it, but to make it more distinctive, personal, and expressive of
my own design identity", so that it reads as "authored by an individual
with a distinctive point of view".

The reference is a blend the owner named **Editorial Modernism ×
Computational Aesthetics × Scientific Editorial**. What is taken from each
is a principle, never a look:

- **Editorial modernism:** one large statement set against small, precise
  annotation. Structure is part of the content.
- **Computational aesthetics:** one computed object carries the identity,
  and everything around it stays quiet.
- **Scientific editorial:** the page explains itself the way a paper does,
  with figures, captions, counts and legends. Colour is a code.

One idea holds the site together: **slash and evidence.** The slash from
the YZ mark separates items everywhere, and every claim about a piece
ends in a fact the piece itself states.

Home's first screen belongs to the statement and the work. A decorative
or data figure between them was tried and removed (see Decisions).

## Colors

- Keep the interface in ink and grey on white paper. The header
  avatar is the one exception: a brown hourglass (`#3d2925`) on a yellow
  disc (`#f2b227`), and only those two colours.
- The three verbs on Home borrow the avatar's pair. Reserve the yellow
  point for interaction and keep the selected verb and its trace brown.
  Elsewhere, colour belongs to the covers and article figures.
- `quiet` meets 3:1 on white and is for marks and separators, not running
  text. `muted` and darker meet 4.5:1 and are for text.

## Typography

- Use Geist for the interface and for article headings, Geist Mono for
  labels and counts, and Source Serif 4 for personal captions,
  introductions and reading text. On Home, everything that is said
  (project titles, captions, About) is Source Serif 4 at weight 400, with
  only the statement at 600, and Geist is kept for navigation, metadata and links. Only the 404 page loads Archivo for its numerals.
- The statement is the three verbs alone, in Source Serif 4 italic 600 at
  1.12 times the statement size, separated by serif commas. Leave
  room below the y and g for the drawings. One sentence in Source Serif 4
  follows it.
- Small labels in mono capitals are kept for things that are labels in a
  paper too: figure numbers, counts, section tags.

## Layout

- Home opens with the statement and three featured projects that take turns
  in one frame. Their titles stay in view as tabs below it. The first has a
  short film with its own control. The other three pieces share a row above
  About. A count and a rule open each row: "6 pieces", then "3 more
  pieces".
- A piece of work is set like a figure in a paper. A title and one line
  with the project and kind sit above the cover. Below it, a short
  summary explains what someone can do with the tool or what the study examined.
  A line of supporting facts follows.
- About uses the same two columns. Open with an incident from the
  author's experience in larger serif type. Link the story back to the
  relevant details in the work. Set availability in the same sans as
  the facts under the covers.
- Open each article in one reading column. Keep the keywords, one
  plain-language summary, the author's role and direct links in view.
  Let the first diagram carry the numbers for each study. Show the
  actual interface first for each product. Follow the visual with
  expandable contents and details, including the research question
  for studies. Keep the full set of keywords on Home.
- Centre the three verbs, introductory sentence and degree line above
  the work. Keep the project grid and About aligned to the column edges.

## Shapes

- Corners are 6px on images and rows, 10px on buttons and boxes, 14px on
  menus. Covers and figure cards carry a 1px rule, no shadow.
- The slash is drawn at 42° from vertical, the angle of the Y's arm and
  the Z's diagonal in the mark. Anything that echoes it (the separators,
  the zero in "404") uses the same angle.

## Components

- **Header and mark.** The hourglass avatar and “Yinran Zhu” share one
  home link on the left. The avatar is 40px, in the style of a profile
  avatar: one hand-cut shape on a flat disc. The name is Geist 500 at
  17px. The hourglass turns over once on hover and turns back on leaving.
  Reduced motion keeps it still. The links sit at the right. On desktop
  Home the white bar tightens from 88 to 64px on scroll and gains a
  hairline. The favicon and touch icon use the same hourglass.
- **Statement filter.** The point follows the arc under *study*, bends the
  curve under *design* and settles on each step under *build*. Hover and
  keyboard focus keep the work at full contrast. Activate a verb to filter
  the grid and press it again to restore all work. With reduced motion the
  point stays at a fixed position on each line.
- **Covers.** Hover or keyboard focus underlines one phrase in the
  caption as the drawing demonstrates it. The Pathway cover shows one
  dot per case. The article gives the measured proportions.
- **Motion.** Use the shared timings in `shell.css` for the interface.
  Allow up to 0.95s for a featured drawing and 0.8s for other covers.
  Retain the original still covers on touchscreens and with reduced motion.
- **Featured slides.** Two slides never blend. The old text leaves before
  the new text arrives, and the new picture is drawn across the old one from
  the side it was asked for. Fast clicks, arrow keys and reduced motion swap
  at once.
- **Drawings** play at reading pace and return a little faster.

## Do's and Don'ts

Do:

- Add one thing at a time, and only if it says something true about the
  work or the person.
- Draw figures from real numbers, and write those numbers once.
- Keep every control reachable by keyboard and at least 44px tall on
  small screens.
- Show a plan or a sketch before a large change.

Don't:

- Extend the avatar's brown and yellow beyond the avatar, the verbs and
  the Featured mark, or add gradients,
  card shadows or decoration for its own sake. In the owner's words,
  "Avoid introducing novelty without purpose."
- Copy a reference's marks or layout. Extract the principle.
- Move toward the signatures of anthropic.com/research (the earlier
  reference): a pill navigation around a centred wordmark, bead marks, a
  dark carousel, cream paper.
- Change content, behaviour or the plain HTML, CSS and JavaScript
  architecture as a side effect of a visual change.

## Decisions and feedback

A record of what the owner has decided, newest first. Quotes are the
owner's; anything marked "reading" is the designer's interpretation.

- **25 December 2026.** The owner approved a new opening for MuFIN
  Generation from a working sketch ("Yes, build it"). The graph in Figure 1
  can be dragged on the first screen, the study result joins the
  introduction, and the two links share the caption's line. It replaced the
  two small drawings of feedback before class and during practice, and the
  old Figure 4, which showed the same graph in two states.
- **21 December 2026, later.** The owner asked for more weight in *study,
  design, build*. It went from 400 to 600, the one heavier serif on Home, and
  its three drawn lines thickened with it.
- **21 December 2026.** The owner asked for Tidal Forecast Mission on Home
  as a featured piece, three featured pieces in all with one from MuFIN, and
  suggested an automatic slider after anthropic.com/research. The designer
  kept the sliding in both directions and the rotation, on white paper, and
  put all three titles under the frame in place of a dark panel and an
  "01 / 04" counter, so every piece can be seen without waiting. Choosing
  MuFIN Generation is the designer's recommendation, on trial.

- **20 December 2026, later.** The owner asked for a Home oriented to
  "curiosity, elegance, brevity", starting with the logo. After four
  rounds (line figures, dot creatures, figures from the personal logo,
  then avatars in the style of Claude's profile avatars) the owner chose
  the hourglass avatar, built from the two cones of the personal logo,
  in brown on yellow sampled from a reference image, with the rule "only
  two colors, one for background, one for the shape". It replaced Flick
  on every page. Home then moved to one serif voice at weight 400, the
  verbs took the avatar's colours, the About heading became a mono label
  like the work count, and the dates left the work grid's metadata line
  (each article still gives them). The serif titles, verb colours and
  dropped dates are the designer's choices, on trial.
- **20 December 2026.** Use short project titles on Home, in the Work menu
  and at the top of articles. Introduce each project for a first-time reader.
- **19 December 2026.** The owner chose teal and coral for low-fi Flick
  and asked to animate the earlier pose with the wide curl and level eyes.
- **19 December 2026.** The owner chose Flick for the header in place of
  the YZ monogram and name. The cyan curl and diamond spark come from
  the personal logo. The home link keeps the name for screen readers.
- **19 December 2026, later.** The owner dropped the motto the same day
  ("replace the motto and just keep study, design, build") and asked for
  the line underneath to be "more generic on the 3 key words". The
  statement is now the three verbs alone, with one serif sentence below:
  "I study how people learn, design what could help them, and build it to
  find out." The meta descriptions use the same sentence. Numbered pieces
  and titles written as findings remain on trial. The owner removed the
  small cover above each article title.
- **19 December 2026.** The statement became a two-line header: "Sapere
  aude" (Latin, marked lang="la") with "dare to know" as a small mono gloss,
  then "study, design, build" carrying the three verbs and their marks.
  The owner's hard requirement: keep the three words and their animations.
  The sentence about AI feedback now lives only in the meta description.
- **11 December 2026, evening.** The owner chose the pointer-following
  version of the three verbs. Keep the arc, curve and steps visible at
  rest. Hovering leaves the statement and all the projects readable.
- **11 December 2026, later.** Keep both MuFIN pieces together, followed
  by KeyPalette and MeArm. Give the system and study a team voice and
  describe the independent pathway analysis in the first person. Keep
  the full generation process, the detailed articles, the three filter
  words and the evidence under each cover. Bring the method, review of
  32 cases and proposed experiment within reach from the opening.
- **11 December 2026.** The owner found the old wordmark (Y/NRAN ZHU in
  Archivo Expanded caps, folding to Y/Z on a bar that turned black) "a
  bit too flamboyant" and asked for a logo that fits the content better,
  refining only the header. Of three sketched directions (A, a plain
  Geist name with a paper-style running head; B, a one-stroke YZ mark;
  C, a Source Serif byline with proofreader's slashes), the owner chose
  **B**, the designer's recommendation. Built: the mark and name above,
  the white scrolled bar, a drawn underline on the links, an arrow after
  Resume, and the new favicon (the old one's small red dot was dropped,
  as the interface has no accent colour). Reading: identity should come
  from the site's own slash, not from a typeface used nowhere else.
- **10 December 2026, later still.** The statement on Home changed from
  "I study how people learn with AI, then design and build the products
  that help them" to "I study what learners do with AI feedback, then
  design and build what they need next", chosen by the owner from six
  options. It keeps the three filter words and names the owner's own
  research instead of a general claim.
- **10 December 2026, later.** Field was built as "Figure 0": a band of
  492 strokes between the statement and the work that sorted into the
  pathway study's three outcome counts. On seeing it, the owner asked to
  "remove this figure and reference our previous design", and to rework
  the statement's wording instead. Home went back to the pushed design.
  No reason was given. Reading: do not put a figure or texture between
  the statement and the work, and look for distinctiveness in the words
  first.

- **10 December 2026.** Of three directions (Ruled: a visible column grid
  with serif italic verbs; Field: a computed figure from the pathway data;
  Plate: a legend rail, marks and per-piece colours), the owner chose
  **Field** from sketches. It was also the designer's recommendation. It
  was removed after it was built (see the entry above).
  Ruled and Plate were not built; nothing was said against them.
- **10 December 2026.** The brief for this round: the site is "already
  well-designed and functionally mature"; preserve "functionality,
  content, usability, accessibility, and technical architecture";
  "Extract underlying aesthetic principles rather than directly copying
  visual elements."
- **Before that, in the same refinement.** The owner chose the direction
  "Slash + evidence" for the work that followed (shared shell, slashed
  context lines, proof lines, article restyle, motion pass).
- **24 November 2026.** The site should be told apart from Anthropic's
  and Home made more personal. White paper on Home and the four pieces.
  Home stays black and white with no accent, because the covers carry
  the colour (paraphrased from notes, not a quote).
- **Earlier.** Four pieces sit in an even two-by-two grid, not a
  staggered canvas. Covers are minimal geometric drawings, approved in
  Figma before export.
