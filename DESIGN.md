---
name: "polakapi"
description: "One continuous window of architectural glass for visible parallel work."
colors:
  milk: "oklch(0.968 0.006 200)"
  dusk: "oklch(0.27 0.055 265)"
  lead-day: "oklch(0.255 0.014 115)"
  lead-night: "oklch(0.105 0.02 265)"
  amber: "light-dark(oklch(0.8 0.155 68), oklch(0.82 0.15 70))"
  cobalt: "light-dark(oklch(0.4 0.185 265), oklch(0.47 0.2 265))"
  app-bg: "#0d0d10"
  app-panel: "#15161a"
  app-border: "#24262d"
  app-accent: "#ff8c2a"
  app-text: "#d8d8d8"
  app-muted: "#8b8d98"
  cli-shell: "#8a8a8a"
  cli-claude: "#d97757"
  cli-codex: "#10a37f"
  cli-opencode: "#7cc4ff"
  app-project-orange: "#fb923c"
  app-ready: "#56d483"
  app-success: "#8fdaa8"
  app-prompt: "#f2f2f2"
  app-badge-ink: "#1a1208"
typography:
  display:
    fontFamily: "'Science Gothic Variable', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "min(calc(var(--k) * 1cqw), var(--fs-max))"
    fontWeight: 560
    lineHeight: 0.71
  headline:
    fontFamily: "'Science Gothic Variable', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(1.5rem, 1rem + 1.9vw, 2.75rem)"
    fontWeight: 540
    lineHeight: 1.05
  title:
    fontFamily: "'Archivo Variable', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "clamp(1.25rem, 1.1rem + 0.5vw, 1.5rem)"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.012em"
  body:
    fontFamily: "'Archivo Variable', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Science Gothic Variable', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 640
    lineHeight: 1.2
    letterSpacing: "0.045em"
  wordmark:
    fontFamily: "'Archivo Variable', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 800
    letterSpacing: "-0.035em"
  app:
    fontFamily: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
  terminal:
    fontFamily: "'JetBrains Mono Variable', ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "0.78125rem"
    fontWeight: 400
    lineHeight: 1.5
  command:
    fontFamily: "'JetBrains Mono Variable', ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  square: "0"
  keycap: "4px"
  app-control: "6px"
  app-pane: "8px"
spacing:
  s-1: "0.25rem"
  s-2: "0.5rem"
  s-3: "0.75rem"
  s-4: "1rem"
  s-5: "1.5rem"
  s-6: "2rem"
  s-7: "3rem"
  s-8: "4rem"
  s-9: "6rem"
  came: "6px"
  pad: "clamp(1.25rem, 2.1vw, 2.25rem)"
  pad-tight: "clamp(0.875rem, 1.3vw, 1.25rem)"
components:
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.lead-day}"
    rounded: "{rounded.square}"
    padding: "0.75rem 1.5rem"
  button-primary-hover:
    backgroundColor: "color-mix(in oklab, var(--amber) 84%, white)"
    textColor: "{colors.lead-day}"
    rounded: "{rounded.square}"
  button-source:
    backgroundColor: "var(--clear)"
    textColor: "var(--ink)"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "0.5rem var(--pad-tight)"
  button-copy:
    textColor: "{colors.milk}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    width: "8.25rem"
  button-theme:
    backgroundColor: "var(--glass)"
    textColor: "var(--ink)"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "0 0.75rem"
    width: "100%"
    height: "100%"
  button-sessions:
    textColor: "var(--ink)"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
  navigation-rail:
    backgroundColor: "var(--clear)"
    textColor: "var(--ink)"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    height: "3.25rem"
    padding: "0 1rem"
  glass-light:
    backgroundColor: "var(--glass)"
    textColor: "var(--ink)"
    rounded: "{rounded.square}"
  app-pane:
    backgroundColor: "{colors.app-panel}"
    textColor: "{colors.app-text}"
    rounded: "{rounded.app-pane}"
  app-badge:
    backgroundColor: "var(--cli)"
    textColor: "{colors.app-badge-ink}"
    rounded: "{rounded.app-pane}"
    padding: "1px 7px"
  keycap:
    rounded: "{rounded.keycap}"
    padding: "0.1em 0.45em"
