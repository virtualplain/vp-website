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
Use `searchTitle` for a short, literal title in search results. The headline and social card
keep `title`. Keep summaries and descriptions free of a specific host or agent unless the
page is about one. State current support in the requirements line.
An optional `image` path overrides the default social preview. To keep a card private
until publication, put it in `src/essays/cards/SLUG.png` and use `image: /social/SLUG.png`.
The social route follows the same visibility rule as the article.

Omit `published` for drafts. They appear in `npm run dev` only. Use `draftOrder` to
arrange drafts for review. Each can be released independently. To publish one,
add a quoted UTC timestamp such as `published: "2026-12-19T15:42:04Z"`.

A future timestamp schedules the article. It stays out of production builds until
that time and shows as Scheduled in `npm run dev`. The production workflow runs every
Tuesday at 09:17 and 13:17 UTC, so use `T09:00:00Z` on a Tuesday. On another day the
article waits for the next push to main or the next Tuesday. To delay an article, change
the date on main. GitHub disables the schedule after 60 days without repository activity.

The repository is public, so drafts and their dates can be read on GitHub.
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

To verify a release from the deployed commit, run `npm run build:worker` and
`node scripts/check-worker.mjs https://virtualplain.cc --production`. The check
compares the live pages with the build and checks RSS, caching, headers,
redirects and missing pages. Also check that a URL such as
`https://www.virtualplain.cc/straddle/?check=1` redirects to the same path and
query on the apex.

To roll back a bad release, open the production Worker’s Deployments tab and
roll back to the last known good version. Revert the faulty change on main
before deploying again. The scheduled run deploys main every Tuesday, so an unreverted
fault comes back. Domain bindings and zone redirect rules are managed
separately in Cloudflare.

### Cloudflare preview

Pushes to `cloudflare-workers-preview` run the [preview workflow](.github/workflows/worker-preview.yml).
It builds the production assets, adds a noindex header, runs both site checks
and deploys to
`virtualplain-website-preview` on workers.dev. The Actions summary links to the preview.
Only the deployment step receives `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN`.
The preview is public. Its noindex header is specific to the preview and must be
omitted from production. Canonical links and feed entries still point at virtualplain.cc.

Run `npm run build:worker-preview` and `npm run preview:worker` locally.
From another terminal run `node scripts/check-worker.mjs` with the
server URL as an optional argument (default http://localhost:8787).
The check compares the served files with the local build. The preview workflow
does not bind custom domains.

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
guide examples target Straddle `v0.5.0`.

The source repository is private. Link readers to `virtualplain/straddle-releases` for
issues, and to the Homebrew formula in `virtualplain/homebrew-tap`. Link downloads to
`/straddle/download/VERSION/FILE`. `public/_redirects` sends them to GitHub, so change
the destination there. Add each version to `src/pages/straddle/docs/releases.astro`.

The install script reads the version from `public/straddle/releases/stable.txt`, or from
`pre-release.txt` for `STRADDLE_TRACK=pre-release`. Change these files only after the
release files are public. `pre-release.txt` names the newest version of any kind, so
change it for each stable release too.

The list at `/straddle/docs/open-source/` comes from `src/data/straddle-open-source.json`. After
you change `stable.txt`, run `node scripts/update-open-source.mjs` to write it again. The script reads
`SOURCES` from the public release. The full licence texts stay in `NOTICES.txt` in each download.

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
