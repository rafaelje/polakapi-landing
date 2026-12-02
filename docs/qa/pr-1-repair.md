# PR #1 repair — December 2, 2026

This follow-up repairs the existing `feat/landing-2027-redesign` branch, without changing its visual direction or merging it.

## Cloudflare Pages failure

The supplied log is for commit `3a2c43b4618afe8359ef80d8e1a4cf2abddfe92d`. Installation, Astro diagnostics, the static build and CSP generation all succeed. The configured build command is `pnpm deploy`, which then invokes `wrangler deploy` and fails because the Pages build environment has no `CLOUDFLARE_API_TOKEN`.

Pages should publish the build output through its Git integration, not start a nested Workers deployment inside the build command.

- `pnpm deploy` is now a build-only compatibility alias, so the existing dashboard command works without adding a secret.
- The recommended dashboard command remains `pnpm build`.
- `wrangler.jsonc` now declares `pages_build_output_dir: "./dist"` instead of Workers-only `assets` configuration.
- An intentional authenticated manual publication uses the separate `pnpm deploy:pages` command.
- Local Pages verification uses `pnpm exec wrangler pages dev dist --ip 127.0.0.1 --port 4329`.

`scripts/pages-build.node.mjs` runs the actual build command behind a Wrangler guard. It failed before the change because it detected the nested deployment, and passes afterward with generated HTML and CSP. The test is executed explicitly with Node after Vitest; its `.node.mjs` suffix prevents the jsdom runner from collecting `node:test` code.

## Review findings addressed

1. Portable browser-check instructions: machine-specific output/profile paths removed from the runnable example; temporary-directory overrides remain optional.
2. Shared-light separator ARIA: both movement and release refresh affected neighbouring pairs, not only the operated separator.
3. Conflicting shared-light animation: pointer, keyboard and reset entry points cancel animations that would otherwise overwrite a shared light.
4. Paused transcript anchoring: ResizeObserver watches transcript height as well as pane dimensions, so content rewrapping reanchors without playback.
5. No-popover fallback: narrow sticky navigation receives the actual two-row scroll offset. Chromium conditional activation verifies the declarations; it is not presented as a native old-browser test.
6. Browser regression strength: vertical `End` must move the operated pane, and `Enter` must restore both neighbours; sibling and ARIA assertions are retained. Mutation checks prove these assertions detect disabled End and Enter handlers.

## Host-verified local results

- `pnpm test`: **51 Vitest tests + 1 Node integration test = 52 passed**, with no skipped or failing tests.
- `pnpm build`: **0 errors, 0 warnings, 0 hints**; static output and CSP completed.
- `pnpm exec tsc --noEmit`: passed.
- Built-artifact acceptance: valid internal anchors/assets, preserved GitHub links and download command, version 0.2.0, unchanged noindex/robots, correct CSP hashes and no font data URLs.
- Browser layout harness: **16 theme/width samples and 4 vertical-resize sequences**, no failures.
- Independent isolated Chrome manual checks: shared-light ARIA updates after real keyboard input; paused transcript transform updates after a content-height change and a rendering frame; no captured JS or CSP errors.
- Impeccable detector on changed runtime/CSS files: no findings.
- `git diff --check`: passed.

Remote Cloudflare and review conclusions must be read from the PR's current head after pushing; these local results alone do not certify an external preview. No production deployment or merge is performed by this repair. The pre-existing dependency audit/doctor caveats in the original QA record remain outside this repair's scope.