---

# Design System: polakapi

## Overview

**Creative North Star: "One window — architectural glazing"**

The page is a continuous window, not a floating product shot on a developer hero. Square lights meet edge to edge in lead-dark mullions; amber, cobalt and clear glass own whole regions. The same frame becomes daylight or blackout, with one top-left light direction rather than an unrelated dark-theme skin.

Width-variable grotesque capitals take the proportions of their lights. Reading copy stays quieter; literal terminal content belongs to the app illustration. Dense, ruled capability close-ups and staggered tiers carry the visual language beyond the first viewport without turning every region into a padded card. The lowercase polakapi identity remains intact.

**Key Characteristics:**
- Two glasses and clear: amber carries action or lit glass; cobalt carries explanation; local ink mixes keep text tied to its material.
- One continuous frame: square lights, lead-dark 6px mullions, staggered tiers and no floating marketing cards.
- Fitted capitals: Science Gothic letters the window; Archivo reads; JetBrains Mono carries terminal and command text.
- User-owned movement: resize named separators with pointer or keyboard; frames do not drift while sessions stream.
- Daylight and blackout are one system: the product illustration stays dark, reduced motion starts sessions paused, and static content survives without JavaScript.

This is a scan-mode record of the completed `src/pages/index.astro` system, not a redesign proposal. Normative primitives above are extracted from `src/styles/tokens.css`, `base.css`, `hero.css`, `app.css`, `sections.css` and `window.css`; typography sources are `fonts.css`. Component structure comes from `BaseLayout.astro`, `AppWindow.astro`, `Word.astro`, `Mullion.astro` and the React islands. Interaction facts come from `src/scripts/{main,lettering,glazing,sessions}.ts`, `ThemeToggle.tsx`, `CopyButton.tsx` and `public/theme.js`. The surface brief owns the first-viewport composition; `PRODUCT.md` owns product truth. This file owns the reusable visual rules.

## Colors

Daylight is pale milk glass against a lead silhouette; blackout is blue-hour clear glass with milk lettering. Canonical OKLCH and `light-dark()` values remain in frontmatter; do not replace them with approximated hex values.

### Primary

- **Amber glass** (`amber`): download actions, lit panes, selection and interaction feedback. It uses lead-day ink in both themes. Its local focus and link colours also become lead-day. The amber light lifts toward white on hover rather than adopting a new hue.

### Secondary

- **Cobalt glass** (`cobalt`): explanatory pitch and statement lights. Milk is its ink, link and ring colour in both themes. The ink-soft mix is milk weighted toward cobalt, not the neutral-light default.

### Neutral

- **Milk / dusk** (`milk`, `dusk`): the light/dark clear material. **Lead day / lead night** (`lead-day`, `lead-night`): the continuous frame. Runtime `--clear` chooses milk/dusk; `--lead` chooses the relevant lead; `--glass` starts as clear; `--ink` starts as lead-day/milk.
- Local `--ink-soft`, `--ink-faint` and `--rule` are `color-mix(in oklab, var(--ink) 76%|64%|18%, var(--glass))`. They are recalculated on material-changing lights, rail children and sill, not globally frozen swatches. The generic lit glass mixes local glass (88%) with amber; amber, cobalt and lead lights have their own lit-glass recipes.
- Default `--ring` is cobalt by day and amber by night. Default `--link` is cobalt by day and `oklch(0.8 0.1 250)` by night. Lead lights use milk text and amber links/rings. Sheen and shade are lighting overlays, not extra accent colours.

### Product illustration exception

