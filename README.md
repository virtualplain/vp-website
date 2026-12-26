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
Fieldbook covers Writing. Straddle uses a separate layout and remains unlisted.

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

Use art 0 for the flower, 1 for the chevrons or 2 for the stacked ellipses.
Use the product name as the topic to link the article to its project page.
An optional `image` path overrides the default social preview.

Omit `published` for drafts. They appear in `npm run dev` only. To publish,
add a quoted UTC timestamp such as `published: "2026-12-19T15:42:04Z"`.
The next build includes the article immediately, even for a future date.
`src/writing.ts` supplies the homepage, writing archive, related links and RSS.
Run `npm run build` and `python3 scripts/check-studio.py` before publishing.

The landscape is SVG generated at build time. Typeface files are served locally.
Use the Virtual Plain brand guidelines in the sibling vp-brand repository for copy
and artwork. The marks in public are standalone copies so builds need no other checkout.

## Publishing

The [Pages workflow](.github/workflows/pages.yml) builds pushes to main and can run manually.
In the GitHub repository's Pages settings, select GitHub Actions and configure
`virtualplain.cc` as the custom domain. Verify domain ownership, configure DNS and
enable HTTPS when the certificate is ready. See the
[GitHub custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
The CNAME file records the intended hostname. The workflow does not configure DNS
or repository settings. URLs assume the domain root, so preview locally before
the custom domain is active.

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
guide examples target `virtualplain/straddle` at `1789d34`.

After `npm run build`, run `python3 scripts/check-straddle.py` to verify local
links and the revision in the setup guide. Pass `../straddle` as an argument
to compare both CLI references with the commands in a local `make build`.

Before changing the source revision, check the flags with `straddle help`.
Build from a clean checkout, then use `straddle go` in a disposable Git project.
Check that a clean shutdown collects a test commit without modifying the working tree.
Check repository and issue access as a tester before advertising public sign-up. Verify both
network decisions in a fresh cell, then try the review guide with a disposable
repository. Keep credentials and private paths out of examples.

The landing page and docs demos live in `src/components/straddle/launch`. `casts.js` holds the
terminal text and its timing. The two terminal demos are shortened recordings of a local
build. Record them again when their output changes. Use a sample project, a separate
`--state-dir` and a token that you revoke afterwards. Keep the `note` label accurate.

The diagrams at `/straddle/docs/architecture/` use native markup and CSS.
Check the process tree against `cmd/straddled/main.go` and `launcher.go`.
For HTTPS, trace `internal/netproxy/proxy.go` and `credential.go` into
`internal/secretsproc`. For a push, follow `internal/netproxy/gitendpoint.go`,
`cmd/straddlegit/pushservice.go`, `internal/forward` and `internal/netproxy/socks.go`.
The sequence component takes zero-based sender and recipient indices in the
order shown across the top. Check arrow direction on desktop and mobile.
