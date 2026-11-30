import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

const pad = (n: number) => String(n).padStart(2, '0');

export const postUrl = (p: Post) => {
  const d = p.data.date;
  return `/${d.getUTCFullYear()}/${pad(d.getUTCMonth() + 1)}/${pad(d.getUTCDate())}/${p.id}/`;
};

export const fmtDate = (d: Date) => `${d.getUTCFullYear()}/${d.getUTCMonth() + 1}/${d.getUTCDate()}`;

// Same URL slugs Hexo produced: "Express.js" -> "Express-js"
export const slugify = (s: string) => s.replace(/[\s.]+/g, '-');

const palette = ['#ffa2c4', '#00bcd4', '#03a9f4', '#00a596', '#ff7d73'];
// The theme picked a random palette color per render; a hash keeps it stable per name.
export const color = (s: string) => palette[[...s].reduce((h, c) => (h * 31 + c.codePointAt(0)!) >>> 0, 0) % palette.length];

export const currentGradient = 'linear-gradient(120deg,#9abbf7 0,#ffbbf4 100%)';

/** Listed posts, newest first. */
export const listedPosts = async () =>
  (await getCollection('posts', (p) => !p.data.hidden)).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

export const byName = (a: string, b: string) => a.localeCompare(b, 'zh-TW');

export const allTags = (posts: Post[]) => [...new Set(posts.flatMap((p) => p.data.tags))].sort(byName);
// Hexo listed categories in creation order, i.e. first appearance when reading post files alphabetically.
export const allCategories = (posts: Post[]) =>
  [...new Set([...posts].sort((a, b) => (a.id < b.id ? -1 : 1)).flatMap((p) => p.data.category ?? []))];

/** Part of a post's HTML before `<!-- more -->` (the whole post if there is no marker). */
export const excerptHtml = (html = '') => html.split('<!-- more -->')[0];

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
/** Plain-text summary for <meta name="description">. */
export const summary = (html = '', max = 120) => {
  const text = excerptHtml(html)
    .replace(/<(pre|h[1-6])[\s\S]*?<\/\1>/g, ' ') // code and headings make poor summaries
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => entities[e])
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? text.slice(0, max) + '…' : text;
};
