import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  // Keep the file name as-is (case included): it is the last part of the post URL, e.g. /2024/08/24/MERN/
  loader: glob({ pattern: '*.md', base: './src/content/posts', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.string().optional(),
    tags: z.array(z.string()).default([]),
    // Extra pages of a multi-page post (e.g. MERNP2): reachable via its pagination links, not listed anywhere.
    hidden: z.boolean().default(false),
  }),
});

export const collections = { posts };
