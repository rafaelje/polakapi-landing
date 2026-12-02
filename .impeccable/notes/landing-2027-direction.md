# polakapi landing 2027 — direction notes

Development-only design notes for `src/pages/index.astro`. Not shipped to the browser.

## 1. What is already true

- Redesign: product truth, copy facts, function and constraints are preserved; the incumbent look
  (near-black frame, single orange accent, heavy grotesk, tracked mono labels, product mock floating
  under a text hero) is treated as evidence and anti-reference, and is replaced.
- Mechanism in one sentence: polakapi keeps every running agent and terminal of a project visible at
  the same time, as resizable PTY-backed panes in one native window, with workspaces, notes and
  agent-flow commands beside them.
- Audience scene: a developer at a desk, late afternoon into night, three or four coding-agent CLIs
  and a shell running across two or three repositories, alt-tabbing between terminal windows to find
  out which agent is waiting on them.
- Cultural home: developer tooling culture (git graphs, READMEs, release pages, conference
  programmes, build manuals, explainer zines) and the print and diagram traditions around it.
- What the first surface must prove: several agents working at once can all be seen at once, and
  this is a real native app you can download today.
- The rut, kept off the list: near-black page with one neon accent and a floating screenshot; its
  opposite, cream paper with a serif and hairlines; and the "fictional terminal OS" costume
  (tmux box-drawing, fake status boards), which the brief also rules out.

## 2. Seven grounded candidates, ordered by resonance (fixed before the roll)

1. **Line map** (wayfinding / git graph). Developers read branch graphs daily; a transit diagram is
   the public form of the same grammar: many lines running in parallel through one frame, none
   hidden. Looks: pale map-paper ground, thick routes in the app's real CLI colours, ringed
   stations, signage grotesk, a key box. First surface: routes drop from the masthead and each ends
   in its own live pane.
2. **Service manual** (technical print). The audience builds keyboards and machines from exploded
   views; a manual explains a mechanism by pulling the parts apart and numbering them. Looks: bright
   white stock, fine black axonometric line art, one safety spot colour, numbered balloons, parts
   table, engineering sans. First surface: the window exploded into its layers with the pane grid
   live in the middle.