The `app-*` and `cli-*` primitives reproduce the product view and close-ups in a fixed dark palette regardless of page theme. Orange is the app focus/prompt accent, not the page's download amber; Claude, Codex, OpenCode and shell retain their own badges. Reused project-orange, ready, success, prompt and badge-ink literals are recorded as illustration colours only. Other one-off app-chrome literals remain implementation detail, not a new brand scale.

**The Two Glasses Rule.** Use amber, cobalt, clear and lead for the page; derive softer tones from the local glass and ink. The fixed product palette is a deliberate illustration exception, not a third marketing accent.

Theme initialization is an external head script, before content paint: saved `polakapi-theme` wins over the system preference, with dark fallback if access throws. With JavaScript absent, CSS `color-scheme: light dark` follows the browser. The React toggle names the current state daylight/blackout and the next light/dark action, updates the root dataset and both browser theme-colour meta tags, and attempts to save the choice. Browser chrome colours are literal metadata in the script/island, not alternate CSS token definitions. There is no live system-preference-change listener.

The sidecar supplies eight-step OKLCH ramps for inspection only. These synthesized ramps are not shipped palette tokens and do not authorize additional UI colours.

## Typography

**Display / label:** Science Gothic Variable, with the exact fallback stack recorded above. **Reading / lowercase wordmark:** Archivo Variable. **Terminal / command:** JetBrains Mono Variable, also used for flow command names and keycaps. **Product chrome:** its own system sans stack, retained as product fidelity rather than adopted for marketing display.

All three hosted faces are Latin-subset WOFF2 variable fonts, self-hosted through Fontsource and preloaded by the base layout; all use `font-display: swap`. Science Gothic supports weight (100–900) and width (50–200%); Archivo supports weight (100–900); JetBrains Mono supports weight (100–800). The design is role-based, not a claimed modular type ratio.

### Hierarchy

- **Display:** frontmatter `display`, uppercase, weight (560), cap-height line box (0.71). The hero uses `--fs = min(calc(var(--k) * 1cqw), var(--fs-max))`: wide `--k` (6.162), cap (6rem); at the medium switch (10.5), cap (5rem); at the narrow switch (15.84), still capped (5rem). Closing lettering shares the mechanism, with narrow `--k` (14.6). Per-word starting width and flex proportions are composition data in the stylesheet, not a universal title token.
- **Headline:** frontmatter `headline`, uppercase, width (125%). The cobalt statement is an intentional larger variant: `clamp(1.75rem, 0.9rem + 3.1vw, 3.75rem)`, width (138%).
- **Title / body:** frontmatter `title` and `body`; paragraphs normally stop at (62ch), the large statement at (50ch). Body uses tabular numerals and pretty wrapping; headings balance their lines.
- **Label:** frontmatter `label`, uppercase, width (108%). This is functional rail/control lettering, not a heading-eyebrow pattern. Download labels have their own narrower width (88%), fluid size and compact line height; the wordmark stays lowercase Archivo.
- **Terminal:** frontmatter `terminal`; at app container width ≤ (52rem), size becomes (0.71875rem). Command text uses the larger `command` role, can wrap anywhere, and is selectable independently of its decorative prompt. App badges use (0.625rem) product text, not marketing label lettering.

**The Fit, Not Stretch Rule.** Fit headline words with the Science Gothic width axis, keeping a shared cap height. Do not scale glyphs with a transform or replace the reading face with terminal mono.

The lettering script waits for font loading, measures widths at axis stops (50 / 100 / 200), interpolates the required width and refits on row resize and separator changes. It constrains resizing to each word's measured minimum/maximum. CSS already composes readable words without script. Decorative word spans are hidden from assistive technology; complete semantic headings supply the sentence once.

## Layout

The body is the lead frame. A centred outer window stops at (110rem), with (6px) inline framing, a (20rem) body minimum and a sticky rail of height (3.25rem) plus framing. Main regions and bays use the same (6px) gaps. Full lights carry colour; tiers deliberately do not share every mullion position. There is no separate floating hero-card container.

