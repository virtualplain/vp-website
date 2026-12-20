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
`src/components/Project.astro`. Add articles to `src/writing.ts` in reverse publication order.
The homepage, Writing index and `/feed.xml` use the same list. Reuse the entry’s
title, description and image on the article page. Social previews are 1200×630
PNGs in `public/social/`. The shared layout selects a studio or project image
when the page supplies no image.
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