3. **One window** (architectural glazing; the brief's own literal picture, one candidate only).
   "Pane" is the audience's word and the glazier's: one frame, many panes, every one visible. Looks:
   the page as a single mullioned window, flat colour panes owning whole regions, continuous dark
   mullions, architectural sans. First surface: a mullioned viewport whose largest panes are live
   agents and whose mullions drag.
4. **Meanwhile** (comics page / explainer zine). The comics page is print's form of simultaneity:
   panels of unequal size, separated by gutters (the app's own name for its dividers), joined by
   "meanwhile". Looks: paper white, even black keylines, two or three flat spot inks, caption boxes.
   First surface: one page of panels, each a different agent in the same moment.
5. **Plan** (architectural drafting). A floor plan is the drawing that shows every room at once;
   walls are movable partitions. Looks: white sheet, solid poché walls, dimension strings with tick
   marks, room tags, scale bar, one hatch colour. First surface: the window drawn in plan, rooms
   holding live terminals, dimension strings following a dragged wall.
6. **Programme** (Swiss multi-track timetable). Every conference hands out a grid of parallel
   tracks read across to see what is on now in each room. Looks: strict module, flat colour field
   per track, heavy neo-grotesk, a "now" rule. First surface: tracks as agents with one rule across
   all of them. Truth risk noted: must never imply scheduling.
7. **Full score** (music engraving). The conductor's score is the one document where every voice
   sounding at once lies on one page for the person directing them. Looks: engraving paper, black
   staves, system bracket, boxed rehearsal marks, expressive italics. First surface: panes joined
   by a system bracket with one bar line moving through all of them.

Families: wayfinding, technical print, glazing, comics, drafting, Swiss typographic, notation.
At most one candidate (1) borrows from a tool the audience operates.

## 3. The roll and the verdicts

`concept-seed --scope direction --mode persuade` ran once for this surface; seed reference
`seed:580047c9e304e89c`. It assigned index 3 of the list above, **One window**. An earlier call
(`concept-seed --help`, made only to read the usage text) printed an unscoped surface roll instead of
help; it preceded this list, matched neither the requested scope nor mode, and was not used.

No decision round was held: the approval question had already timed out, so the assigned direction
was built unattended. No image generation was reported, so the build is code-led and there are no
comps and no rasters. The selection ping the tool offers for attended rounds was not sent.

Challengers, fused with the product and weighed against the assigned direction on audience
identification and product clarity. All six were declined; each donated one discipline.

| Challenger (catalog id) | Verdict | Raise kept |
| --- | --- | --- |
| Industrial quote grammar (`textiles-weave-drape-fashion-industrial-quote-grammar`) | declined | Literal naming: panes and controls carry their plain names; nothing is identified by colour or position alone. |
| Cyclorama dawn (`stagecraft-theater-lighting-cyclorama-dawn`) | declined | Light as one system: the two themes are named lighting states of one window with one light direction. |
| Risograph web system (`risograph-web-system`) | declined | Ink-set discipline: two glasses and clear, every other tone a computed mix. |
| Split-flap concourse (`signals-instruments-split-flap-concourse`) | declined | Fixed cells: no frame moves on its own; content changes inside panes. |
| Japanese high-density web (`japanese-high-density-web`) | declined | Density courage: the capabilities tier is ruled lights edge to edge, not padded cards. |
| Gyaru magazine density (`pop-culture-shelf-gyaru-magazine-density`) | declined | Annotation in place: capabilities are explained on close-ups cut from the app's own parts. |

Why each lost both axes: the audience already says "window" and "pane" for exactly this product, so
no borrowed world identifies them more closely; and only the glazing form makes the mechanism
(several panes, one frame, movable dividers) the structure of the page itself. The split-flap board
and the dense commerce grid would also have presented the product as a status board or a catalogue,
which it is not.

## 4. The committed world

- Scene: a developer at a desk beside a studio window, late afternoon into night; by day the panes
  are bright and the frame is a silhouette, at blue hour the wall is dark and the lit panes carry
  the work. That is why both themes exist and why neither is the default: the page follows the
  system until the visitor chooses.
- Colour strategy: full palette, held to two glasses (amber, cobalt) plus clear and lead. Amber is
  only ever the action or a lit pane; cobalt carries explanation. The app view keeps the product's
  own fixed dark colours in both themes, because the app is dark.
- Type: Science Gothic (variable width 50 to 200) for lettering and labels, chosen after rendering
  six width-variable faces side by side; its squared bowls read as panes and its width range lets a
  word fill any light. Archivo for reading text and the wordmark, kept from the previous identity.
  JetBrains Mono only inside terminals and the install command.
- Structure: the body is lead; lights are set into it and the gaps are the mullions. Tiers do not
  share mullion positions, the way real glazing staggers its bars.
- Signature interaction: every mullion in the first viewport drags (pointer, arrow keys, Home, End,
  Enter to reset); headline words re-fit through the width axis and terminal text re-flows.
- Motion grammar: frames hold still; only what is behind the glass moves. One opening move (the
  headline mullions slide out and settle back), the streaming sessions, and state feedback. Reduced
  motion removes the opening move and stops the sessions from starting by themselves.

## 5. Decisions made without the owner in the room

- Headline changed to "One window. Every agent in view."; the previous headline, "Every project.
  Every terminal. One window.", closes the page above the download command.
- Kickers above headings were removed (a craft-floor ban); their words moved into body copy.
- "prompt" in the flows sentence became "sessions", and the four flow commands gained one-line
  descriptions, after reading the desktop source (see section 6).
- The licence line says MIT, from the desktop repository's LICENSE file.
- The favicon and the rail mark were redrawn as one frame with three lights. The name and its
  lowercase spelling are unchanged.
- The theme-color values, the theme toggle's accessible name and the copy button's recovery text
  changed with the redesign; tests were updated and extended to match.

## 6. Truth and provenance

- The app view (`src/components/AppWindow.astro`) is drawn in code from the desktop app's real layout
  and colours, read from `/mnt/workingdisc/projects/polakapi` at commit `7ce2992` (package version
  0.11.1): toolbar, workspaces rail, project toolbar, pane headers and badges, agents flow buttons,
  notes panel tabs, CLI colours. The desktop repository was read only; nothing in it was changed.
- Every transcript line, project name and note in that view is written for this page. The page says
  so beside the view, and the figure's caption says so for assistive technology. No versions, model
  names, memory figures or timings appear.
- Flow descriptions come from the desktop source: `/loop` (problem, phases, run), `/sessions`
  (search and resume), `/adversarial review` (critic and defender over the branch diff, report
  only), `/agents` (insert a reusable brief into the focused pane).
- Split and focus shortcuts are the ones the desktop README documents, labelled as macOS, with the
  Windows and Linux focus shortcut it also documents.
- No raster images ship. Fonts are SIL OFL packages from Fontsource, self-hosted.

## 7. Open for the owner

- A real capture or recording of the app should replace or accompany the illustrative view.
- Installer formats per platform are not stated; add them once they are confirmed.
- `pnpm audit` and react-doctor report advisories against the pinned `astro@7.2.0`. They exist on
  the base commit too and were left alone, since a framework upgrade was out of scope.
- DESIGN.md and `.impeccable/design.json` are deliberately left for the finish documenter.

## 8. Where the build moved the contract

The FIRST VIEWPORT block was written before any code and revised twice, both times before the
first review capture. The first draft put all six headline words in one row and the pitch and
action in a row below the app. Measuring Science Gothic showed that a single row would hold every
word at the condensed end of its width axis, leaving the mullions almost no room to move, so the
headline became two rows, with the pitch light and the Download light closing them. The pitch and
action also moved above the app so that the reading order (headline, pitch, action, product) is
the same in the markup and on screen at every width. The brief in `.impeccable/surfaces/` carries
the final wording.
