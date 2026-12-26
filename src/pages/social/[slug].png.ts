import type { APIRoute } from 'astro';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { essays } from '../../writing';

// Keep draft artwork out of public/ and use the same visibility rules as the article.
export function getStaticPaths() {
  return essays.flatMap(({ slug, post }) => {
    const file = `src/essays/cards/${slug}.png`;
    return post.image === `/social/${slug}.png` && existsSync(file)
      ? [{ params: { slug }, props: { file } }]
      : [];
  });
}

export const GET: APIRoute = async ({ props }) =>
  new Response(await readFile(props.file), { headers: { 'Content-Type': 'image/png' } });