Spacing uses the frontmatter `s-1` through `s-9` scale (4px base), plus responsive `pad` and `pad-tight`. The frame's `came` is structural, not another body-spacing increment. Broad copy lights use `pad`; dense capability copy uses `pad-tight`. Feature copy padding is `s-6 / pad-tight / s-5`; steps use `s-6 / pad-tight / pad-tight`. Wide features use a 12-column grid, with the header spanning five columns and the first annotated close-up the remaining seven; lower capabilities span three / five / four columns. Workflow and install pairs use five / seven fractions; the workflow's three steps remain edge-to-edge lights.

### Viewport-driven composition

| Query (inclusive unless `>` is shown) | Actual layout change |
| --- | --- |
| `max-width: 74.99rem` | Hero becomes wrapped sentence-pair rows; the between-pairs mullion disappears. Pitch moves to the final row (`order: 9`), after the action in visual order; markup still places pitch earlier. Strip wraps. Statement and workflow become one column; features become six columns, with projects and notes sharing a row and flows ordered last. Install becomes one column; closing download gets its own row. This is not identical visual/DOM pitch order at all widths. |
| `max-width: 68rem` | GitHub loses its text label and theme becomes icon-only; accessible names remain. |
| `max-width: 58rem` | Section links become a native popover below the rail; choosing a link closes it. Without popover support, they remain a second, in-flow row and the menu button is hidden. |
| `max-width: 46rem` | Pane capability close-up and projects/notes become full-width; steps become one-column items with numeral beside copy; flow definitions stack. Command/copy become vertical; install links and footer stack. |
| `max-width: 38.74rem` | Hero has three two-word rows, a full-width download light and final pitch row. Hero loses viewport-height sizing. Strip disclosure takes a row; pause/source share the next row. Schedule labels and values stack; closing lettering changes its fit coefficients. |
| `max-width: 36rem` | Rail padding tightens; rail GitHub disappears, menu becomes icon-only, download loses its arrow. Footer still exposes GitHub. |
| `max-width: 21.5rem` | Rail brand mark disappears; the lowercase name remains. |

Wide hero rows are `auto auto minmax(27rem, 1fr)` with minimum height `min(calc(100svh - var(--rail-h) - 2 * var(--came)), 62rem)`; at the medium switch the app row minimum becomes (33rem). At the narrow viewport switch rows are auto and minimum height is zero.

### App-container logic and streaming stability

The illustration itself is the named **inline-size** container `app`; these are container-width tests, not viewport breakpoints:

- At app width ≤ (66rem), the agents-flow rail is hidden.
- At app width ≤ (52rem), the workspaces rail contracts from (13.75rem) to (11.25rem), activity text and Active-only illustration disappear, and terminal type reduces.
- At app width ≤ (38rem), the workspaces rail and wide toolbar button disappear, terminal splits become `display: contents`, all four panes stack, and app mullions disappear. Base pane height is (7.25rem); Claude and OpenCode are (8.5rem). Notes remain below the panes.
- **Exact inverse:** `@container app (width > 38rem) { .app-window { contain: size; } }`. Containment belongs to the **inner app window**, not the queried `.app` container, and is enabled only above the stacking boundary. The stacking query is `@container app (max-width: 38rem)`. At exactly (38rem), panes stack and size containment does not apply. Do not substitute the page's (38.74rem) lettering threshold here.

Above that app boundary, the frame determines the tiled window height instead of growing with transcripts. Session text is laid out from the top, then translated to anchor at the pane bottom; the transcript is clipped and older lines fade under the header. ResizeObserver reanchors each transcript after a pane size changes. New lines therefore do not push following sections around; narrow panes instead use their explicit heights.

## Elevation & Depth

There are no box shadows or floating-card elevations in the shipped system. Depth comes from continuous lead mullions, tonal glass and a single diagonal sheen: `linear-gradient(152deg, var(--sheen), transparent 36%, transparent 66%, var(--shade)) var(--glass)`. Illustration chrome uses flat dark fills, thin borders and focus colour. The terminal top fade is a content mask, not a surface shadow. Native-menu dimming mixes lead (55%) with transparency.

