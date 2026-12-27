# Virtual Plain

Static Astro site for [virtualplain.cc](https://virtualplain.cc). Use Node.js 26 and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` and then `npm run preview` to inspect the static output.
Run `npm run format` to format source files.

## Editing

Routes live under `src/pages`. The homepage and project directory share
`src/components/Tools.astro` and the project data in `src/directions/index.ts`.
Meridian covers the homepage and About, Press covers the public tools, and
Fieldbook covers Writing. Straddle uses a separate layout and comes first in both lists.

### Writing

Add a Markdown file in `src/essays/`. The filename becomes the URL slug under
`/writing/`. Use lowercase letters, numbers and hyphens. The original
`finding-notes` article keeps its Astro page and interactive example.

```yaml
---
title: What makes a shortcut useful?
description: An experiment with file names in the terminal.
topic: pplz
art: 1
---
```

Choose an artwork number from `src/components/Print.astro`. The Straddle series uses 3–11.
The colours are in `src/prints.ts`.
Use the product name as the topic to link the article to its project page.
An optional `image` path overrides the default social preview. To keep a card private
until publication, put it in `src/essays/cards/SLUG.png` and use `image: /social/SLUG.png`.
The social route follows the same visibility rule as the article.

Omit `published` for drafts. They appear in `npm run dev` only. Use `draftOrder` to
arrange drafts for review. Each can be released independently. To publish one,
add a quoted UTC timestamp such as `published: "2026-12-19T15:42:04Z"`.
The next build includes the article immediately, even for a future date.
`src/writing.ts` supplies the homepage, writing archive, related links and RSS.
Run `npm run build` and `python3 scripts/check-studio.py` before publishing.

The landscape is SVG generated at build time. Typeface files are served locally.
Use the Virtual Plain brand guidelines in the sibling vp-brand repository for copy
and artwork. The marks in public are standalone copies so builds need no other checkout.

## Publishing

The [production workflow](.github/workflows/worker.yml) publishes the static
`virtualplain-website` Worker from main. It tests the built files with Wrangler
before deploying them. Production has no workers.dev URL. Manage the custom
domain in Cloudflare under Workers & Pages → virtualplain-website → Settings →
Domains & Routes. Bind only `virtualplain.cc`. Keep `www` proxied with a permanent
redirect to the apex that preserves the path and query string. Enable HTTPS
redirects at the edge.

Before switching, export DNS and record the current GitHub Pages web records.
Keep Pages active for 48–72 hours after cutover. Check HTTPS, redirects,
RSS, missing pages and indexing headers. For a bad release, roll back the
Worker version. To revert hosting, remove the custom domain and restore the
saved GitHub Pages web records, then recheck TLS and redirects.

### GitHub Pages fallback

The [Pages workflow](.github/workflows/pages.yml) builds pushes to main and can run manually.
In the GitHub repository's Pages settings, select GitHub Actions and configure
`virtualplain.cc` as the custom domain. Verify domain ownership, configure DNS and
enable HTTPS when the certificate is ready. See the
[GitHub custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
The CNAME file records the intended hostname. The workflow does not configure DNS
or repository settings. URLs assume the domain root, so preview locally before
the custom domain is active.

### Cloudflare preview

Pushes to `cloudflare-workers-preview` run the [preview workflow](.github/workflows/worker-preview.yml).
It builds the same static site, removes the GitHub Pages CNAME from the output,
adds a 404 page and preview headers, runs both site checks and deploys to
`virtualplain-website-preview` on workers.dev. The Actions summary links to the preview.
Only the deployment step receives `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`.
The preview is public. Its noindex header is specific to the preview and must be
omitted from production. Canonical links and feed entries still point at virtualplain.cc.

Run `npm run build:worker-preview` and `npm run preview:worker` locally.
From another terminal run `node scripts/check-worker.mjs` with the
server URL as an optional argument (default http://localhost:8787).
The check compares the served files with the local build. Rebuild with
`npm run build` for GitHub Pages. No custom domains are bound by this workflow.

## Project documentation

Each project has a landing page and a getting started guide at
`/<project>/docs/`. Register the version and ordered topics in
`src/components/Docs.astro` to generate the sidebar and previous and next links.

### pplz

Keep the installation guide at `/pplz/docs/`. When updating the guides, check
the tagged CLI help and test the packing list in an empty folder. Use a temporary
`XDG_CONFIG_HOME` for alias examples. Check the shell setup in a fresh session.
The project mark and menu demo come from `docs/assets/` in the pplz repository.

### Forgetmenot

Keep the install guide at `/forgetmenot/docs/`. Topic pages live in
`src/pages/forgetmenot/docs/`.

When updating for a release, compare the tagged CLI help, integration tests and
MCP tool descriptions with the guides. Check examples in a disposable shell with
`FMN_DB` and `FMN_DOCUMENTS_DB` set to separate temporary paths. Use only sample
data in screenshots. Check the light and dark layouts and the mobile topic menu.

### Straddle

The landing page is at `/straddle/` and the first-run guide is at
`/straddle/docs/`. The Astro pages are standalone. The CLI, product mark and
guide examples target Straddle `v0.4.0`.

The source repository is private. Link readers to `virtualplain/straddle-releases` for
downloads and issues, and to the Homebrew formula in `virtualplain/homebrew-tap`.

After `npm run build`, run `python3 scripts/check-straddle.py` to verify local
links and the version in the guides. Pass `../straddle` as an argument
to compare both CLI references with the commands in a local `make build`.

For a new release, change the version in the start guide, the files guide, the docs
sidebar and this section. Download the release, check its checksum against the formula and
run the network test with a separate `--state-dir`. Compare the flags with `straddle help`.
Then use `straddle go` in a disposable Git project and check that a clean shutdown collects a
test commit and a separate uncommitted file without modifying the working tree. Verify the
commit with the signing public key. Check the snapshot excludes ignored files and can be
applied separately with `git cherry-pick --no-commit`. Keep credentials and private paths out of
examples.

The landing page and docs demos live in `src/components/straddle/launch`. `casts.js` holds the
terminal text and its timing. The recovery walkthrough uses Git in a disposable repository
with a sample collected ref. The other demos are shortened recordings of a local build.
Record them again when their output changes. Use a sample project, a separate
`--state-dir` and a token that you revoke afterwards. Keep the `note` label accurate.

The diagrams at `/straddle/docs/architecture/` use native markup and CSS.
Check the process tree against `cmd/straddled/main.go` and `launcher.go`.
For HTTPS, trace `internal/netproxy/proxy.go` and `credential.go` into
`internal/secretsproc`. For a push, follow `internal/netproxy/gitendpoint.go`,
`cmd/straddlegit/pushservice.go`, `internal/forward` and `internal/netproxy/socks.go`.
The sequence component takes zero-based sender and recipient indices in the
order shown across the top. Check arrow direction on desktop and mobile.
