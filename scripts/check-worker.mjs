import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const base = new URL(process.argv[2] ?? 'http://localhost:8787');
const files = await readdir('dist', { recursive: true });
const pages = files.filter((file) => file.endsWith('index.html'));

async function check(path, status) {
  const response = await fetch(new URL(path, base), { redirect: 'manual' });
  assert.equal(response.status, status, path);
  if (process.argv.includes('--production')) {
    assert.equal(response.headers.get('x-robots-tag'), null, path);
  } else {
    assert.match(response.headers.get('x-robots-tag') ?? '', /noindex/, path);
  }
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff', path);
  return response;
}

for (const file of [
  ...pages,
  'feed.xml',
  'sitemap-index.xml',
  'sitemap-0.xml',
  files.find((f) => f.endsWith('.css')),
]) {
  const path = '/' + file.replace(/index\.html$/, '');
  const response = await check(path, 200);
  const cache = response.headers.get('cache-control') ?? '';
  assert.match(
    cache,
    file.startsWith('_astro/') ? /max-age=31536000, immutable/ : /max-age=0\b/,
    path,
  );
  const bytes = Buffer.from(await response.arrayBuffer());
  assert(bytes.equals(await readFile('dist/' + file)), 'Unexpected content at ' + path);
}

const redirect = await fetch(new URL('/straddle/docs?check=1', base), { redirect: 'manual' });
assert([301, 302, 307, 308].includes(redirect.status));
assert.equal(
  new URL(redirect.headers.get('location'), base).href,
  new URL('/straddle/docs/?check=1', base).href,
);
const installer = await fetch(new URL('/straddle/install.sh', base), { redirect: 'manual' });
assert.equal(installer.status, 302, 'Install script redirect');
assert.equal(
  installer.headers.get('location'),
  'https://raw.githubusercontent.com/virtualplain/straddle-releases/main/install.sh',
);
const download = '/v0.4.0/straddle-v0.4.0-macos-arm64.tar.gz';
const release = await fetch(new URL('/straddle/download' + download, base), { redirect: 'manual' });
assert.equal(release.status, 302, 'Release download redirect');
assert.equal(
  release.headers.get('location'),
  'https://github.com/virtualplain/straddle-releases/releases/download' + download,
);
for (const track of ['stable', 'pre-release']) {
  const path = `/straddle/releases/${track}.txt`;
  const version = await (await check(path, 200)).text();
  assert.equal(version, await readFile('dist' + path, 'utf8'), path);
}
const missing = await check('/straddle/docs/does-not-exist/', 404);
assert.equal(await missing.text(), await readFile('dist/404.html', 'utf8'), 'Custom 404 page');
await check('/CNAME', 404);
console.log(`Verified ${pages.length} pages, RSS, CSS, redirects and 404s at ${base.origin}`);