**The One Light Rule.** Glass takes its sheen from the same top-left direction. Depth is material and framing, not a stack of drop-shadow cards.

State transitions use fast colour/opacity feedback (`t-fast`) and eased arrow travel (`t-state`, `ease-out`); the arrow moves only (0.12em, -0.12em). The once-only headline opening move is a deliberate exception to otherwise still frames: non-overlapping word pairs move by up to (6%) of pair width, ease outward (460ms), then return (760ms), with (160ms) initial delay and (90ms) staggering. Enter/double-click reset eases over (320ms). Script easing is exponential `t >= 1 ? 1 : 1 - 2 ** (-10 * t)`, not the CSS cubic-bezier token. It runs only after lettering is ready, within (2500ms) of startup, near the top (`scrollY < 40`) and while the document is visible.

Reduced motion suppresses that opening move and eased reset, disables smooth scrolling and the app's activity spin, and prevents session autoplay. A visitor may explicitly play sessions. Existing CSS colour/arrow feedback remains; the implementation does not globally remove every transition. When allowed and playing, the product activity ring rotates over (720ms), linear, infinite. No generic entrance/reveal system is installed.

## Shapes

Marketing lights, buttons, rails and rule-bound containers are square (`rounded.square`); edges meet the continuous frame rather than sitting inside rounded tiles. App fidelity is intentionally different: product controls/flows use the (6px) control radius; terminal panes and badges use (8px); keycaps use (4px). Product status dots and the illustrated toggle remain circular/pill-shaped as in the source. Those are not a page-wide pill/chip vocabulary. The small workflow diagrams repeat the square window with (3px) lead gaps and padding.

## Components

### Buttons and linked lights

A primary action is an amber light, not an inset pill: square shape, lead-day text, whole-light hit area and `s-3 / s-5` padding. Its action label pairs lettering with an inline SVG arrow; the smaller note identifies GitHub releases. Hover uses the material's lit-glass mix, active mixes local glass (90%) with lead-day, and focus moves the standard outline inward (−6px). The rail version fits the rail height and has `s-5` inline padding. Source actions stay clear glass, use the label role, and inherit local ink.

### Navigation and theme

The sticky rail is a transom of contiguous named lights, with lowercase wordmark, section links, flexible clear filler, GitHub, theme and amber download. Rail links use (3.25rem) height and `s-4` inline padding, with (−5px) focus offset. The native Sections popover shares the frame material and light gaps; compact links are (3rem) high. Theme is a named button with daylight/blackout state and explicit next-theme accessible action, not a decorative sun/moon without a label.

### Signature separator and lettering

Only scripted, eligible gaps become controls: focusable named `role="separator"` elements with orientation and reported percent minimum/maximum/current values. Pointer capture tracks a drag; widened invisible hit area reaches (0.5rem) to each side of the visual (6px) mullion. Arrow keys follow the relevant axis, moving (16px) or (48px) with Shift; Home/End go to limits; Enter or double-click restores the stylesheet split. Text-measured headline limits take precedence; terminal fallback content minimums are (170px) across and (64px) vertically. Only the adjacent pair's flex shares change; their combined share remains fixed. Breakpoint changes at the two lettering thresholds clear dragged flex values in glazing groups, refit lettering and refresh separator values. Closing lettering refits but has no draggable separators. A focusable skip link bypasses the hero's resizable headline.

### Illustration panes, badges and annotated capabilities

The app view is a figure with a descriptive caption, toolbar, left workspaces, nested four-terminal split, right flows and bottom notes. Labels and badges identify shell/Claude/Codex/OpenCode as text, with a focused border in app orange. Many apparent app controls are spans or hidden illustrative chrome, not working toggles, launchers or menus. The demo's actual controls are the separators and global pause/play. Capability views reuse the product's own panes, project tree, flows and notes as close-ups; these are not generic marketing cards. No input/text-field component exists in this landing system, and the command display is code, not an input. Do not synthesize a form primitive here.

