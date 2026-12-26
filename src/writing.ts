import { tones } from './prints';
import type { MarkdownInstance } from 'astro';

type Metadata = {
  title: string;
  description: string;
  topic: string;
  art: number;
  draftOrder?: number;
  image?: string;
  published?: string;
};
type Post = Metadata & { href: string };

export const findingNotes: Post = {
  title: 'Finding a note when you’ve forgotten the words',
  description: 'A small experiment with offline semantic search in Forgetmenot.',
  href: '/writing/finding-notes/',
  published: '2026-12-19T15:42:04Z',
  image: '/social/finding-notes.png',
  topic: 'Forgetmenot',
  art: 0,
};

const files = import.meta.glob<MarkdownInstance<Metadata>>('./essays/*.md', { eager: true });

// Apply the same visibility rule before generating routes, related links and search results.
export const essays = Object.entries(files).flatMap(([file, { frontmatter, Content }]) => {
  const slug = file.slice('./essays/'.length, -3);
  if (!/^[a-z0-9-]+$/.test(slug) || slug === 'finding-notes')
    throw new Error('Invalid article slug in ' + file);
  const { title, description, topic, art, published } = frontmatter;
  if (!title || !description || !topic || !Number.isInteger(art) || art < 0 || art >= tones.length)
    throw new Error('Invalid article metadata in ' + file);
  if (published && !Number.isFinite(Date.parse(published)))
    throw new Error('Invalid publication date in ' + file);
  if (!published && !import.meta.env.DEV) return [];
  return [{ slug, Content, post: { ...frontmatter, href: '/writing/' + slug + '/' } }];
});

const visible: Post[] = [findingNotes, ...essays.map((entry) => entry.post)];
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
export const posts = visible
  .sort((a, b) => {
    if (!a.published && !b.published) return (a.draftOrder ?? 0) - (b.draftOrder ?? 0);
    return Date.parse(b.published || '1970-01-01') - Date.parse(a.published || '1970-01-01');
  })
  .map((post) => ({
    ...post,
    stamp: post.published ? dateFormat.format(new Date(post.published)) : 'Draft',
  }));
export const articles = posts.filter((post): post is typeof post & { published: string } =>
  Boolean(post.published),
);
