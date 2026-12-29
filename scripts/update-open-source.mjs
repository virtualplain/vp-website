// Write the list of third-party parts in a Straddle release to src/data/straddle-open-source.json.
// Usage: node scripts/update-open-source.mjs [VERSION]   The default is the stable version.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const stable = await readFile(new URL('public/straddle/releases/stable.txt', root), 'utf8');
const version = process.argv[2] ?? stable.trim();
const release = `https://github.com/virtualplain/straddle-releases/releases/download/${version}/`;

async function download(name) {
  const response = await fetch(release + name);
  if (!response.ok) throw new Error(`${response.status} for ${release + name}`);
  return response.text();
}

const [text, sums] = await Promise.all([download('SOURCES'), download('SHA256SUMS')]);
const digest = createHash('sha256').update(text).digest('hex');
const listed = sums.split('\n').some((line) => {
  const [sum, name] = line.trim().split(/\s+\*?/);
  return name === 'SOURCES' && sum === digest;
});
if (!listed) throw new Error(`SOURCES does not match SHA256SUMS of ${version}`);

const { archive, components } = JSON.parse(text);
const parts = Object.entries(components).map(([path, { origin, version, license }]) => ({
  group: path.split('/')[0],
  origin,
  version,
  license,
}));
// The page has a section for each of these groups.
const groups = ['go', 'homebrew', 'macos', 'linux', 'boot', 'tools'];
const unknown = parts.find((part) => !groups.includes(part.group));
if (unknown)
  throw new Error(`Add the group ${unknown.group} to the open source page and this script`);
const out = new URL('src/data/straddle-open-source.json', root);
await writeFile(out, JSON.stringify({ version, archive, parts }, null, 2) + '\n');
console.log(`Wrote ${parts.length} parts of Straddle ${version}`);
