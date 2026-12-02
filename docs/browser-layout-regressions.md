# Terminal layout regression check

`scripts/check-layout.mjs` drives a real Chromium through its DevTools pipe using only Node built-ins. It does not add a project dependency, change the server, or contact a deployment API.

## Run

Prerequisites: Node (verified with 22.23.1), the existing pnpm project install, and an existing Chromium executable. The script discovers Linux Playwright Chromium caches under `$HOME/.cache/ms-playwright`; set `CHROME_BIN` explicitly on other installations. No Playwright JS package is required.

From the project root, build the site and serve `dist` locally (skip starting Wrangler if a server already runs):

```sh
pnpm build
pnpm exec wrangler pages dev dist --ip 127.0.0.1 --port 4329
```

In another terminal:

```sh
BASE_URL=http://127.0.0.1:4329 \
node scripts/check-layout.mjs
```

Optional overrides:

- `EVIDENCE_DIR`: directory for `evidence.json` and viewport PNGs; defaults to `polakapi-layout-evidence` inside Node's OS temporary directory. Set a different directory to preserve an earlier run.
- `TMPDIR`: overrides the OS temporary directory on Unix, including the disposable browser profile and the default evidence location. Use an existing writable directory when overriding it.
- `BASE_URL`: defaults to `http://127.0.0.1:4329`; change it if the local server uses another address.

The script exits 1 for a regression and 0 when all assertions pass.

Coverage:

- Viewports 390, 620, 625, 630, 635, 640, 780 and 1440px, each 1000px tall, in both light and dark themes.
- Real document scrolling/scrollbar geometry, loaded fonts and upgraded separators. Reduced motion disables the opening settle animation and session playback for deterministic measurements.
- Four terminal panes before notes, notes inside the app, app inside the hero, content before the next section, and no horizontal document overflow.
- At 1440px, actual keyboard `End` on “Resize the left and right terminal panes”: column widths must change, while unrelated `[data-light]` heights/flex values must not. Vertical separator ARIA values must still match measured content-height ratios (borders/padding excluded, as in glazing).
- Both vertical split controls are also exercised independently: `End` must change the operated pane's height and `Enter` must restore both adjacent panes. The other column must keep its pane heights, and the operated separator must report its actual ratio.

**Do not hide scrollbars or use full-page screenshot capture for this check.** Full-page capture can remove the scrollbar during capture and cross precisely the container breakpoint being tested. The script captures the existing viewport, scrolled to the app, without changing its size.

## Recorded independent red/green evidence

Verified on Chromium `159.0.8154.6` against the local built site. Before any CSS edits, the harness exited 1 with 32 failed assertions. After only the flex-default fix, it exited 1 with 16 remaining overlap assertions. After the containment fix, it exited 0 with no failed assertions. All measurements are in CSS pixels.

The original local evidence was captured in `red/`, `flex-only/`, and `green/` directories, each with the same JSON schema and screenshots. These are historical measurements, not checked-in artifacts; run the command above to generate current evidence on your machine.

### Independent split weights

At viewport 1440px, before the fix, pressing `End` on the column divider changed pane heights in DOM order (Claude, Shell, Codex, Opencode):

- Heights: `[283.65625, 204.796875, 217.3125, 271.140625]` → `[228.734375, 259.71875, 113.796875, 374.65625]`.
- Shell flex-grow: `1.08` → `1.705`; Codex: `1` → `0.375`, inherited from their columns.
- Vertical ARIA stayed `[58, 44]`, while measured ratios became `[47, 23]`.

After local `--f: 1` defaults on `.app-split` and `.app-pane`:

- All four heights stay `[292.671875, 195.78125, 217.3125, 271.140625]` before/after `End`.
- Pane flex-grow stays `[1.5, 1, 1, 1.25]`; ARIA and measured ratios both stay `[60, 44]`.
- Column widths still change: `[489.640625, 453.359375]` → `[772.984375, 170.015625]`.
- Headline lights and sibling-column checks pass. Existing word lights already have explicit local weights.

### Stacked pane height

Size containment now applies to the inner `.app-window` only when the actual `app` container is wider than 38rem: the exact inverse of the existing stacking condition. The stacked app contributes its intrinsic height to the hero's existing `minmax` row, so both grow without modifying hero CSS or hiding overflow. Tiled windows retain size containment to isolate streaming text from surrounding layout.

| Viewport | App container | Red app height | Green app height | Red gap: last pane → notes | Green gap |
| --- | --- | --- | --- | --- | --- |
| 620 | 593 | 528 | 707.171875 | -173.171875 | 6 |
| 625 | 598 | 528 | 707.171875 | -173.171875 | 6 |
| 630 | 603 | 528 | 688.984375 | -154.984375 | 6 |
| 635 | 608 | 528 | 688.984375 | -154.984375 | 6 |
| 640 | 613 | 528 | 528 | 6 | 6 |

Before the fix, the fourth pane extended 80px beyond the start of the next section at 620–635px. Afterward the complete illustration ends 6px before that section. The 390/780/1440px checks also pass; their app heights remain unchanged by the containment correction. Light and dark results match.

Additional verification: `pnpm test` passes all 41 tests across five files; `pnpm build` passes Astro checking with zero errors, warnings or hints, and builds the static page.

## PR review follow-up evidence (December 2, 2026)

- Shared-light ARIA regressions fail before the fix: a neighbouring separator remains at 33% instead of 30% after movement, then remains at 30% instead of 33% after release. The three-light fixture now verifies current/minimum/maximum ratios and the unchanged single change-event dispatch.
- Deterministic animation-frame tests reproduce adjacent reset/drag conflicts for pointer, arrow, Enter and double-click input, plus interruption of the opening settle. All 33 glazing/session tests pass after the fixes, including a paused content-only height change from 120px to 260px in a fixed 200px pane (`translateY(80px)` → `translateY(-60px)`).
- The browser harness passes all 16 theme/viewport samples and four vertical-resize sequences. At 1440px the operated upper panes change from 292.671875px → 422.453125px and 217.3125px → 422.46875px; Enter restores their initial heights. Test-only suppression of vertical End produces four failures; suppression of Enter produces eight restoration failures. Existing sibling-height and ARIA checks remain enabled.
- The narrow no-popover rail is actually 118px tall at a 16px root: a 3.25rem first row, a 3rem navigation row, two 6px padding edges and one 6px row gap. The fallback offset is 124px, preserving the ordinary rail's extra 6px clearance. At 390px and 780px, the pre-fix 70px offset places the target behind the rail; the fixed target starts at approximately 124px. At 929px, and with native popover support, the offset remains 70px.

Fallback geometry was checked in Chromium `159.0.8154.6` by activating the shipped no-popover CSS conditional and removing the popover attribute in the test page. A test-only DevTools CSP bypass permits that CSS injection; production CSP is unchanged. This verifies the fallback declarations, not a native older-browser implementation.
