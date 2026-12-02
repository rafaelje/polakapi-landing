# polakapi landing

Single-page Astro site for [polakapi](https://github.com/rafaelje/polakapi), built as a static Cloudflare Pages deployment.

## Local development

```sh
pnpm install
pnpm dev
```

## Quality checks

```sh
pnpm test
pnpm check
pnpm doctor
pnpm build
```

`pnpm build` type-checks, builds to `dist`, and rewrites the Content-Security-Policy in `dist/_headers` with the hashes of the inline scripts and styles Astro emits. Fonts are self-hosted and never inlined, so `font-src 'self'` holds.

## How the page is put together

- `src/pages/index.astro` is the page; `src/layouts/BaseLayout.astro` holds the head, the rail and the sill.
- `src/components/AppWindow.astro` is an illustrative rendering of the app window. Its sessions are written for the page and replayed by `src/scripts/sessions.ts`; they are not recordings.
- `src/scripts/glazing.ts` makes the mullions draggable and `src/scripts/lettering.ts` fits each headline word to its pane through the typeface's width axis. Both are enhancements: the page is composed and readable without JavaScript.
- `src/styles/tokens.css` holds the palette and scale. Both themes come from one set of tokens through `light-dark()`.
- `PRODUCT.md` and `.impeccable/` carry the product context, the direction contract for this page and the design notes. They are development material and are not served.

## Cloudflare deployment

`wrangler.jsonc` declares `pages_build_output_dir: "./dist"`. In the Pages dashboard, use `pnpm build` as the build command. Pages publishes the generated files itself; the build command must not run Wrangler or require an API token.

The existing dashboard command `pnpm deploy` remains supported as a **build-only compatibility alias**. It does not upload anything. This avoids a nested deployment when Pages runs that command during a Git build.

To preview the built site locally with the Pages headers and runtime:

```sh
pnpm build
pnpm exec wrangler pages dev dist --ip 127.0.0.1 --port 4329
```

For an intentional manual deployment outside the Git build, authenticate Wrangler and run:

```sh
pnpm deploy:pages
```

Do not use `pnpm deploy:pages` as the Pages build command. The deployment regression in `pnpm test` executes the build command behind a Wrangler guard so tests cannot publish remotely, even if the developer has saved credentials.
