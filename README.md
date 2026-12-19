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
`src/components/Project.astro`. The list of articles lives in `ArticleLink.astro`.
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
