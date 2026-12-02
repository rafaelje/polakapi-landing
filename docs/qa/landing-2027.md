# Landing 0.2.0 — independent QA

Base: `75380e9dda6a9eb8a04de95f0ed77126f99a67ce` (`main`).

## Executed independently of the implementer

- `pnpm test`: **41 tests passed**, 5 files.
- `pnpm build`: **0 errors, 0 warnings, 0 hints**; static output and generated CSP hashes succeeded.
- `pnpm exec tsc --noEmit`: passed.
- Built-artifact checks: unique HTML IDs, one semantic H1, existing internal anchors and local assets, preserved GitHub destinations and download command, version 0.2.0, preserved noindex/robots, and valid hashes for all generated inline scripts/styles.
- Impeccable detector on changed source: **no findings**.
- Isolated Chrome/Chromium manual interaction testing against the built page served by local Wrangler with effective `_headers` policy, separately from Vitest and the implementer's Playwright checks:
  - Theme change and persistence across reload.
  - Pause control for illustrative sessions.
  - Keyboard resizing with arrow keys and Enter reset.
  - Real Clipboard API copy using browser input events and explicitly granted clipboard permission.
  - Mobile menu opens, navigates to the intended section, and closes.
  - No captured JavaScript errors or CSP violations.
- No horizontal overflow at **320, 390, 780, 1280, 1440, 1600 and 1920 px**.
- Full-page captures at 1440, 780 and 390 px in both themes; all inspected for complete content and correct themes.
- Reduced-motion setting pauses sessions on load.
- With JavaScript disabled, authored heading lettering, visible static demo and release links remain usable. Interactive enhancements are absent as expected.
- `git diff --check`: passed before publication.

## Review-discovered regressions and corrections

The independent code review found two layout defects not caught by the original no-overflow checks: inherited flex weights coupled independent pane axes, and conflicting viewport/container breakpoints let stacked panes overlap notes around 620–635 px. Both were reproduced before correction and fixed at their CSS source.

The dependency-free `node scripts/check-layout.mjs` harness was independently rerun after correction against real Chromium. All assertions passed at 390, 620, 625, 630, 635, 640, 780 and 1440 px in both themes. It checks actual pane/notes/section geometry, independent column and row resizing, correct separator ARIA values, and document overflow. See `docs/browser-layout-regressions.md` for the red/green measurements and reproducible command. The six design captures were regenerated after these corrections.

## Baseline and known limitations

The untouched exact base was installed in a separate detached worktree with its own dependencies; its **4 tests passed**. `pnpm doctor` fails identically on both base and redesign on `socket/low-supply-chain-score` against the existing Astro dependency. This is a baseline issue, not a successful gate.

`pnpm audit --prod --json` reports the same advisory IDs and severities on base and redesign: **1 critical, 12 high, 12 moderate, 4 low**. No new advisory IDs were introduced. Dependency security remediation is deliberately not mixed into this design PR. This comparison does not prove advisories are harmless or exploitable in this static deployment.

The repository has no GitHub Actions workflows at review time; local checks are not presented as CI.

The application preview is clearly labeled illustrative scripted content, not a real recording. Neither the desktop binaries nor downloads/installers were exercised. Safari and Firefox were not tested. The public deployment was not changed or inspected as part of this branch.

## Visual evidence

The previews under `docs/previews/` are review artifacts, not runtime website assets. Full-resolution six-viewport captures remain in the ignored local `.impeccable/review/` directory.

Independent code/design reviewer dispositions are recorded in the PR description after the reviewers return; this QA record does not self-certify those gates.