### Sessions and provenance

`AppWindow.astro` is code-drawn illustration, not a screenshot or connection to running agents. The visible strip and accessible figure caption disclose scripted sessions; transcripts, project names and notes are written for this page. Direction notes record the real desktop layout/colour reference at commit `7ce2992`; that historical source is provenance, not a claim about the current release. No runtime version, timing, memory benchmark or customer proof is represented. No raster illustration ships; marks, arrows and miniatures are SVG/CSS, and fonts are self-hosted OFL packages.

Each transcript begins with completed first-task markup visible without script; later tasks are hidden until the player advances. Prompt/command text types, other lines appear at seeded per-pane intervals; finished sequences hold and restart. Playback defaults on unless reduced motion is requested, pauses when the document is hidden or the figure leaves view (intersection threshold 0.02), and resumes only when playback is wanted again. The global button is hidden before initialization, then labels its action Pause sessions / Play sessions. Transcript content is `aria-hidden`, not an incessant live announcement. The figure caption provides its accessible equivalent.

### Command and copy

The lead-light install panel contains selectable, wrapping command text and a separate fixed-width copy control. Its value is preserved exactly: `gh release download --repo rafaelje/polakapi --pattern "*"`. The copy button reserves width (8.25rem) on wide screens and becomes full-width/minimum height (3rem) at the (46rem) layout switch. Its polite live status reads copy, copied or copy failed, returns to idle after (2600ms), and provides recovery: select the command on clipboard refusal when possible, then announce Control/Command+C; otherwise ask for manual selection. Success changes text to amber. Sidecar specimens show these visual states but do not execute clipboard operations.

### Accessibility and progressive enhancement

Keep the document language English, semantic heading/section structure, full-text hidden headings, skip-to-content link, headline skip link, named navigation and labelled theme/resize actions. Default focus is a material-aware (2px) outline with (3px) offset; links, rail, copy and controls use explicit inward offsets to stay visible within their lights. Forced colours draw CanvasText borders around lights, rail children, navigation links and words, and use ButtonText/Highlight for separators. Controls stay natively keyboard-operable. With no JavaScript, content, first transcripts, source/download links and a manually selectable command remain; inert gaps do not falsely claim to be usable separators, pause is hidden, and the client-only theme island is absent. React hydration is required for automatic copying. The noindex/robots policy and CSP are deployment constraints, not visual tokens; do not change them as a design-system extension.

## Do's and Don'ts

### Do:
- Do preserve full names and accessible labels for panes, actions and separators; colour alone never identifies a control.
- Do keep the 6px frame rhythm, square marketing surfaces and local glass/ink pairings across both themes.
- Do retain the app container’s exact 38rem containment/stacking inverse, so terminal output cannot size the tiled window.
- Do keep static transcripts, honest illustration provenance, pause/play and manual-copy recovery when extending interactions.
- Do keep the lowercase wordmark, source/release destinations and download command grounded in the shipped source.

### Don't:
- Don't turn product badges, rounded app panes or product accent colours into a marketing card/chip vocabulary.
- Don't replace the continuous window with a floating screenshot, autonomous frame drift, decorative glyph icons or invented heading kickers.
- Don't describe scripted output as a live connection, recording, benchmark, customer result or evidence of installer availability.
- Don't hide an agent behind a tab at the narrow breakpoint; stack all four visible panes instead.
- Don't treat specimen ramps as additional approved colours, or specimen HTML as an implementation of resizing, clipboard or session playback.

**Not canonized or repaired:** no outstanding visual defect is established by this documentation pass. Older context mentions `ProductMock.astro`, but shipped `AppWindow.astro` is the authority; do not revive the deleted component. Sidecar specimens are static visual extracts, not recordings or functionality tests. This source-only pass does not repeat browser QA, assert measured contrast, or replace the final code/design reviews; no application source, dependencies or global skill files are changed.
