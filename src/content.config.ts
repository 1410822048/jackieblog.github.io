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
    // Extra pages of a multi-page post (e.g. MERNP2): reachable via its series links, not listed anywhere.
    hidden: z.boolean().default(false),
    // Multi-page post: pages sharing a series name get "1 2 3" links at the bottom, ordered by part.
    series: z.string().optional(),
    part: z.number().int().positive().optional(),
  }).refine((d) => !d.series === !d.part, { message: 'series and part must be set together' }),
});

export const collections = { posts };
